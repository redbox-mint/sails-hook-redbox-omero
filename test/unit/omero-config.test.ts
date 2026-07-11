const { expect } = require('@researchdatabox/redbox-dev-tools/testing');

describe('OMERO AppConfig model', function () {
  it('exposes schema defaults, validation, and editor field ordering', function () {
    const { OmeroAppConfig, OMERO_CONFIG_MODEL } = require('../../dist/api/configmodels/OmeroAppConfig.js');
    const config = new OmeroAppConfig();
    expect(config).to.deep.include({ enabled: false, host: '', serverId: '1', defaultGroupId: 1, requestTimeoutMs: 15000, totalTimeoutMs: 60000 });
    expect(OmeroAppConfig.getFieldOrder()).to.deep.equal(Object.keys(OMERO_CONFIG_MODEL.schema.properties));
    expect(OMERO_CONFIG_MODEL.schema.required).to.include.members(['enabled', 'host', 'requestTimeoutMs', 'totalTimeoutMs']);
    expect(OMERO_CONFIG_MODEL.secretFields).to.deep.equal([]);
  });
});
