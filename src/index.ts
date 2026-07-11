import '@researchdatabox/redbox-core';
import { defineRedboxHook, type HookRegistrationMap } from '@researchdatabox/redbox-core';
import type { FormConfigFrame } from '@researchdatabox/sails-ng-common';
import type { HookRedboxControllers } from './api/controllers';
import type { HookRedboxServices } from './api/services';
import { OMERO_CONFIG_MODEL } from './api/configmodels/OmeroAppConfig';
import { recordtypes } from './config/recordtypes';
import { workflows } from './config/workflows';
import { workspacetypes } from './config/workspacetypes';
export {};

const hook = defineRedboxHook({
  initialize(sails, done) {
    sails.after('hook:moduleloader:loaded', () => {
      try {
        const appConfigService = (sails.services as Record<string, unknown>)?.appconfigservice as {
          registerConfigModel?: (model: Record<string, unknown>) => void;
        } | undefined;
        if (appConfigService?.registerConfigModel == null) {
          sails.log.warn('sails-hook-redbox-omero: AppConfigService is unavailable; skipping OMERO config model registration.');
          return;
        }
        appConfigService.registerConfigModel({ ...OMERO_CONFIG_MODEL });
      } catch (error) {
        sails.log.error('sails-hook-redbox-omero: Failed to register the OMERO config model:', error);
      }
    });
    done();
  },
  routes() {
    return { before: {}, after: {
      'GET /:branding/:portal/ws/omero/info': { controller: 'OmeroController', action: 'info' },
      'GET /:branding/:portal/ws/omero/projects/:limit?/:offset?': { controller: 'OmeroController', action: 'projects' },
      'POST /:branding/:portal/ws/omero/login': { controller: 'OmeroController', action: 'login' },
      'POST /:branding/:portal/ws/omero/create': { controller: 'OmeroController', action: 'create' },
      'POST /:branding/:portal/ws/omero/link': { controller: 'OmeroController', action: 'link' },
      'POST /:branding/:portal/ws/omero/checkLink': { controller: 'OmeroController', action: 'checkLink' }
    } };
  },
  defaults: { __configKey__: { _hookTimeout: 120000 }, policies: {} },
  registerRedboxConfig(): HookRegistrationMap { return { recordtype: recordtypes, workflow: workflows, workspacetype: workspacetypes }; },
  registerRedboxControllers(): HookRedboxControllers { return require('./api/controllers').ControllerExports as HookRedboxControllers; },
  registerRedboxServices(): HookRedboxServices { return require('./api/services').ServiceExports as HookRedboxServices; },
  registerRedboxFormConfigs(): Record<string, FormConfigFrame> { return require('./form-config').FormConfigExports as Record<string, FormConfigFrame>; },
  additionalExports: {
    ControllerExports: require('./api/controllers').ControllerExports,
    ServiceExports: require('./api/services').ServiceExports,
    FormConfigExports: require('./form-config').FormConfigExports
  }
});
module.exports = hook;
