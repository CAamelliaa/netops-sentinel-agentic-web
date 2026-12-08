# Hosting & GitHub push

Public repo and GitHub Pages are already live:

- Repo: https://github.com/CAamelliaa/netops-sentinel-agentic-web
- Pages: https://caamelliaa.github.io/netops-sentinel-agentic-web/ (HTTP 200)

GitHub Pages runs Jekyll by default and does **not** publish dot-directories. `.well-known/nsdeploy.json` returns 404 unless a root `.nojekyll` file is in the published branch. Keep `.nojekyll` in the repo so discovery files stay public.

CORS: Pages responses include `Access-Control-Allow-Origin: *` on the checked public files.

## Remaining (entrant only)

1. Record a **human-narrated** demo under 2 minutes (script: `DEMO_NARRATION.md`). Do not use AI voiceover.
2. Upload that video to YouTube as **public** and paste the link on Devpost.
3. Submit the Devpost form. There is **no** YouTube URL yet.

## Local preview (already works)

```bash
npm run serve   # http://127.0.0.1:8090/
```
