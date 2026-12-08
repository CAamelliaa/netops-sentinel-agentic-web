import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

test("GitHub Pages nojekyll marker exists so .well-known is published", async () => {
  await access(new URL("../.nojekyll", import.meta.url));
});

test("discovery files exist in repo", async () => {
  for (const rel of [
    "../.well-known/nsdeploy.json",
    "../.well-known/nsdeploy-agent.json",
    "../agent-manifest.json",
    "../agent-mcp.json",
  ]) {
    const raw = await readFile(new URL(rel, import.meta.url), "utf8");
    assert.ok(raw.trim().length > 0, rel);
    JSON.parse(raw);
  }
});

test("submission draft has live URLs and does not claim a YouTube video", async () => {
  const text = await readFile(new URL("../SUBMISSION.md", import.meta.url), "utf8");
  assert.match(text, /https:\/\/caamelliaa\.github\.io\/netops-sentinel-agentic-web\//);
  assert.match(text, /https:\/\/github\.com\/CAamelliaa\/netops-sentinel-agentic-web/);
  assert.doesNotMatch(text, /youtube\.com\/watch/i);
  assert.match(text, /human narration/i);
});
