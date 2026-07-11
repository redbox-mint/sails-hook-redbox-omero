import { FormConfigFrame } from '@researchdatabox/sails-ng-common';
const formConfig: FormConfigFrame = {
  "name": "omero-1.0-draft",
  "type": "omero",
  "viewCssClasses": "redbox-form form rb-form-view",
  "editCssClasses": "redbox-form form rb-form-edit",
  "enabledValidationGroups": [
    "none"
  ],
  "validators": [],
  "validationGroups": {
    "all": {
      "description": "Validate all fields with validators.",
      "initialMembership": "all"
    },
    "none": {
      "description": "Validate none of the fields.",
      "initialMembership": "none"
    }
  },
  "componentDefinitions": [
    {
      "name": "ContentComponent-fields-0",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ContentComponent",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "template": "<h2>{{content}}</h2>",
          "content": "OMERO"
        }
      },
      "layout": {
        "class": "DefaultLayout",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "labelRequiredStr": "*",
          "cssClassesMap": {},
          "helpTextVisibleOnInit": false,
          "helpTextVisible": false
        }
      }
    },
    {
      "name": "ContentComponent-fields-1",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ContentComponent",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "template": "<h3>{{content}}</h3>",
          "content": "Workspaces"
        }
      },
      "layout": {
        "class": "DefaultLayout",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "labelRequiredStr": "*",
          "cssClassesMap": {},
          "helpTextVisibleOnInit": false,
          "helpTextVisible": false
        }
      }
    },
    {
      "name": "ListWorkspaces",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ContentComponent",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "ListWorkspaces",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "content": "Not yet implemented in v5: v4ClassName \"ListWorkspaceDataField\" v4CompClassName \"\" v4Name \"ListWorkspaces\". At path '[\"fields\",\"2\"]'."
        }
      },
      "layout": {
        "class": "DefaultLayout",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "ListWorkspaces",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "labelRequiredStr": "*",
          "cssClassesMap": {},
          "helpTextVisibleOnInit": false,
          "helpTextVisible": false
        }
      }
    },
    {
      "name": "LinkModal",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ContentComponent",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "LinkModal",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "content": "Not yet implemented in v5: v4ClassName \"LinkModalWorkspaceField\" v4CompClassName \"\" v4Name \"LinkModal\". At path '[\"fields\",\"3\"]'."
        }
      },
      "layout": {
        "class": "DefaultLayout",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "LinkModal",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "labelRequiredStr": "*",
          "cssClassesMap": {},
          "helpTextVisibleOnInit": false,
          "helpTextVisible": false
        }
      }
    },
    {
      "name": "CreateWorkspace",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ContentComponent",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "CreateWorkspace",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "content": "Not yet implemented in v5: v4ClassName \"CreateWorkspaceField\" v4CompClassName \"\" v4Name \"CreateWorkspace\". At path '[\"fields\",\"4\"]'."
        }
      },
      "layout": {
        "class": "DefaultLayout",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "CreateWorkspace",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "labelRequiredStr": "*",
          "cssClassesMap": {},
          "helpTextVisibleOnInit": false,
          "helpTextVisible": false
        }
      }
    },
    {
      "name": "LoginWorkspaceApp",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ContentComponent",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "LoginWorkspaceApp",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "content": "Not yet implemented in v5: v4ClassName \"LoginWorkspaceAppField\" v4CompClassName \"\" v4Name \"LoginWorkspaceApp\". At path '[\"fields\",\"5\"]'."
        }
      },
      "layout": {
        "class": "DefaultLayout",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "label": "LoginWorkspaceApp",
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "labelRequiredStr": "*",
          "cssClassesMap": {},
          "helpTextVisibleOnInit": false,
          "helpTextVisible": false
        }
      }
    },
    {
      "name": "BackToPlan",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ContentComponent",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "template": "<a href=\"{{concat \"/\" branding \"/\" portal \"/record/edit/\"}}\" class=\"{{content.cssClasses}}\">{{content.label}}</a>",
          "content": {
            "href": "/@branding/@portal/record/edit/",
            "cssClasses": "btn btn-large btn-info",
            "label": "Back to your Plan",
            "showPencil": false
          }
        }
      },
      "layout": {
        "class": "InlineLayout",
        "config": {
          "readonly": false,
          "visible": true,
          "editMode": true,
          "disabled": false,
          "autofocus": false,
          "showValidIndicator": false,
          "labelRequiredStr": "*",
          "cssClassesMap": {},
          "helpTextVisibleOnInit": false,
          "helpTextVisible": false
        }
      }
    },
    {
      "name": "validation_summary",
      "constraints": {
        "authorization": {
          "allowRoles": []
        },
        "allowModes": []
      },
      "component": {
        "class": "ValidationSummaryComponent"
      }
    }
  ],
  "debugValue": true,
  "attachmentFields": []
};
export default formConfig;