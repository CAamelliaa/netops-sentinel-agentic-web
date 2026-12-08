import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { App } from "../script.js";

test("resolved network validates", async () => {
  const raw = JSON.parse(await readFile(new URL("../netops_sentinel.network.json", import.meta.url), "utf8"));
  const network = new AgentNetwork(raw, "netops_sentinel");
  const result = validateNetwork(network);
  assert.deepEqual(result.errors, [], JSON.stringify(result, null, 2));
  assert.equal(network.findFrontMan(), "netops_front");
});

test("manifest lists network and actions", async () => {
  const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
  assert.equal(manifest.networks[0].name, "netops_sentinel");
  assert.equal(manifest.networks[0].front_man, "netops_front");
  for (const name of [
    "get_ops_state",
    "acknowledge_alert",
    "stage_acl_rule",
    "clear_staged_acl",
    "apply_staged_acl",
    "create_change_note",
  ]) {
    assert.ok(manifest.actions.agentTools.includes(name), name);
  }
});

test("lab snapshot and mutations", () => {
  const page = new App({ headless: true });
  const before = page.getState();
  assert.ok(before.devices.length >= 8);
  assert.ok(before.alerts.some((a) => a.id === "al-1001"));

  const ack = page.acknowledgeAlert({ alertId: "al-1001", operator: "Mei" });
  assert.equal(ack.ok, true);
  assert.equal(ack.alert.status, "acked");

  const staged = page.stageAclRule({
    deviceId: "fw-sh-01",
    action: "deny",
    src: "203.0.113.44/32",
    dst: "10.10.0.0/16",
    service: "tcp/443",
    note: "noisy scanner",
  });
  assert.equal(staged.ok, true);
  assert.equal(page.getState().stagedAcl.length, 1);

  const stale = page.applyStagedAcl({ operator: "Mei", expectedVersion: 0 });
  assert.equal(stale.ok, false);

  const version = page.getState().version;
  const applied = page.applyStagedAcl({ operator: "Mei", expectedVersion: version });
  assert.equal(applied.ok, true);
  assert.equal(page.getState().stagedAcl.length, 0);
  assert.ok(page.getState().appliedAcl.length > before.appliedAcl.length);
});

test("refusals for bad input", () => {
  const page = new App({ headless: true });
  assert.equal(page.acknowledgeAlert({ alertId: "nope", operator: "Mei" }).ok, false);
  assert.equal(page.stageAclRule({ deviceId: "nope", action: "deny", src: "1", dst: "2", service: "tcp/1" }).ok, false);
  assert.equal(page.createChangeNote({ operator: "Mei", summary: "short" }).ok, false);
});
