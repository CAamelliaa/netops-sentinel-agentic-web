# Devpost submission draft (fill YouTube after human narration)

## Project title
NetOps Sentinel — Open Agentic Web for Network Ops & Security

## Tagline
A browser-native NOC/security lab console: JSON agent network, BYOK runtime, and real site actions — no server-side agent host required.

## Project URL (public site)
https://caamelliaa.github.io/netops-sentinel-agentic-web/

## GitHub repo
https://github.com/CAamelliaa/netops-sentinel-agentic-web

## Video
TODO: entrant records with **human narration** (see DEMO_NARRATION.md), uploads to YouTube (public).
Silent preview only (no narration): `demo/netops-sentinel-silent-preview.mp4` — **not** valid alone for Devpost because the entrant must explain the project.

Hackathon: https://cognizant-agenticweb.devpost.com/
Deadline: Jan 11, 2027 @ 8:00am PST

## Screenshots
- `demo/02-top.png`
- `demo/01-console.png`

## Built with
HTML, CSS, JavaScript, JSON, Neuro SAN / nsdeploy browser runtime (agentify-website), Open Agentic Web MVP spec 0.3

## What it does (paste into Devpost)
NetOps Sentinel is a public static Open Agentic Web site for a synthetic network-ops lab. It ships a resolvable agent network JSON, an in-browser runtime, and a console where both humans and the agent share the same site actions (inventory, alerts, ACL staging/apply with confirmation, change notes). Visitors bring their own LLM key; the host never pays for tokens. A bridge snapshot lets other agentic sites read lab state.

## How we built it
Conforms to Cognizant Worldwide Agentic Web MVP: `agent-manifest.json`, `netops_sentinel.network.json`, browser `runtime/`, BYOK settings, CORS-friendly static hosting on GitHub Pages, and irreversible-action confirmation dialogs.

## Challenges / accomplishments
Keeping irreversible ACL apply behind an explicit browser confirm while still letting the agent stage changes; keeping secrets out of the repo; making a demo that works with only a static host.

## Otari (optional)
If used: paste Otari account email + one sentence of friction feedback.
