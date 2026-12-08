// NetOps Sentinel page logic. Buttons and the agent assistant share App.page.
export class App {
  static SITES = [
    { id: "hq-dc1", name: "HQ DC1", region: "APAC", tier: "core" },
    { id: "edge-sh", name: "Shanghai Edge", region: "APAC", tier: "edge" },
    { id: "edge-sg", name: "Singapore Edge", region: "APAC", tier: "edge" },
    { id: "branch-hz", name: "Hangzhou Branch", region: "APAC", tier: "branch" },
  ];

  static DEVICES = [
    { id: "fw-hq-01", name: "fw-hq-01", role: "firewall", siteId: "hq-dc1", vendor: "Fortinet", os: "FortiOS 7.4", mgmtIp: "10.0.0.1", status: "up", cpu: 31, mem: 44 },
    { id: "cr-hq-01", name: "cr-hq-01", role: "core-router", siteId: "hq-dc1", vendor: "Huawei", os: "VRP 8", mgmtIp: "10.0.0.2", status: "up", cpu: 22, mem: 38 },
    { id: "sw-hq-agg1", name: "sw-hq-agg1", role: "agg-switch", siteId: "hq-dc1", vendor: "Cisco", os: "NX-OS 10", mgmtIp: "10.0.0.11", status: "up", cpu: 18, mem: 29 },
    { id: "fw-sh-01", name: "fw-sh-01", role: "firewall", siteId: "edge-sh", vendor: "Palo Alto", os: "PAN-OS 11", mgmtIp: "10.10.0.1", status: "degraded", cpu: 71, mem: 66 },
    { id: "ce-sh-01", name: "ce-sh-01", role: "edge-router", siteId: "edge-sh", vendor: "Cisco", os: "IOS-XE 17", mgmtIp: "10.10.0.2", status: "up", cpu: 40, mem: 51 },
    { id: "fw-sg-01", name: "fw-sg-01", role: "firewall", siteId: "edge-sg", vendor: "Fortinet", os: "FortiOS 7.4", mgmtIp: "10.20.0.1", status: "up", cpu: 27, mem: 41 },
    { id: "ce-sg-01", name: "ce-sg-01", role: "edge-router", siteId: "edge-sg", vendor: "Juniper", os: "Junos 22", mgmtIp: "10.20.0.2", status: "up", cpu: 19, mem: 33 },
    { id: "sw-hz-01", name: "sw-hz-01", role: "access-switch", siteId: "branch-hz", vendor: "H3C", os: "Comware 9", mgmtIp: "10.30.0.10", status: "down", cpu: 0, mem: 0 },
  ];

  static RUNBOOKS = [
    { id: "rb-bgp-flap", title: "BGP flap triage", appliesTo: ["core-router", "edge-router"], steps: ["Check interface counters and optical power", "Compare BGP neighbor last-error", "Hold dampening / clear only after root cause", "Open change ticket if policy change needed"] },
    { id: "rb-fw-cpu", title: "Firewall high CPU", appliesTo: ["firewall"], steps: ["Identify top sessions and app-ids", "Check IPS/AV surge", "Rate-limit noisy source if confirmed attack", "Scale or fail over if sustained >80%"] },
    { id: "rb-link-down", title: "Access link down", appliesTo: ["access-switch", "agg-switch"], steps: ["Verify physical layer and SFP", "Check STP / port-security", "Bounce only if safe window", "Escalate to onsite if still down"] },
    { id: "rb-acl-change", title: "ACL change control", appliesTo: ["firewall", "edge-router"], steps: ["Stage rule with explicit source/dest/service", "Simulate hit count / shadow risk", "Get operator confirm", "Apply in maintenance window and verify"] },
  ];

  static INITIAL_ALERTS = [
    { id: "al-1001", severity: "critical", deviceId: "sw-hz-01", title: "Device unreachable", detail: "ICMP/SNMP timeout for 6 minutes", openedAt: "2026-12-08T12:40:00Z", status: "open" },
    { id: "al-1002", severity: "high", deviceId: "fw-sh-01", title: "CPU above 70%", detail: "Sustained CPU 71% with session spike from 203.0.113.44", openedAt: "2026-12-08T12:55:00Z", status: "open" },
    { id: "al-1003", severity: "medium", deviceId: "ce-sh-01", title: "BGP flapping AS65001", detail: "Neighbor 10.10.255.1 reset twice in 15m", openedAt: "2026-12-08T13:05:00Z", status: "open" },
    { id: "al-1004", severity: "low", deviceId: "sw-hq-agg1", title: "Optics warning", detail: "Te1/0/24 Rx power near low threshold", openedAt: "2026-12-08T11:20:00Z", status: "acked" },
  ];

