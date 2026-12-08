# Hosting & GitHub push

This box has **cursor-github MCP read access** as `CAamelliaa`, but **no `gh` login / no token for create+push**, and the GitHub MCP has no create-repo or push-files tools.

## One-time (user)

1. Create an empty **public** repo named e.g. `netops-sentinel-agentic-web` under `CAamelliaa` (GitHub website is fine).
2. On this box (or your machine with the same files):

```bash
cd /workspace/prizehunter/cognizant-agentic-web
gh auth login   # or export GH_TOKEN
git remote add origin https://github.com/CAamelliaa/netops-sentinel-agentic-web.git
git push -u origin main
```

3. Enable **GitHub Pages**: Settings → Pages → Deploy from branch `main` / folder `/ (root)`.
4. Public site URL will be:
   `https://caamelliaa.github.io/netops-sentinel-agentic-web/`
5. Confirm CORS: Pages serves static files; for cross-origin agent fetches you may need a custom header via a Pages alternative if judges link peers. Same-origin judges opening the site is enough for the entry.

## Local preview (already works)

```bash
npm run serve   # http://127.0.0.1:8090/
```
