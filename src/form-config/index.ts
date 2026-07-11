import type { FormConfigFrame } from '@researchdatabox/sails-ng-common';
import { FormConfigExports as CoreFormConfigExports } from '@researchdatabox/redbox-core';
import omeroDraft from './omero-1.0-draft';

export const FormConfigExports: Record<string, FormConfigFrame> = {
  'omero-1.0-draft': omeroDraft,
  'generated-view-only': CoreFormConfigExports['generated-view-only']
};