  static APPLIED_ACL = [
    { id: "acl-1", deviceId: "fw-hq-01", action: "permit", src: "10.0.0.0/8", dst: "10.0.0.0/8", service: "any", note: "Internal east-west" },
    { id: "acl-2", deviceId: "fw-hq-01", action: "deny", src: "0.0.0.0/0", dst: "10.0.0.0/8", service: "tcp/23", note: "Block inbound telnet" },
    { id: "acl-3", deviceId: "fw-sh-01", action: "permit", src: "203.0.113.0/24", dst: "10.10.5.0/24", service: "tcp/443", note: "Partner HTTPS" },
  ];

  static FACTS = {
    product: "NetOps Sentinel",
    purpose: "Demo network operations and security console that runs as an Open Agentic Web site in the browser.",
    dataMode: "Synthetic lab topology only. No live production devices are contacted.",
    cannotDo: [
      "Push config to real network gear",
      "Open VPN tunnels or SSH to devices",
      "Store or transmit operator API keys to our servers",
      "Perform paid threat intel lookups",
      "Create real change tickets in ServiceNow/Jira",
    ],
    links: {
      challenge: "https://cognizant-agenticweb.devpost.com/",
      spec: "https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md",
      sourceHint: "See this repository README for run and hosting steps.",
    },
  };

  constructor(options = {}) {
    this.version = 1;
    this.alerts = App.INITIAL_ALERTS.map((a) => ({ ...a }));
    this.stagedAcl = [];
    this.appliedAcl = App.APPLIED_ACL.map((r) => ({ ...r }));
    this.changes = [];
    this.filter = { severity: "all", status: "all" };
    this.lastApply = null;
    this.headless = Boolean(options.headless);
    if (!this.headless && typeof document !== "undefined") {
      this._bindUi();
      this.render();
    }
  }

  /** Fresh lab snapshot for bridge / tests without binding the console UI. */
  static labSnapshot() {
    return new App({ headless: true }).getState();
  }

  _bindUi() {
    const sev = document.querySelector("#filter-severity");
    const st = document.querySelector("#filter-status");
    if (sev) sev.addEventListener("change", () => {
      this.filter.severity = sev.value;
      this.render();
    });
    if (st) st.addEventListener("change", () => {
      this.filter.status = st.value;
      this.render();
    });
    document.querySelector("#btn-ack-selected")?.addEventListener("click", () => {
      const id = document.querySelector("#alert-select")?.value;
      if (!id) return;
      this.acknowledgeAlert({ alertId: id, operator: "console-operator" });
    });
    document.querySelector("#btn-stage-acl")?.addEventListener("click", () => {
      const deviceId = document.querySelector("#acl-device")?.value;
      const action = document.querySelector("#acl-action")?.value;
      const src = document.querySelector("#acl-src")?.value?.trim();
      const dst = document.querySelector("#acl-dst")?.value?.trim();
      const service = document.querySelector("#acl-service")?.value?.trim();
      const note = document.querySelector("#acl-note")?.value?.trim() || "";
      this.stageAclRule({ deviceId, action, src, dst, service, note });
    });
    document.querySelector("#btn-apply-acl")?.addEventListener("click", () => {
      const operator = document.querySelector("#apply-operator")?.value?.trim() || "console-operator";
      const expectedVersion = this.version;
      const ok = window.confirm("Apply all staged ACL rules to the demo policy set? This cannot be undone in this tab.");
      if (!ok) return;
      this.applyStagedAcl({ operator, expectedVersion });
    });
  }

  siteName(siteId) {
    return App.SITES.find((s) => s.id === siteId)?.name || siteId;
  }

  deviceIds() {
    return App.DEVICES.map((d) => d.id);
  }

  alertIds() {
    return this.alerts.map((a) => a.id);
  }

  getState() {
    const filtered = this.alerts.filter((a) => {
      if (this.filter.severity !== "all" && a.severity !== this.filter.severity) return false;
      if (this.filter.status !== "all" && a.status !== this.filter.status) return false;
      return true;
    });
    return {
      ok: true,
      version: this.version,
      now: new Date().toISOString(),
      facts: App.FACTS,
      sites: App.SITES,
      devices: App.DEVICES.map((d) => ({ ...d, siteName: this.siteName(d.siteId) })),
      alerts: filtered,
      alertCounts: {
        open: this.alerts.filter((a) => a.status === "open").length,
        acked: this.alerts.filter((a) => a.status === "acked").length,
        criticalOpen: this.alerts.filter((a) => a.status === "open" && a.severity === "critical").length,
      },
      appliedAcl: this.appliedAcl.slice(),
      stagedAcl: this.stagedAcl.slice(),
      changes: this.changes.slice(0, 20),
      runbooks: App.RUNBOOKS,
      filter: { ...this.filter },
      lastApply: this.lastApply,
    };
  }

