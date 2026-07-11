const { mock } = require('node:test');
const { expect } = require('@researchdatabox/redbox-dev-tools/testing');
const { Effect } = require('effect');
const { clearHookTestGlobals, installHookTestGlobals } = require('../support/globals');

describe('OMERO integration auditing', function () {
  beforeEach(() => installHookTestGlobals());
  afterEach(() => { mock.restoreAll(); delete global.IntegrationAuditService; clearHookTestGlobals(); });

  it('writes a nested successful audit around an Effect', async function () {
    const context = { traceId: 'trace-1', spanId: 'parent-1' };
    const child = { traceId: 'trace-1', spanId: 'child-1' };
    const startAudit = mock.fn(() => child); const completeAudit = mock.fn(); const failAudit = mock.fn();
    global.IntegrationAuditService = { startAudit, completeAudit, failAudit };
    const { withIntegrationAudit } = require('../../dist/api/services/omero/audit.js');
    const result = await Effect.runPromise(Effect.succeed({ count: 2 }).pipe(withIntegrationAudit('rdmp-1', 'readAnnotations', { parent: context, success: value => ({ responseSummary: value }) })));
    expect(result).to.deep.equal({ count: 2 });
    expect(startAudit.mock.calls[0].arguments[2]).to.include({ integrationName: 'omero', traceId: 'trace-1', parentSpanId: 'parent-1' });
    expect(completeAudit.mock.calls).to.have.length(1); expect(failAudit.mock.calls).to.have.length(0);
  });
});
