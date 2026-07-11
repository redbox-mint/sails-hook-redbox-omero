const { expect } = require('@researchdatabox/redbox-dev-tools/testing');

describe('sails-hook-redbox-omero integration', function () {
  it('registers the OMERO service and migrated form with the lifted portal', function () {
    expect(sails.services.omeroservice).to.exist;
    const hookModule = require('@researchdatabox/sails-hook-redbox-omero');
    expect(hookModule.registerRedboxFormConfigs()).to.have.property('omero-1.0-draft');
    const defaultBrand = sails.config.brandingConfiguration.brands[0];
    expect(sails.config.brandingAware(defaultBrand.name)).to.have.property('omero');
  });
});