  acknowledgeAlert(args) {
    const alertId = String(args?.alertId || "");
    const operator = String(args?.operator || "").trim();
    if (!alertId) return { ok: false, reason: "alertId is required.", field: "alertId" };
    if (!operator) return { ok: false, reason: "operator name is required.", field: "operator" };
    const alert = this.alerts.find((a) => a.id === alertId);
    if (!alert) return { ok: false, reason: `Unknown alertId ${alertId}.`, field: "alertId" };
    if (alert.status === "acked") {
      return { ok: true, unchanged: true, alert: { ...alert }, version: this.version };
    }
    alert.status = "acked";
    alert.ackedBy = operator;
    alert.ackedAt = new Date().toISOString();
    this.version += 1;
    this.changes.unshift({
      id: `chg-${this.version}`,
      type: "ack_alert",
      at: alert.ackedAt,
      operator,
      summary: `Acknowledged ${alert.id}: ${alert.title}`,
    });
    this.render();
    return { ok: true, alert: { ...alert }, version: this.version };
  }

  stageAclRule(args) {
    const deviceId = String(args?.deviceId || "");
    const action = String(args?.action || "");
    const src = String(args?.src || "").trim();
    const dst = String(args?.dst || "").trim();
    const service = String(args?.service || "").trim();
    const note = String(args?.note || "").trim();
    if (!this.deviceIds().includes(deviceId)) {
      return { ok: false, reason: "deviceId must be a known device.", field: "deviceId" };
    }
    if (!["permit", "deny"].includes(action)) {
      return { ok: false, reason: "action must be permit or deny.", field: "action" };
    }
    if (!src || !dst || !service) {
      return { ok: false, reason: "src, dst and service are required.", field: "src" };
    }
    if (src.length > 64 || dst.length > 64 || service.length > 32) {
      return { ok: false, reason: "Field too long.", field: "src" };
    }
    const id = `stage-${this.version + 1}-${this.stagedAcl.length + 1}`;
    const rule = { id, deviceId, action, src, dst, service, note, stagedAt: new Date().toISOString() };
    this.stagedAcl.push(rule);
    this.version += 1;
    this.changes.unshift({
      id: `chg-${this.version}`,
      type: "stage_acl",
      at: rule.stagedAt,
      operator: "staging",
      summary: `Staged ${action} ${src} -> ${dst} ${service} on ${deviceId}`,
    });
    this.render();
    return { ok: true, rule, stagedAcl: this.stagedAcl.slice(), version: this.version };
  }

  clearStagedAcl(args) {
    const expectedVersion = Number(args?.expectedVersion);
    if (!Number.isInteger(expectedVersion)) {
      return { ok: false, reason: "expectedVersion is required.", field: "expectedVersion" };
    }
    if (expectedVersion !== this.version) {
      return { ok: false, reason: `Stale version: expected ${expectedVersion}, current ${this.version}.`, field: "expectedVersion" };
    }
    this.stagedAcl = [];
    this.version += 1;
    this.render();
    return { ok: true, stagedAcl: [], version: this.version };
  }

  applyStagedAcl(args) {
    const operator = String(args?.operator || "").trim();
    const expectedVersion = Number(args?.expectedVersion);
    if (!operator) return { ok: false, reason: "operator is required.", field: "operator" };
    if (!Number.isInteger(expectedVersion)) {
      return { ok: false, reason: "expectedVersion is required.", field: "expectedVersion" };
    }
    if (expectedVersion !== this.version) {
      return { ok: false, reason: `Stale version: expected ${expectedVersion}, current ${this.version}. Re-read state.`, field: "expectedVersion" };
    }
    if (this.stagedAcl.length === 0) {
      return { ok: false, reason: "No staged ACL rules to apply.", field: "stagedAcl" };
    }
    const applied = this.stagedAcl.map((r, idx) => ({
      id: `acl-applied-${this.version + 1}-${idx + 1}`,
      deviceId: r.deviceId,
      action: r.action,
      src: r.src,
      dst: r.dst,
      service: r.service,
      note: r.note || "Applied from staged set",
    }));
    this.appliedAcl = this.appliedAcl.concat(applied);
    const count = applied.length;
    this.stagedAcl = [];
    this.version += 1;
    const at = new Date().toISOString();
    this.lastApply = { at, operator, count, ruleIds: applied.map((r) => r.id) };
    this.changes.unshift({
      id: `chg-${this.version}`,
      type: "apply_acl",
      at,
      operator,
      summary: `Applied ${count} staged ACL rule(s) (demo only)`,
    });
    this.render();
    return { ok: true, applied, lastApply: this.lastApply, version: this.version };
  }

