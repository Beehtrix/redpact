# Redpact web UI

The review workspace uses HeroUI v3 components and theme tokens.

`src/api/` contains the HTTP client, wire types, SWR queries and live updates.
Development uses the client in `src/mock/` unless `VITE_API=http` is set.

```bash
npm install
npm run dev        # mock data on http://localhost:5173
VITE_API=http npm run dev   # talk to a running runtime instead
npm run build:demo # the hosted demo: mock data under /demo/, in dist-demo
npm test
npm run typecheck
npm run lint       # Oxlint, warnings fail
npm run format     # Oxfmt rewrites files; format:check only reports
npm run check      # all of the above, as scripts/check.sh runs it
```
