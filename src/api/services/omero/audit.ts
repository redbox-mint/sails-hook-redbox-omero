import { Effect, Exit, Cause } from 'effect';

export const OMERO_INTEGRATION_NAME = 'omero';
export const OmeroAuditAction = {
  login: 'login', listProjects: 'listProjects', createProject: 'createProject',
  readAnnotations: 'readAnnotations', writeAnnotation: 'writeAnnotation', linkProject: 'linkProject'
} as const;

export interface IntegrationAuditContext { traceId: string; spanId: string; [key: string]: unknown }
interface AuditService {
  startAudit(oid: string, action: string, options: Record<string, unknown>): IntegrationAuditContext;
  completeAudit(context: IntegrationAuditContext, details?: Record<string, unknown>): void;
  failAudit(context: IntegrationAuditContext, error: unknown, details?: Record<string, unknown>): void;
  registerOutcomeMapper?(name: string, mapper: (audit: { status?: string }) => unknown): void;
}

function service(): AuditService | undefined {
  return (globalThis as { IntegrationAuditService?: AuditService }).IntegrationAuditService;
}
export function startAudit(oid: string, action: string, options: Record<string, unknown> = {}): IntegrationAuditContext | null {
  try { return service()?.startAudit(oid, action, { integrationName: OMERO_INTEGRATION_NAME, ...options }) ?? null; }
  catch { return null; }
}
export function completeAudit(context: IntegrationAuditContext | null, details?: Record<string, unknown>): void {
  if (context) try { service()?.completeAudit(context, details); } catch { /* audit must not break integration */ }
}
export function failAudit(context: IntegrationAuditContext | null, error: unknown, details?: Record<string, unknown>): void {
  if (context) try { service()?.failAudit(context, error, details); } catch { /* audit must not break integration */ }
}
export function childOptions(parent: IntegrationAuditContext | null, options: Record<string, unknown> = {}): Record<string, unknown> {
  return parent ? { ...options, traceId: parent.traceId, parentSpanId: parent.spanId } : options;
}
export function withIntegrationAudit<A, E, R>(oid: string, action: string, options: {
  parent?: IntegrationAuditContext | null; brandId?: string; triggeredBy?: string;
  requestSummary?: Record<string, unknown>; success?: (value: A) => Record<string, unknown>;
} = {}) {
  return (effect: Effect.Effect<A, E, R>): Effect.Effect<A, E, R> => Effect.suspend(() => {
    const context = startAudit(oid, action, childOptions(options.parent ?? null, {
      brandId: options.brandId,
      triggeredBy: options.triggeredBy,
      requestSummary: options.requestSummary
    }));
    return effect.pipe(Effect.onExit(exit => Effect.sync(() => {
      if (Exit.isSuccess(exit)) completeAudit(context, options.success?.(exit.value));
      else failAudit(context, Exit.isInterrupted(exit) ? 'interrupted' : Cause.squash(exit.cause));
    })));
  });
}
export function registerOutcomeMapper(): void {
  service()?.registerOutcomeMapper?.(OMERO_INTEGRATION_NAME, audit => {
    if (audit.status === 'started') return { state: 'in-progress', severity: 'in-progress', labelKey: '@integration-status-outcome-omero-in-progress' };
    if (audit.status === 'failed') return { state: 'error', severity: 'error', labelKey: '@integration-status-outcome-omero-error', helpKey: '@integration-status-outcome-omero-error-help' };
    if (audit.status === 'success') return { state: 'provisioned', severity: 'success', labelKey: '@integration-status-outcome-omero-success' };
    if (audit.status === 'none') return { state: 'none', severity: 'none', labelKey: '@integration-status-outcome-omero-none' };
    return undefined;
  });
}
