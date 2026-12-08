// Actions shared with other agent sites through the action bridge.
import { App } from "../script.js";

class BridgeActions {
  // Public lab facts only (synthetic inventory/alerts). "*" lets any peer read after consent.
  static CALLERS = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_ops_state",
      description: "Read synthetic lab sites, devices, alerts, applied ACL, staged ACL snapshot, runbooks and public facts. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readState,
    };
  }

  static readState() {
    const state = App.labSnapshot();
    return {
      ok: true,
      bridge: true,
      facts: state.facts,
      sites: state.sites,
      devices: state.devices,
      alerts: state.alerts,
      appliedAcl: state.appliedAcl,
      stagedAcl: state.stagedAcl,
      runbooks: state.runbooks,
      note: "Bridge read returns a fresh lab snapshot, not another visitor's live tab state.",
    };
  }
}

export const registerActions = BridgeActions.registerActions;
