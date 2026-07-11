import { Controllers as CoreControllers } from '@researchdatabox/redbox-core';
import { OMERO_CONFIG_KEY, OmeroAppConfig, type OmeroConfigData } from '../configmodels/OmeroAppConfig';
import { OmeroAuditAction, completeAudit, failAudit, startAudit } from '../services/omero/audit';
import { errorMessage } from '../services/omero/errors';
import type { OmeroRequestContext, OmeroSession } from '../services/OmeroService';
import type { IntegrationAuditContext } from '../services/omero/audit';

interface OmeroServiceContract {
  login(config: OmeroConfigData, user: { username: string; password: string }, context: OmeroRequestContext): Promise<OmeroSession>;
  projects(config: OmeroConfigData, session: OmeroSession, limit: number, offset: number, context: OmeroRequestContext): Promise<unknown>;
  createContainer(config: OmeroConfigData, session: OmeroSession, project: Record<string, unknown>, context: OmeroRequestContext): Promise<unknown>;
  annotations(config: OmeroConfigData, session: OmeroSession, projectId: string, context: OmeroRequestContext): Promise<unknown>;
  annotateMap(config: OmeroConfigData, session: OmeroSession, projectId: string, values: unknown[][], context: OmeroRequestContext, annotationId?: number): Promise<unknown>;
}
interface WorkspaceServiceContract {
  workspaceAppFromUserId(userId: string | number, appName: string): unknown;
  updateWorkspaceInfo(id: string | number, info: OmeroSession): unknown;
  createWorkspaceInfo(userId: string | number, appName: string, info: OmeroSession): unknown;
  mapToRecord(project: unknown, recordMap: unknown): Record<string, unknown>;
  createWorkspaceRecord(config: Record<string, unknown>, username: string, record: Record<string, unknown>, recordType: string, workflowStage: string): unknown;
  addWorkspaceToRecord?(rdmpOid: string, workspaceOid: string): Promise<unknown>;
}
declare const WorkspaceService: WorkspaceServiceContract;
declare const BrandingService: { getFullPath(req: Sails.Req): string };
declare const OmeroService: OmeroServiceContract;

function asRecord(value: unknown): Record<string, unknown> { return value != null && typeof value === 'object' ? value as Record<string, unknown> : {}; }
function isObservable(value: unknown): value is { subscribe(next: (value: unknown) => void, error: (error: unknown) => void): unknown } { return value != null && typeof (value as { subscribe?: unknown }).subscribe === 'function'; }
async function awaitValue<T>(value: unknown): Promise<T> {
  if (isObservable(value)) return new Promise<T>((resolve, reject) => value.subscribe(result => resolve(result as T), reject));
  return await Promise.resolve(value as T);
}

