import { Services as CoreServices } from '@researchdatabox/redbox-core';
import { Duration, Effect } from 'effect';
import type { OmeroConfigData } from '../configmodels/OmeroAppConfig';
import { OmeroAuditAction, registerOutcomeMapper, withIntegrationAudit, type IntegrationAuditContext } from './omero/audit';
import { OmeroConfigError, OmeroDataError, OmeroHttpError, OmeroTimeoutError, type OmeroError } from './omero/errors';

export interface OmeroSession {
  csrf: string; sessionid: string; sessionUuid: string; memberOfGroups?: unknown;
  groupId?: number; userId?: number; ownerId?: number;
}
export interface OmeroRequestContext {
  oid: string; brandId?: string; triggeredBy?: string; parentAudit?: IntegrationAuditContext | null;
}
interface HttpResult<T = unknown> { statusCode: number; data: T; headers: Headers }

function cookieHeader(session: Partial<OmeroSession>): string {
  return [`csrftoken=${session.csrf ?? ''}`, `sessionid=${session.sessionid ?? ''}`].join('; ');
}
function parseSetCookies(headers: Headers): Array<{ key: string; value: string }> {
  const values = (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.()
    ?? (headers.get('set-cookie') ? [headers.get('set-cookie') as string] : []);
  return values.flatMap(value => value.split(/,(?=[^;,]+=)/)).map(value => {
    const [pair] = value.split(';'); const index = pair.indexOf('=');
    return { key: pair.slice(0, index).trim(), value: pair.slice(index + 1).trim() };
  }).filter(cookie => cookie.key.length > 0);
}

export namespace Services {
  export class Omero extends CoreServices.Core.Service {
    protected override _exportedMethods = [
      'init', 'login', 'projects', 'createContainer', 'annotations', 'annotateMap', 'images',
      'getCookies', 'getCookieValue'
    ];

    public init(): void {
      this.registerSailsHook('on', 'ready', registerOutcomeMapper);
    }

    public async login(config: OmeroConfigData, user: { username: string; password: string }, context: OmeroRequestContext): Promise<OmeroSession> {
      this.validateConfig(config);
      const parent = context.parentAudit ?? null;
      const program = Effect.gen(this, function* (this: Omero) {
        const token = yield* this.request<{ data?: string }>(config, 'csrf', '/api/v0/token/');
        const csrf = String(token.data?.data ?? '');
        if (!csrf) return yield* Effect.fail(new OmeroDataError({ action: 'csrf', reason: 'OMERO did not return a CSRF token.' }));
        const form = new FormData();
        form.set('username', user.username); form.set('password', user.password); form.set('server', config.serverId);
        const response = yield* this.request<Record<string, unknown>>(config, 'login', '/api/v0/login/', {
          method: 'POST', body: form, headers: { 'X-CSRFToken': csrf, Cookie: `csrftoken=${csrf}` }
        });
        const eventContext = (response.data.eventContext ?? {}) as Record<string, unknown>;
        const cookies = parseSetCookies(response.headers);
        const sessionid = this.getCookieValue(cookies, 'sessionid');
        if (!sessionid || !eventContext.sessionUuid) return yield* Effect.fail(new OmeroDataError({ action: 'login', reason: 'OMERO login response was missing session details.' }));
        return {
          csrf, sessionid, sessionUuid: String(eventContext.sessionUuid),
          memberOfGroups: eventContext.memberOfGroups, groupId: Number(eventContext.groupId), userId: Number(eventContext.userId)
        };
      }).pipe(
        Effect.timeoutFail({ duration: Duration.millis(config.totalTimeoutMs), onTimeout: () => new OmeroTimeoutError({ action: 'login', timeoutMs: config.totalTimeoutMs }) }),
        withIntegrationAudit(context.oid, OmeroAuditAction.login, {
          parent, brandId: context.brandId, triggeredBy: context.triggeredBy,
          requestSummary: { host: config.host, serverId: config.serverId }, success: () => ({ message: 'OMERO login succeeded.' })
        })
      );
      return Effect.runPromise(program);
    }

    public projects(config: OmeroConfigData, session: OmeroSession, limit: number, offset: number, context: OmeroRequestContext): Promise<unknown> {
      const query = new URLSearchParams({ limit: String(limit), offset: String(offset), owner: String(session.userId ?? '') });
      return this.runAudited(config, context, OmeroAuditAction.listProjects, 'projects', `/api/v0/m/projects/?${query}`, session);
    }

    public createContainer(config: OmeroConfigData, session: OmeroSession, project: { name?: string; description?: string }, context: OmeroRequestContext): Promise<unknown> {
      const groupId = session.groupId || config.defaultGroupId;
      return this.runAudited(config, context, OmeroAuditAction.createProject, 'create project', `/api/v0/m/save/?group=${groupId}`, session, {
        method: 'POST', body: JSON.stringify({ Name: project.name, Description: project.description, '@type': 'http://www.openmicroscopy.org/Schemas/OME/2016-06#Project' }),
        headers: { 'Content-Type': 'application/json' }
      });
    }

    public annotations(config: OmeroConfigData, session: OmeroSession, projectId: string | number, context: OmeroRequestContext): Promise<unknown> {
      return this.runAudited(config, context, OmeroAuditAction.readAnnotations, 'read annotations', `/webclient/api/annotations/?type=map&project=${encodeURIComponent(projectId)}`, session);
    }

    public annotateMap(config: OmeroConfigData, session: OmeroSession, projectId: string | number, values: unknown[][], context: OmeroRequestContext, annotationId?: number): Promise<unknown> {
      const form = new FormData(); form.set('project', String(projectId)); form.set('mapAnnotation', JSON.stringify(values));
      if (annotationId != null) form.set('annId', String(annotationId));
      return this.runAudited(config, context, OmeroAuditAction.writeAnnotation, 'write annotation', '/webclient/annotate_map/', session, { method: 'POST', body: form });
    }

    public images(config: OmeroConfigData, session: OmeroSession, options: { offset: number; limit: number; owner?: number; group?: number; normalize?: boolean }, context: OmeroRequestContext): Promise<unknown> {
      const query = new URLSearchParams(Object.entries(options).filter(([, value]) => value != null).map(([key, value]) => [key, String(value)] as [string, string]));
      return this.runAudited(config, context, 'listImages', 'images', `/api/v0/m/images/?${query}`, session);
    }

    public getCookies(cookies: string[]): Array<{ key: string; value: string }> {
      return cookies.map(value => { const pair = value.split(';')[0]; const index = pair.indexOf('='); return { key: pair.slice(0, index), value: pair.slice(index + 1) }; });
    }
    public getCookieValue(cookies: Array<{ key: string; value: string }>, key: string): string {
      return cookies.find(cookie => cookie.key === key)?.value ?? '';
    }

    private async runAudited(config: OmeroConfigData, context: OmeroRequestContext, action: string, requestAction: string, path: string, session?: OmeroSession, init: RequestInit = {}): Promise<unknown> {
      this.validateConfig(config);
      const headers = new Headers(init.headers);
      if (session) { headers.set('X-CSRFToken', session.csrf); headers.set('sessionUuid', session.sessionUuid); headers.set('Cookie', cookieHeader(session)); }
      const program = this.request(config, requestAction, path, { ...init, headers }).pipe(
        Effect.map(result => result.data),
        withIntegrationAudit(context.oid, action, { parent: context.parentAudit, brandId: context.brandId, triggeredBy: context.triggeredBy, requestSummary: { host: config.host, path }, success: () => ({ message: `OMERO ${requestAction} succeeded.` }) })
      );
      return Effect.runPromise(program);
    }

    private request<T>(config: OmeroConfigData, action: string, path: string, init: RequestInit = {}): Effect.Effect<HttpResult<T>, OmeroError> {
      return Effect.tryPromise({
        try: signal => fetch(`${config.host.replace(/\/$/, '')}${path}`, { ...init, signal }),
        catch: cause => new OmeroHttpError({ action, cause })
      }).pipe(
        Effect.flatMap(response => Effect.tryPromise({ try: async () => {
          const text = await response.text(); let data: unknown = text;
          if (text) { try { data = JSON.parse(text); } catch { /* endpoint may return text */ } }
          if (!response.ok) return Promise.reject(new OmeroHttpError({ action, statusCode: response.status, responseBody: data }));
          return { statusCode: response.status, data: data as T, headers: response.headers };
        }, catch: cause => cause instanceof OmeroHttpError ? cause : new OmeroDataError({ action, reason: `Unable to read OMERO ${action} response.`, cause }) })),
        Effect.timeoutFail({ duration: Duration.millis(config.requestTimeoutMs), onTimeout: () => new OmeroTimeoutError({ action, timeoutMs: config.requestTimeoutMs }) }),
        Effect.withSpan(`omero.http.${action}`, { attributes: { host: config.host, path } })
      );
    }

    private validateConfig(config: OmeroConfigData): void {
      if (!config.enabled) throw new OmeroConfigError({ reason: 'OMERO integration is disabled for this brand.' });
      if (!config.host) throw new OmeroConfigError({ reason: 'OMERO host is not configured.' });
      try { new URL(config.host); } catch { throw new OmeroConfigError({ reason: 'OMERO host must be an absolute URL.' }); }
    }
  }
}

export type OmeroService = ReturnType<Services.Omero['exports']>;

module.exports = new Services.Omero().exports();
