# Deployment boundaries

Last updated: 2026-12-22

East-West Commons has two runtimes with deliberately different capabilities. Do not describe the GitHub Pages edition as a full service, and do not treat the local server edition as production.

## What runs where

| Capability | GitHub Pages (static) | Local / Node server |
| --- | --- | --- |
| Reading, Atlas records, Comparison Room, search, citations, learning paths | Yes | Yes |
| Thought Bridge | Deterministic guide composed in the browser | Deterministic guide via `POST /api/guide` |
| External generative model | None | None |
| Contribution submission | No; seed records are read-only | Yes; validated and written to local demo JSON |
| Review queue reading | Seed records only | Yes |
| Review decisions | No | Only with a trusted operator credential configured on the server; otherwise **fail-closed** |
| Durable hosted storage | No | No; `.data/contributions.json` in the running instance |
| Accounts, roles, appeals | No | No |
| Production moderation, privacy programme, abuse controls | No | No |
| API availability | No (`/api` is removed at export) | Yes while the Node server is running |

The Pages workflow removes `apps/web/src/app/api` and `apps/web/src/proxy.ts` from the build workspace only. Nothing is removed from the repository. `NEXT_PUBLIC_STATIC_EXPORT=1` selects the in-browser guide and read-only contribution UI.

## Deployment policy

- **Only `main` deploys the public Pages site.** `.github/workflows/pages.yml` triggers on `push` to `main` and manual dispatch, and its deploy job is additionally guarded by `github.ref == 'refs/heads/main'`.
- The Pages workflow derives `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` from the current GitHub owner and repository name. `apps/web/next.config.ts` consumes the same base-path variable that prefixes public assets; the root locale redirect is relative. Keep these in sync if the site moves to a custom domain or root-hosted Pages site.
- Pull requests and other branches run `.github/workflows/ci.yml` only: dependency install, TypeScript, tests and a production build. They must not publish.
- The `github-pages` environment has a deployment branch policy configured in repository settings. The workflow guard is defence in depth, not a substitute for that setting.
- The build before deployment runs the typecheck and test suite. A failing check blocks the static build and therefore blocks deployment.
- Branch protection requiring the `verify` check is a repository setting, not code. It must be enabled by a repository administrator for the "PRs must pass" rule to be enforced; see the implementation report for the current status.

## Review writes

Review writes are intentionally unavailable unless the server is configured with both:

- `EWC_REVIEW_TOKEN` — a server-only bearer credential; and
- `EWC_REVIEWER_ID` — the reviewer identity recorded in the decision history.

With either value missing, `POST /api/contributions/[id]/review` returns `503 review_unavailable` and writes nothing. With a configured server, a missing or wrong bearer token returns `401`. The request body cannot choose the reviewer: the identity always comes from the server environment. Responses are `Cache-Control: no-store`; successful decisions preserve actor, action, time, note and resulting status in the local store, and a structured log line records the outcome.

This is a **single-operator bridge**, not accounts, roles or production authentication. It has no revocation, multi-reviewer separation, appeals or tamper-evident audit storage. See [SECURITY_BOUNDARIES.md](SECURITY_BOUNDARIES.md).

Copy `.env.example` to a local `.env.local` (or set the variables in the server environment) only when demonstrating the review path. Never commit real values. The GitHub Pages build has no server and never receives these values.

## What must not be claimed

- The Pages site is not a hosted moderation service.
- The local JSON store is not durable or concurrent-safe.
- The demo review path is not a user identity or permission system.
- No content is L3 specialist-reviewed or L4 community-validated.
- The deterministic guide is not a generative RAG system and does not call a language model.

## Verification commands

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run audit:content   # exits non-zero on structural content errors

# Static export, with the same server-only removals as CI:
rm -rf apps/web/src/app/api apps/web/src/proxy.ts
sed -i '/export const dynamic = "force-dynamic";/d' 'apps/web/src/app/[locale]/dialogue/page.tsx'
STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_EXPORT=1 \
  NEXT_PUBLIC_BASE_PATH=/civora \
  NEXT_PUBLIC_SITE_URL=https://greatbeing.github.io/civora \
  npm run build
```

Do not run the static-export removal commands on a checkout you intend to keep without restoring the files from Git afterwards.
