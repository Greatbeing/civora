# Technical Architecture (Provisional)

## Status
This is a decision framework, not a final technology mandate. As of 2026-12-15 the repository also contains a working research-preview application; see *Implemented pilot* below for the difference between what runs now and the production architecture described later in this document.

## 0. Implemented pilot (2026-12-15)
- **Web:** Next.js 16 App Router, React 19, Tailwind CSS 4 with a CSS-first `@theme` token system, local `@fontsource` fonts (no CDN dependency), dark "ink" and light "paper" themes.
- **Content:** versioned JSON records in `content/`, validated by a JSON Schema plus TypeScript types in `@ewc/content-schema`. The `HumanQuestion` type models the ordinary-reader layer; the concept records remain the source of truth. No database in the pilot.
- **Human Questions:** `/questions` and `/questions/[slug]` are short bilingual editorial readings derived from the concept records. A `HumanQuestion` references existing `concept_id` + `passage_id` values; it has no separate source ledger. The route resolves the passage, displays its existing translation, marks the directly quoted source and exposes the record's full source/rights ledger in a collapsed section. `tests/questions.test.ts` fails if a reference does not resolve or a bilingual array is unaligned. The layer is L1 and does not claim specialist review.
- **Comparison Room:** `/compare` and `/compare/[id]` are a derived view over the comparison fields embedded in concept records. `apps/web/src/lib/comparisons.ts` is the single source of comparison entries; the fourteen dossiers, search index entries, sitemap URLs and static paths are all generated from it, so a comparison cannot drift from the record that owns it. `target_concept_id` links a comparandum to an atlas record when one exists.
- **Guide:** deterministic bilingual normalisation, lexical retrieval, template composition, citation sealing and abstention in `@ewc/ai-core`. No generative model, no embeddings, no external network call.
- **API:** stateless `POST /api/guide` with request validation, corpus metadata and per-IP rate limiting.
- **Contributions:** `POST /api/contributions` and `POST /api/contributions/[id]/review` persist to a local JSON file (`.data/`) to demonstrate the review state machine. Contribution submission is unauthenticated. Review writes fail closed unless `EWC_REVIEW_TOKEN` and `EWC_REVIEWER_ID` are configured on the server; the bearer token is compared in constant time and the recorded actor comes from the server environment, not the request body. This is a single-operator bridge, not production moderation: no accounts, roles, abuse controls, multilingual moderators or durable hosted storage.
- **Static Pages edition:** `STATIC_EXPORT=1` sets `output: "export"`, `basePath: process.env.NEXT_PUBLIC_BASE_PATH` and `trailingSlash: true`. The Pages workflow derives `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` from the current GitHub repository context, so a repository rename is reflected in routes, assets and canonical URLs. The workflow removes `src/app/api` and `src/proxy.ts` and the `force-dynamic` export on the dialogue page in its build workspace; nothing is removed from the repository. `NEXT_PUBLIC_STATIC_EXPORT=1` makes the guide call `answerQuestion` in the browser and marks the contribution desk read-only. `404.html`, a relative root redirect in `public/index.html` and `.nojekyll` complete the artifact. `.github/workflows/pages.yml` deploys only from `main` and checks that the exported routes/assets use the current base path.
- **Verification:** `.github/workflows/ci.yml` runs typecheck, the full test suite, `npm run audit:content` (which exits non-zero on structural content errors) and a production build for pull requests and non-main branches. The suite covers content integrity, Human Questions resolution and bilingual alignment, citation integrity, comparison derivation, citation export, retrieval behaviour, abstention, benchmark cases, contribution validation and fail-closed review authorization (59 tests). `npm run build` prerenders 87/87 routes across both locales (83 pages plus `_not-found` and three metadata routes) and the static export writes 86 HTML files; the export is verified separately with the same removals as CI.
- **Boundaries:** deployment and security assumptions are recorded in `docs/DEPLOYMENT.md` and `docs/SECURITY_BOUNDARIES.md`; the content inventory and bilateral-evidence gap are recorded in `docs/CONTENT_AUDIT.md`.

