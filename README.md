# NetOps Sentinel — Open Agentic Web

Browser-native **network operations & security lab console** built for the
[Cognizant Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

It is a conforming open agentic website:

1. Public `agent-manifest.json` + resolved `netops_sentinel.network.json`
2. In-browser `runtime/` (nsdeploy-based agentify runtime)
3. Operator UI + agent chat that share the same `website_*` actions
4. BYOK LLM settings (keys stay in the visitor browser; never committed)
5. Bridge export so other agent sites can read the lab snapshot

> Demo data only. Nothing is pushed to real routers, firewalls, or ITSM systems.

## Quick start

Requires **Node.js 22+**.

```bash
# from this directory
npm run build:network   # regenerates *.network.json and discovery files
npm test
npm run serve           # http://127.0.0.1:8090/  (CORS-enabled static server)
```

Open the URL, expand **AI model settings**, paste an Otari / OpenRouter / OpenAI-compatible key,
then try sample prompts such as:

- Which devices are down or degraded, and what open alerts do they have?
- Acknowledge alert al-1001 as operator Mei.
- Stage a deny ACL on fw-sh-01 from 203.0.113.44/32 to 10.10.0.0/16 for tcp/443.
- Apply the staged ACL as operator Mei.

## Spec conformance checklist

| Requirement | Where |
| --- | --- |
| Public agent network JSON | `netops_sentinel.network.json` (built from `netops_sentinel.hocon`) |
| Site manifest | `agent-manifest.json` |
| Browser runtime | `runtime/` |
| User/agent UI | `index.html` console + `#assistant` chat |
| BYOK / LLM settings | runtime settings panel; keys not in repo |
| Site actions | `site-actions.js` → `website_get_ops_state`, `website_acknowledge_alert`, `website_stage_acl_rule`, `website_clear_staged_acl`, `website_apply_staged_acl`, `website_create_change_note` |
| Irreversible confirm | `apply_staged_acl` + dialog in `site.js` |
| Discovery / linking artifacts | `.well-known/nsdeploy.json`, `agent-mcp.json`, `bridge/` |
| CORS hosting | `npm run serve` (or any static host that sends `Access-Control-Allow-Origin`) |

References:

- [Worldwide Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)
- [agentify-website skill](https://github.com/cognizant-ai-labs/agentic-web/tree/main/skills/agentify-website)

## Architecture

- **Front agent** `netops_front`: inventory, alerts, staging, apply, notes
- **Specialist** `security_analyst`: ACL / risk wording from tool facts
- **Page object** `App.page` in `script.js`: single source of truth for UI buttons and tools
- **Synthetic topology**: HQ DC, Shanghai/Singapore edges, Hangzhou branch

## Secrets

- Copy `.env.example` only for local notes. **Do not** put real keys in git.
- The runtime stores visitor keys in browser memory / local storage.

## Limits

- Lab simulation only (no live device access)
- Peer `allowed_peers` starts empty (closed); bridge still publishes a read snapshot for callers that load it
- Full chat answers need a visitor-supplied LLM key (Otari credits optional for the hackathon)

## Submission checklist

| Item | Status |
| --- | --- |
| Public GitHub repo | Done — https://github.com/CAamelliaa/netops-sentinel-agentic-web |
| Public site (GitHub Pages) | Done — https://caamelliaa.github.io/netops-sentinel-agentic-web/ |
| Agent network JSON, runtime, UI, BYOK | In repo |
| Screenshots | `demo/01-console.png`, `demo/02-top.png` |
| Devpost text draft | `SUBMISSION.md` |
| Human-narrated YouTube (< 2 min) | **Not done** — entrant must record and speak (see `DEMO_NARRATION.md`). Silent preview is not a substitute. |
| Devpost form submit | **Not done** — entrant |

## Demo narration

See `DEMO_NARRATION.md` for the entrant-read voiceover script (Chinese + English).
Screen recording without voiceover can live under `demo/`.

## License

- Site content: Apache-2.0
- `runtime/`: Apache-2.0 (nsdeploy / Cognizant agentify runtime; see `runtime/LICENSE.txt`)
