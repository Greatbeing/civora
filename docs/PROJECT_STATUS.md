# Project Status

Last updated: 2026-12-22

## Current stage

Working bilingual research preview with an ordinary-reader front door. The **Human Questions** layer at `/questions` now opens with three short bilingual readings before the atlas; the web application, content records, grounded guide, learning paths and contribution review demo run from this repository. A static reading edition is live at [greatbeing.github.io/civora](https://greatbeing.github.io/civora/); only `main` deploys it, through `.github/workflows/pages.yml`, which derives the Pages base path from the current repository name. The server edition (guide API, contribution API, review API) runs locally and has no production hosting. Review writes are fail-closed unless a server operator credential is configured; this is a single-operator bridge, not user authentication. No user accounts or production moderation system exists yet, and no record has completed specialist (L3) or community (L4) review.

## Shipped in code

### Web application (`apps/web`)

- Next.js 16 App Router, React 19 and Tailwind CSS 4 with a paper/ink design-token system.
- Bilingual routing (`/zh`, `/en`) with cookie- and `Accept-Language`-aware locale proxy, per-page metadata, hreflang alternates, Open Graph, sitemap, robots and a bilingual global 404.
- Command palette search (`⌘K`), theme toggle with no-flash inline script, responsive header and mobile menu, skip link.
- Pages: home, **Human Questions** index and three readings, atlas index with tradition filters and text search, twelve concept records, **Comparison Room** index and fourteen comparison dossiers, three learning paths plus path runner, Thought Bridge console, Dialogue Commons, developer documentation, About.
- Human Questions pages are derived from the existing concept records: every section resolves to a concept and one of its passages; the reading shows the original text, its existing English translation, a takeaway, an explicit "it does not mean" line, a distinction panel, a practice prompt, and a collapsed source/limits ledger. No new sources or concept records are introduced.
- The homepage now leads with a question entry and routes its primary CTA to `/questions`; the atlas remains the deeper layer.
- Concept records include definition, original passages with translation notes, interpretations, comparisons with required limits of analogy, source ledger with rights status, relations, editorial limits, sticky contents and previous/next paging.
- Comparison dossiers render each embedded comparison as a standalone reading: the owner record and comparandum side by side, aligned similarities, differences and a vermilion limits-of-analogy panel, the owner's source ledger, status and review metadata, a related-dossier rail, previous/next paging and a citation block (Chicago, BibTeX, permalink, `.bib` download).

### Delivery and security controls

- `.github/workflows/ci.yml` runs dependency installation, TypeScript, the full test suite, the content audit and a production build for every pull request and non-main branch push.
- `.github/workflows/pages.yml` deploys only from `main`; manual runs on other branches cannot reach the deploy job. The static build runs typecheck and tests before publishing.
- Review writes fail closed: without both `EWC_REVIEW_TOKEN` and `EWC_REVIEWER_ID` on the server, `POST /api/contributions/[id]/review` returns `503` and writes nothing. With them, a bearer token is required and the actor is read from the server environment, never from the request body.
- Decision records preserve actor, action, time, note and resulting status; successful and denied review attempts emit structured log lines. This is not a tamper-evident audit store.
- `npm run audit:content` produces a repeatable inventory of the twelve concepts, fourteen comparisons and three Human Question readings. Structural errors — an unresolved concept or passage id, a comparison without a limit of analogy — are listed separately and exit non-zero; advisory findings such as an unsupported review-level claim are printed but do not fail the run.

### Content (`content/`)

- 12 concept records: 仁, 礼, 君子, 恕, 道, 无为, 自然, 有/无, 缘起, 空, 无我, 慈悲.
- 3 Human Question readings, reusing eight of the twelve concept records: 我为什么总觉得自己不够？ (君子 · 无为 · 空), 别人冒犯我，我该不该反击？ (恕 · 无为 · 慈悲), 怎样才算好好生活？ (仁 · 道 · 自然). All are L1 editorial readings with visible limits; see [HUMAN_QUESTIONS.md](HUMAN_QUESTIONS.md).
- 3 learning paths, each with an opening question, four steps and a closing question.
- 4 seed contributions demonstrating the review workflow.
- 30 benchmark cases, including 7 expected abstentions and 7 false-equivalence traps.
- Corpus version `0.2.0`, updated 2026-12-15 (adds the Human Questions reading layer).

### Guide and schema (`packages/`)

- `@ewc/content-schema` v0.2.0: TypeScript interfaces plus Draft 2020-12 JSON Schema. Comparisons require at least one limit of analogy; `target_concept_id` optionally links a comparandum to its own atlas record. The `HumanQuestion` interface models the reading layer without adding a second source store; `tests/questions.test.ts` enforces concept/passage/source resolution, bilingual parity and L1 status.
- `@ewc/ai-core`: deterministic bilingual text normalisation, lexical retrieval with direct-mention ordering, template composition, citation sealing, abstention reasons (`insufficient_evidence`, `evaluative_ranking`, `unsupported_request`) and a benchmark runner.
- `POST /api/guide`: validated, rate-limited, stateless JSON endpoint returning `GuideAnswer` with retrieval trace and corpus version. No external model or network call.

### Dialogue demo

- `POST /api/contributions` validates and stores a contribution. It is a public demo write with no account, rate limit or durable storage.
- `POST /api/contributions/[id]/review` moves it to accepted, changes requested or declined with a required reason.
- Review writes are refused unless the server is configured with `EWC_REVIEW_TOKEN` and `EWC_REVIEWER_ID`; missing or invalid credentials are rejected before any write. The reviewer identity comes from the server, not the request.
- Decisions preserve actor, timestamp and history in a local JSON file at `.data/contributions.json`.
- The in-product queue shows the closed state when no operator credential is configured. A configured operator enters the token in memory; it is not stored in browser storage.
- **This is not production moderation.** There are no accounts, roles, revocation, abuse protection, durable hosted storage, multilingual moderator pool or appeals process. See [SECURITY_BOUNDARIES.md](SECURITY_BOUNDARIES.md).

## Verification evidence

- `npm test` → 6 test files, **59 tests passing**: content provenance, Human Questions resolution and bilingual parity, guide behaviour, comparison derivation, citation export, review authorization, API validation and fail-closed behaviour.
- `npm run typecheck` → no type errors.
- `npm run build` → production build succeeds with 87/87 routes prerendered — 83 pages across both locales (including all fourteen comparison dossiers and six Human Questions routes: index + three readings × two locales), plus `_not-found`, `robots.txt`, `sitemap.xml` and `icon.svg`. The static export writes 86 HTML files including the 404 fallbacks.
- Static export with `STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_EXPORT=1` (API routes and proxy removed, as in CI) → all reading routes, 86 HTML files, root redirect, `404.html`, Questions pages and base-path assets present.
- Browser QA of `/zh/questions` and all three readings at 1440 px, 1280 px and 390 px: no console errors, no horizontal overflow; the index, featured card and mobile layout render. Dark-mode reader screenshot checked.
- `.github/workflows/ci.yml` and `.github/workflows/pages.yml` are configured; the main-only deployment and PR verification split was introduced on 2026-12-15. The new CI `verify` job passed on push run `49522901546` and pull-request run `49522934346` (typecheck, 50 tests, production build). Historical runs before this date do not prove the new Pages policy; the main-only Pages path is confirmed after merge.
- Manual HTTP checks on 2026-12-15: review write without configuration → `503`; with configuration and missing/wrong bearer → `401`; with a valid bearer and invalid decision → `422`; with a valid bearer and a valid decision carrying a forged body `actor` → `200`, history recorded the server-set operator, and the response was `no-store`; contribution validation → `422`; guide validation → `400`. No unauthenticated review write succeeded.
- Browser QA on the dialogue page at 1440 px and 390 px: no console errors, no horizontal overflow, closed-state notice present, no token field when unconfigured. The configured-state HTML was also checked over HTTP.
- `npm run audit:content` → 12 concepts, 14 comparisons, 52 source references, 1 linked comparison target, 13 without an atlas target, no explicit bilateral source arrays, plus 3 Human Question readings (L1, `under_review`). See [CONTENT_AUDIT.md](CONTENT_AUDIT.md).
- No formal browser visual regression or external accessibility/security audit has been performed. The main pages have been checked manually at desktop, tablet and mobile widths.
- The Human Questions increment is written up in [IMPLEMENTATION_REPORT_QUESTIONS.md](IMPLEMENTATION_REPORT_QUESTIONS.md).
- The Human Questions layer has **not** been tested with ordinary readers yet. The current three readings are editorially written and structurally validated, not validated for comprehension, usefulness or tone.

## Known limits

- All concept and path records are L1 sourced drafts; limitations are listed per record.
- All Human Question readings are L1 editorial readings, not specialist-reviewed scholarship. They are not psychotherapy, medical, legal or safety advice; their care notes say so.
- English renderings are project working translations, not published scholarly translations.
- Editorial limitation strings are stored in English; the Chinese interface uses a presentation-layer working translation.
- The guide is lexical, not semantic: paraphrases outside its bilingual alias and topic vocabulary may abstain. This is intentional but limits recall.
- The contribution store is file-based and single-desk; it must not be exposed publicly as-is.
- Contribution submission is unauthenticated in the local server edition. Review writes are fail-closed without `EWC_REVIEW_TOKEN` + `EWC_REVIEWER_ID`, but the credential is a shared operator token, not an account or role system.
- The GitHub Pages edition has no server: guide answers are composed in the browser, contribution submission and review are disabled, and the JSON API is not available there. The full server flow requires `npm run dev` or a Node host.
- The demo has no accounts, no persistence beyond the running instance, no analytics and no privacy policy for real user data.
- No comparison has a structured bilateral evidence set. The repository's `Comparison` schema stores one source list on the owner record; see [CONTENT_AUDIT.md](CONTENT_AUDIT.md).
- Branch protection requiring the `verify` check is not configured by this repository's code and could not be inspected with the available integration token. The CI workflow exists; enforcement in GitHub settings is a separate administrative action.

## Remaining work

1. Test the three Human Questions readings with 20–30 ordinary readers across Chinese and English; rewrite for comprehension, usefulness and tone before adding a fourth. The test design and stop conditions are in [HUMAN_QUESTIONS.md](HUMAN_QUESTIONS.md).
2. Add explicit bilateral evidence to the comparison model, starting with `comp-kong-wu`, `comp-ren-agape`, `comp-shu-golden-rule` and `comp-cibei-caritas`; do not promote any record until both sides have independent primary texts, translations and scholarship.
3. Specialist review (L3) of Classical Chinese glosses, Buddhist terminology, translation notes and all fourteen comparisons; record named reviewers, scope and dates.
4. Recruit reviewers and run the broader pilot study described in `docs/MVP_SCOPE.md`; measure comprehension gain, citation use and trust.
5. Replace the local file store with authenticated, audited, durable moderation before any public contribution flow. Add accounts, roles, revocation, appeals, privacy and anti-abuse controls.
6. Complete accessibility, privacy, security, copyright and abuse-review checks.
7. Decide hosting for the **server** edition (the Pages edition is static only), plus domain, observability and a content release process before public launch.
8. Expand the corpus only as reviewer capacity allows; do not trade coverage for sourcing quality.

## Operating rule

Do not claim a feature is shipped because it appears in a roadmap or architecture document. Record a feature as shipped only after code exists, tests pass and behaviour has been verified.
