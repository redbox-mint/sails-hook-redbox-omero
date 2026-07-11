export interface OmeroConfigData {
  enabled: boolean;
  host: string;
  serverId: string;
  defaultGroupId: number;
  requestTimeoutMs: number;
  totalTimeoutMs: number;
  appName: string;
  recordType: string;
  workflowStage: string;
}

/** Brand-aware application configuration for the OMERO integration. */
export class OmeroAppConfig implements OmeroConfigData {
  enabled = false;
  host = '';
  serverId = '1';
  defaultGroupId = 1;
  requestTimeoutMs = 15000;
  totalTimeoutMs = 60000;
  appName = 'omero';
  recordType = 'omero';
  workflowStage = 'draft';

  public static getFieldOrder(): string[] {
    return [
      'enabled', 'host', 'serverId', 'defaultGroupId', 'requestTimeoutMs',
      'totalTimeoutMs', 'appName', 'recordType', 'workflowStage'
    ];
  }
}

export const OMERO_CONFIG_SCHEMA = {
  type: 'object',
  title: 'OMERO Integration',
  description: 'Configuration for connecting ReDBox workspace records to OMERO.',
  additionalProperties: false,
  properties: {
    enabled: { type: 'boolean', title: 'Enabled', default: false },
    host: {
      type: 'string', title: 'OMERO URL', format: 'uri',
      description: 'Base URL of the OMERO web application.', default: ''
    },
    serverId: {
      type: 'string', title: 'Server ID',
      description: 'OMERO server identifier submitted during login.', default: '1'
    },
    defaultGroupId: {
      type: 'integer', title: 'Default Group ID', minimum: 1,
      description: 'Group used when the authenticated OMERO session has no group.', default: 1
    },
    requestTimeoutMs: {
      type: 'integer', title: 'Request Timeout (ms)', minimum: 1, default: 15000
    },
    totalTimeoutMs: {
      type: 'integer', title: 'Login Timeout (ms)', minimum: 1, default: 60000
    },
    appName: {
      type: 'string', title: 'Workspace Application Name', default: 'omero'
    },
    recordType: {
      type: 'string', title: 'Workspace Record Type', default: 'omero'
    },
    workflowStage: {
      type: 'string', title: 'Initial Workflow Stage', default: 'draft'
    }
  },
  required: [
    'enabled', 'host', 'serverId', 'defaultGroupId', 'requestTimeoutMs',
    'totalTimeoutMs', 'appName', 'recordType', 'workflowStage'
  ]
};

export const OMERO_CONFIG_KEY = 'omero';
export const OMERO_CONFIG_MODEL = {
  key: OMERO_CONFIG_KEY,
  modelName: 'OmeroAppConfig',
  title: 'OMERO Integration',
  class: OmeroAppConfig,
  schema: OMERO_CONFIG_SCHEMA,
  secretFields: []
};