Sections 2–5 describe the intended production architecture and remain proposals. Do not read them as claims about the pilot.

## 1. Architecture goals
- Reliable source provenance and versioned content.
- Clear boundary between curated knowledge and AI output.
- Chinese/English support from the data model onward.
- Search and retrieval that can explain source selection.
- Human review and correction workflows.
- Accessible, responsive web delivery.
- Exportability and low vendor lock-in.
- Small operational footprint for an early pilot.

## 2. Recommended first architecture
Start with a modular monolith rather than microservices:
- Responsive web application.
- Application/API layer for identity, content, search, AI explanations and contributions.
- Relational database for content, provenance, users, revisions and workflow states.
- Database full-text search first; vector retrieval only when evaluation shows it is needed.
- Provider-neutral AI gateway with retrieval, citation formatting, moderation and abstention.
- Background jobs only for indexing, evaluations or imports that require them.
- Structured logging, error/latency/cost tracking and personal-data minimization.

## 3. Candidate stack
Subject to a short technical spike:
- TypeScript for shared types and application logic.
- Next.js or another mature React framework for the web experience.
- PostgreSQL for relational content and provenance.
- Supabase may be evaluated for managed PostgreSQL, authentication and storage if existing configuration and security are verified.
- Provider adapter for AI models.
- OpenTelemetry-compatible instrumentation where useful.

Do not provision paid services or migrate existing production systems during this documentation phase. Existing cloud resources may be assessed separately; never commit secrets.

## 4. Logical modules
1. Content: texts, passages, translations, concepts and interpretations.
2. Provenance: citations, rights, editions and version history.
3. Comparison: comparison records and explicit non-equivalence notes.
4. Learning: paths, lessons, reading levels and comprehension checks.
5. Assistant: retrieval, prompt/workflow versions, generation and abstention.
6. Community: contributions, reports, moderation and appeals.
7. Identity: accounts, consent, roles and privacy controls.
8. Analytics: privacy-conscious product and learning measurements.

These are logical boundaries, not separate deployable services.

## 5. AI answer pipeline
1. Parse intent, language and audience level.
2. Retrieve only approved or explicitly labeled material.
3. Retain source IDs, versions and passage anchors.
4. Generate an answer that separates source, interpretation, analogy and uncertainty.
5. Validate citations against retrieved records.
6. Apply safety, privacy and abuse checks.
7. Return answer with citations and uncertainty—or abstain.
8. Collect optional feedback and route factual corrections to human review.

The model must not have unrestricted write access to canonical content.

## 6. Security and privacy
- Least-privilege roles and server-side authorization.
- Secrets only in secret managers/environment variables.
- Independently test row-level access rules.
- Data minimization, retention limits and deletion/export procedures.
- Rate limits and abuse protection.
- Audit logs for editorial and administrative changes.
- No training on private user content without explicit informed consent.
- Threat modeling before public user accounts or open contributions.

## 7. Evaluation before launch
Create a bilingual benchmark with source-grounded questions, translation ambiguity, false-equivalence traps, contested interpretations, insufficient-evidence cases, citation integrity tests and adversarial prompts.

Track answer correctness, citation precision, unsupported-claim rate, abstention quality, latency and cost. Human-review sampled outputs before increasing traffic.

## 8. Proposed repository layout
- docs/: product, research, governance and architecture.
- research/: civilization studies and intercultural communication.
- translations/: Chinese-English and English-Chinese work.
- evaluation/: benchmarks and rubrics.
- apps/web/: web app, after stack decision.
- packages/content-schema/: shared content schema, when needed.
- packages/ai-core/: provider-neutral AI logic, when needed.

## 9. Architecture decision gate
Before scaffolding code, complete a short technical spike, verify security of intended cloud resources, test the content schema against at least three real concept entries, and evaluate retrieval against a small benchmark. Then lock framework, hosting and vector-search choices.