  createChangeNote(args) {
    const operator = String(args?.operator || "").trim();
    const summary = String(args?.summary || "").trim();
    const risk = String(args?.risk || "medium");
    if (!operator) return { ok: false, reason: "operator is required.", field: "operator" };
    if (summary.length < 8) return { ok: false, reason: "summary must be at least 8 characters.", field: "summary" };
    if (!["low", "medium", "high"].includes(risk)) {
      return { ok: false, reason: "risk must be low, medium or high.", field: "risk" };
    }
    this.version += 1;
    const note = {
      id: `chg-${this.version}`,
      type: "note",
      at: new Date().toISOString(),
      operator,
      risk,
      summary,
    };
    this.changes.unshift(note);
    this.render();
    return { ok: true, note, version: this.version };
  }

  render() {
    if (this.headless || typeof document === "undefined") return;
    const state = this.getState();
    const setText = (sel, text) => {
      const el = document.querySelector(sel);
      if (el) el.textContent = text;
    };
    setText("#stat-devices", String(state.devices.length));
    setText("#stat-open-alerts", String(state.alertCounts.open));
    setText("#stat-critical", String(state.alertCounts.criticalOpen));
    setText("#stat-staged", String(state.stagedAcl.length));
    setText("#stat-version", String(state.version));

    const deviceBody = document.querySelector("#device-body");
    if (deviceBody) {
      deviceBody.innerHTML = state.devices.map((d) => `
        <tr class="status-${d.status}">
          <td><code>${d.id}</code></td>
          <td>${d.role}</td>
          <td>${d.siteName}</td>
          <td>${d.vendor} / ${d.os}</td>
          <td>${d.mgmtIp}</td>
          <td><span class="pill ${d.status}">${d.status}</span></td>
          <td>${d.cpu}%</td>
          <td>${d.mem}%</td>
        </tr>`).join("");
    }

    const alertBody = document.querySelector("#alert-body");
    if (alertBody) {
      alertBody.innerHTML = state.alerts.map((a) => `
        <tr>
          <td><code>${a.id}</code></td>
          <td><span class="pill sev-${a.severity}">${a.severity}</span></td>
          <td>${a.deviceId}</td>
          <td>${a.title}</td>
          <td>${a.status}${a.ackedBy ? ` (${a.ackedBy})` : ""}</td>
          <td>${a.openedAt}</td>
        </tr>`).join("");
    }

    const alertSelect = document.querySelector("#alert-select");
    if (alertSelect) {
      const openIds = this.alerts.filter((a) => a.status === "open");
      alertSelect.innerHTML = openIds.map((a) => `<option value="${a.id}">${a.id} — ${a.title}</option>`).join("")
        || `<option value="">No open alerts</option>`;
    }

    const aclDevice = document.querySelector("#acl-device");
    if (aclDevice && !aclDevice.options.length) {
      aclDevice.innerHTML = App.DEVICES.map((d) => `<option value="${d.id}">${d.id} (${d.role})</option>`).join("");
    }

    const staged = document.querySelector("#staged-body");
    if (staged) {
      staged.innerHTML = state.stagedAcl.length
        ? state.stagedAcl.map((r) => `<tr><td>${r.id}</td><td>${r.deviceId}</td><td>${r.action}</td><td>${r.src}</td><td>${r.dst}</td><td>${r.service}</td><td>${r.note || ""}</td></tr>`).join("")
        : `<tr><td colspan="7">No staged rules</td></tr>`;
    }

    const applied = document.querySelector("#applied-body");
    if (applied) {
      applied.innerHTML = state.appliedAcl.map((r) => `<tr><td>${r.id}</td><td>${r.deviceId}</td><td>${r.action}</td><td>${r.src}</td><td>${r.dst}</td><td>${r.service}</td><td>${r.note || ""}</td></tr>`).join("");
    }

    const changes = document.querySelector("#change-body");
    if (changes) {
      changes.innerHTML = state.changes.length
        ? state.changes.map((c) => `<tr><td>${c.id}</td><td>${c.type}</td><td>${c.operator || ""}</td><td>${c.summary}</td><td>${c.at}</td></tr>`).join("")
        : `<tr><td colspan="5">No changes yet</td></tr>`;
    }

    const runbooks = document.querySelector("#runbook-list");
    if (runbooks) {
      runbooks.innerHTML = App.RUNBOOKS.map((r) => `<li><strong>${r.title}</strong> <em>(${r.appliesTo.join(", ")})</em><ol>${r.steps.map((s) => `<li>${s}</li>`).join("")}</ol></li>`).join("");
    }
  }
}

const isConsolePage = typeof document !== "undefined" && Boolean(document.querySelector("#device-body"));
App.page = new App({ headless: !isConsolePage });
export default App;
