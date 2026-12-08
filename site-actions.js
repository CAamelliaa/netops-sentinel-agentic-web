// Registers NetOps Sentinel operations with the agent runtime.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.acknowledgeAlertAction());
    actions.register(SiteActions.stageAclRuleAction());
    actions.register(SiteActions.clearStagedAclAction());
    actions.register(SiteActions.applyStagedAclAction());
    actions.register(SiteActions.createChangeNoteAction());
  }

  static readStateAction() {
    return {
      name: "get_ops_state",
      description: "Read the lab console state: sites, devices, filtered alerts, alert counts, applied and staged ACL, change log, runbooks, facts (including what this site cannot do), filter and version. Call it before answering about inventory, alerts, ACL or runbooks, and again in each turn that needs current numbers: the visitor can also use the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  static readState() {
    return App.page.getState();
  }

  static acknowledgeAlertAction() {
    return {
      name: "acknowledge_alert",
      description: "Call only when the visitor asks to acknowledge an alert. Uses an alertId from website_get_ops_state. Marks that alert acked with the operator name. Returns the alert and new version, or ok false with a reason.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["alertId", "operator"],
        properties: {
          alertId: {
            type: "string",
            enum: App.page.alertIds(),
            description: "Alert id from website_get_ops_state.",
          },
          operator: {
            type: "string",
            minLength: 1,
            maxLength: 64,
            description: "Operator name the visitor gave.",
          },
        },
      },
      execute: SiteActions.acknowledgeAlert,
    };
  }

  static acknowledgeAlert(args) {
    return App.page.acknowledgeAlert(args);
  }

  static stageAclRuleAction() {
    return {
      name: "stage_acl_rule",
      description: "Call only when the visitor asks to stage an ACL change. Adds one rule to the staged set (not applied yet). deviceId must come from website_get_ops_state. Returns the staged rule and version, or ok false.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["deviceId", "action", "src", "dst", "service"],
        properties: {
          deviceId: {
            type: "string",
            enum: App.page.deviceIds(),
            description: "Device id from website_get_ops_state.",
          },
          action: {
            type: "string",
            enum: ["permit", "deny"],
            description: "permit or deny.",
          },
          src: { type: "string", maxLength: 64, description: "Source CIDR or host." },
          dst: { type: "string", maxLength: 64, description: "Destination CIDR or host." },
          service: { type: "string", maxLength: 32, description: "Service such as tcp/443 or any." },
          note: { type: "string", maxLength: 120, description: "Optional short note." },
        },
      },
      execute: SiteActions.stageAclRule,
    };
  }

  static stageAclRule(args) {
    return App.page.stageAclRule(args);
  }

  static clearStagedAclAction() {
    return {
      name: "clear_staged_acl",
      description: "Clear all staged ACL rules when the visitor asks. In the same turn, first call website_get_ops_state for expectedVersion. Returns empty staged list and new version, or ok false on stale version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["expectedVersion"],
        properties: {
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "Current version from website_get_ops_state in this turn.",
          },
        },
      },
      execute: SiteActions.clearStagedAcl,
    };
  }

  static clearStagedAcl(args) {
    return App.page.clearStagedAcl(args);
  }

  static applyStagedAclAction() {
    return {
      name: "apply_staged_acl",
      description: "Apply every staged ACL rule into this tab's demo applied policy. First ask for the operator name. In the turn you call it, first call website_get_ops_state and wait: this needs the current version. The browser asks the visitor to confirm. Refuses a stale expectedVersion or an empty staged set. Demo only: no real devices are updated.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["operator", "expectedVersion"],
        properties: {
          operator: {
            type: "string",
            minLength: 1,
            maxLength: 64,
            description: "Operator name confirming the apply.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 0,
            description: "Current version from website_get_ops_state in this turn.",
          },
        },
      },
      execute: SiteActions.applyStagedAcl,
    };
  }

  static applyStagedAcl(args) {
    return App.page.applyStagedAcl(args);
  }

  static createChangeNoteAction() {
    return {
      name: "create_change_note",
      description: "Add a short change-log note when the visitor asks to record intent or triage notes. Does not change devices or ACL.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["operator", "summary"],
        properties: {
          operator: { type: "string", minLength: 1, maxLength: 64 },
          summary: { type: "string", minLength: 8, maxLength: 240 },
          risk: { type: "string", enum: ["low", "medium", "high"], description: "Optional risk label; default medium if omitted by caller after asking." },
        },
      },
      execute: SiteActions.createChangeNote,
    };
  }

  static createChangeNote(args) {
    return App.page.createChangeNote(args);
  }
}

export const registerActions = SiteActions.registerActions;