export namespace Controllers {
  export class Omero extends CoreControllers.Core.Controller {
    protected override _exportedMethods = ['info', 'login', 'projects', 'create', 'link', 'checkLink'];
    public info(req: Sails.Req, res: Sails.Res): unknown { return this.ajaxOk(req, res, '', { host: this.config(req).host, status: true }); }
    public async login(req: Sails.Req, res: Sails.Res): Promise<unknown> {
      if (!req.isAuthenticated()) return this.ajaxFail(req, res, 'User not authenticated', { status: false });
      const username = String(req.param('username') ?? ''); const password = String(req.param('password') ?? '');
      if (!username || !password) return this.ajaxFail(req, res, 'OMERO username and password are required.', { status: false });
      try {
        const config = this.config(req); const session = await OmeroService.login(config, { username, password }, this.context(req, String(req.user?.id ?? 'login')));
        const existing = asRecord(await awaitValue(WorkspaceService.workspaceAppFromUserId(String(req.user?.id), config.appName)));
        if (existing.id != null) await awaitValue(WorkspaceService.updateWorkspaceInfo(String(existing.id), session));
        else await awaitValue(WorkspaceService.createWorkspaceInfo(String(req.user?.id), config.appName, session));
        return this.ajaxOk(req, res, '', { status: true, login: true });
      } catch (error) { return this.failure(req, res, 'login', error); }
    }
    public async projects(req: Sails.Req, res: Sails.Res): Promise<unknown> {
      if (!req.isAuthenticated()) return this.ajaxFail(req, res, 'User not authenticated', { status: false });
      try {
        const projects = await OmeroService.projects(this.config(req), await this.session(req), Math.max(1, Number(req.param('limit') ?? 10)), Math.max(0, Number(req.param('offset') ?? 0)), this.context(req, String(req.user?.id ?? 'projects')));
        return this.ajaxOk(req, res, '', { status: true, projects });
      } catch (error) { return this.failure(req, res, 'list projects', error); }
    }
    public async create(req: Sails.Req, res: Sails.Res): Promise<unknown> {
      if (!req.isAuthenticated()) return this.ajaxFail(req, res, 'User not authenticated', { status: false });
      try {
        const created = await OmeroService.createContainer(this.config(req), await this.session(req), asRecord(req.param('creation')), this.context(req, String(req.user?.id ?? 'create')));
        return this.ajaxOk(req, res, '', { status: true, create: created });
      } catch (error) { return this.failure(req, res, 'create project', error); }
    }
    public async link(req: Sails.Req, res: Sails.Res): Promise<unknown> {
      if (!req.isAuthenticated()) return this.ajaxFail(req, res, 'User not authenticated', { status: false });
      const rdmp = String(req.param('rdmp') ?? ''); const project = asRecord(req.param('project'));
      if (!rdmp || project['@id'] == null) return this.ajaxFail(req, res, 'A plan and OMERO project are required.', { status: false });
      const config = this.config(req); const parent = startAudit(rdmp, OmeroAuditAction.linkProject, { triggeredBy: req.user?.username, requestSummary: { projectId: project['@id'] } });
      const context = this.context(req, rdmp, parent);
      try {
        const session = await this.session(req); const annotations = asRecord(await OmeroService.annotations(config, session, String(project['@id']), context));
        const existing = this.findAnnotation('stash', Array.isArray(annotations.annotations) ? annotations.annotations : []);
        if (existing) { completeAudit(parent, { message: 'OMERO project was already linked.', responseSummary: { link: existing } }); return this.ajaxOk(req, res, '', { status: true, response: existing }); }
        const record = { ...WorkspaceService.mapToRecord(project, req.param('recordMap')), type: config.recordType, rdmpOid: rdmp };
        const createConfig = { brandingAndPortalUrl: BrandingService.getFullPath(req), redboxHeaders: { 'Cache-Control': 'no-cache', 'Content-Type': 'application/json' } };
        const created = asRecord(await awaitValue(WorkspaceService.createWorkspaceRecord(createConfig, String(req.user?.username ?? ''), record, config.recordType, config.workflowStage)));
        const workspaceOid = String(asRecord(created.data).workspaceOid ?? created.workspaceOid ?? created.oid ?? '');
        if (!workspaceOid) throw new Error('ReDBox did not return the created workspace identifier.');
        await OmeroService.annotateMap(config, session, String(project['@id']), [['stash', `${rdmp}.${workspaceOid}`], ['stash RDMP', `${createConfig.brandingAndPortalUrl}/record/view/${rdmp}`]], context);
        if (WorkspaceService.addWorkspaceToRecord) await WorkspaceService.addWorkspaceToRecord(rdmp, workspaceOid);
        completeAudit(parent, { message: 'OMERO project linked to ReDBox.', responseSummary: { workspaceOid, projectId: project['@id'] } });
        return this.ajaxOk(req, res, '', { status: true, response: { workspaceOid } });
      } catch (error) { failAudit(parent, error, { message: errorMessage(error) }); return this.failure(req, res, 'link project', error); }
    }
    public async checkLink(req: Sails.Req, res: Sails.Res): Promise<unknown> {
      if (!req.isAuthenticated()) return this.ajaxFail(req, res, 'User not authenticated', { status: false });
      try {
        const rdmpId = String(req.param('rdmpId') ?? ''); const response = asRecord(await OmeroService.annotations(this.config(req), await this.session(req), String(req.param('omeroId') ?? ''), this.context(req, rdmpId)));
        const link = this.findAnnotation('stash', Array.isArray(response.annotations) ? response.annotations : []); const [linkedRdmp] = link?.split('.') ?? [];
        return this.ajaxOk(req, res, '', { status: true, check: { ws: Boolean(link), omero: linkedRdmp === rdmpId } });
      } catch (error) { return this.failure(req, res, 'check project link', error); }
    }
    private async session(req: Sails.Req): Promise<OmeroSession> {
      const app = asRecord(await awaitValue(WorkspaceService.workspaceAppFromUserId(String(req.user?.id), this.config(req).appName))); const session = asRecord(app.info) as Partial<OmeroSession>;
      if (!session.csrf || !session.sessionid || !session.sessionUuid) throw new Error('Missing OMERO application credentials; log in again.');
      return session as OmeroSession;
    }
    private config(req: Sails.Req): OmeroConfigData {
      const brandName = String(req.param('branding') ?? '').trim();
      if (!brandName) throw new Error('Unable to resolve OMERO configuration without a brand.');
      const brandingAware = (sails.config as unknown as {
        brandingAware?: (brand: string) => Record<string, unknown> | undefined;
      }).brandingAware;
      if (typeof brandingAware !== 'function') throw new Error('Brand-aware application configuration is unavailable.');
      const brandConfig = asRecord(brandingAware(brandName)?.[OMERO_CONFIG_KEY]);
      return { ...new OmeroAppConfig(), ...brandConfig } as OmeroConfigData;
    }
    private context(req: Sails.Req, oid: string, parentAudit: IntegrationAuditContext | null = null): OmeroRequestContext { return { oid, triggeredBy: req.user?.username == null ? undefined : String(req.user.username), parentAudit }; }
    private findAnnotation(key: string, annotations: unknown[]): string | undefined {
      for (const annotation of annotations) for (const value of (Array.isArray(asRecord(annotation).values) ? asRecord(annotation).values as unknown[] : [])) if (Array.isArray(value) && value[0] === key) return String(value[1]);
      return undefined;
    }
    private failure(req: Sails.Req, res: Sails.Res, action: string, error: unknown): unknown { const message = errorMessage(error); this.logger.error(`Unable to ${action} in OMERO: ${message}`); return this.ajaxFail(req, res, message, { status: false, message }); }
  }
}
export type OmeroController = ReturnType<Controllers.Omero['exports']>;
module.exports = new Controllers.Omero().exports();
