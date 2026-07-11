const { expect } = require('@researchdatabox/redbox-dev-tools/testing');
const { clearHookTestGlobals, installHookTestGlobals } = require('../support/globals');
let hookModule;

describe('OMERO hook entrypoint', function () {
  beforeEach(() => { installHookTestGlobals(); hookModule = require('../../dist/index.js'); });
  afterEach(() => clearHookTestGlobals());

  it('registers migrated config, controller, service, and form', function () {
    expect(hookModule.registerRedboxConfig()).to.have.keys(['recordtype', 'workflow', 'workspacetype']);
    expect(hookModule.registerRedboxServices()).to.have.property('OmeroService');
    expect(hookModule.registerRedboxControllers()).to.have.property('OmeroController');
    expect(hookModule.registerRedboxFormConfigs()).to.have.keys(['omero-1.0-draft', 'generated-view-only']);
    expect(hookModule.registerFormConfig()).to.equal(hookModule.registerRedboxFormConfigs());
  });

  it('registers the OMERO AppConfig model after the module loader', function () {
    const registered = []; let moduleLoaderHandler;
    global.sails.services.appconfigservice = { registerConfigModel: model => registered.push(model) };
    global.sails.after = (event, handler) => { if (event === 'hook:moduleloader:loaded') moduleLoaderHandler = handler; };
    const hook = hookModule(global.sails); let initialized = false;
    hook.initialize(() => { initialized = true; }); moduleLoaderHandler();
    expect(initialized).to.equal(true);
    expect(registered).to.have.length(1);
    expect(registered[0]).to.include({ key: 'omero', modelName: 'OmeroAppConfig', title: 'OMERO Integration' });
    expect(new registered[0].class()).to.include({ enabled: false, host: '', serverId: '1' });
  });

  it('exposes all legacy OMERO routes through the v5 factory', function () {
    const hook = hookModule(global.sails);
    expect(hook.routes.after).to.have.keys([
      'GET /:branding/:portal/ws/omero/info',
      'GET /:branding/:portal/ws/omero/projects/:limit?/:offset?',
      'POST /:branding/:portal/ws/omero/login',
      'POST /:branding/:portal/ws/omero/create',
      'POST /:branding/:portal/ws/omero/link',
      'POST /:branding/:portal/ws/omero/checkLink'
    ]);
  });
});
