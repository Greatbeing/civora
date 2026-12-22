# Decision Log

This log records important product, research, architecture and governance decisions. Add a dated entry when a decision changes project direction or creates a long-lived constraint.

## D-001 — Use East-West Commons as the working English brand
- Status: Superseded on 2026-12-22; see D-014 for the current repository name.
- Decision: Use 东西会客厅 as the Chinese public-facing brand and East-West Commons as the working English name; retain ai-civilization-dialogue as the repository name.
- Rationale: The Chinese name carries the East/West and shared-conversation meanings; Commons communicates a shared, stewarded resource.
- Revisit when: User research and native-speaker testing are available.

## D-002 — Start with a focused concept-learning journey
- Status: Accepted for MVP planning
- Decision: The initial product journey is discover → orient → read → compare → ask → verify → contribute.
- Rationale: It tests the platform's unique value without prematurely building a general social network or unrestricted chatbot.
- Revisit when: Pilot research demonstrates a materially better first-use journey.

## D-003 — Keep knowledge provenance separate from AI output
- Status: Accepted for MVP planning
- Decision: Canonical source records and reviewed interpretations are stored separately from AI-generated explanations.
- Rationale: Supports traceability, correction, evaluation and human accountability.
- Revisit when: Data model implementation exposes specific limitations.

## D-004 — Approve dual licensing and public repository launch
- Status: Completed — 2026-12-15
- Decision: Apply Apache-2.0 to original software and schemas; apply CC BY 4.0 to original project documentation and educational/editorial content; keep third-party materials and brand assets separately identified. Change repository visibility from Private to Public.
- Rationale: Establish clear reuse terms and enable worldwide developer collaboration while preserving third-party rights and project-brand boundaries.
- Evidence: Licence files and scope map committed; GitHub repository visibility verified as public.

## D-005 — Adopt Next.js 16 + React 19 + Tailwind 4 for the research-preview web app
- Status: Accepted — 2026-12-15
- Decision: Build the pilot as an npm-workspace monorepo. `apps/web` uses the Next.js App Router, React 19 and Tailwind CSS 4 with a CSS-first `@theme` token system. Fonts are installed locally via `@fontsource` packages; no CDN or remote asset is required at runtime. Content stays as versioned JSON behind `@ewc/content-schema`; retrieval and composition live in `@ewc/ai-core`.
- Rationale: One typed language across content, retrieval and interface; static generation for the reading experience; a design-token system that supports a paper/ink identity and both languages without a remote font dependency; no database or paid service needed to run the pilot.
- Trade-offs: No database means content changes ship as repository commits. Tailwind 4 is new enough that some plugin patterns differ from v3. The app targets Node hosting rather than a fully static export because the guide and review endpoints are server routes.
- Revisit when: Contribution volume, accounts or moderation outgrow the file-based demo, or hosting constraints change.

## D-006 — Keep the guide deterministic and extractive for the pilot
- Status: Accepted — 2026-12-15
- Decision: The Thought Bridge does not call an external generative model. It normalises bilingual queries, retrieves curated records lexically, composes answers from reviewed fields, seals citations against the source ledger and abstains on insufficient evidence, evaluative ranking or unsupported requests. It exposes its retrieval trace and corpus version in every response.
- Rationale: The pilot's claim is provenance, not fluency. A deterministic pipeline is reproducible, testable offline, free of model keys and unable to invent a citation or a page number. It also makes the abstention behaviour auditable through 30 benchmark cases.
- Trade-offs: Recall is limited to the alias, topic and passage vocabulary; genuine paraphrase can abstain. Explanations are assembled rather than generated, so prose variety is bounded. This is preferable to unsourced fluency for the pilot.
- Revisit when: An evaluation shows that a constrained model can improve comprehension without weakening citation integrity, and a review workflow exists for its outputs.

## D-007 — Keep the contribution review store local and explicitly non-production
- Status: Accepted — 2026-12-15; authentication-related part superseded by D-011.
- Decision: Demonstrate the submit → review → decision-history state machine with a local JSON file written by the Next.js server routes. Show a persistent in-product notice that the desk is a demo with no authentication, abuse protection or public hosting. Seed contributions are read-only.
- Rationale: The workflow is part of the MVP hypothesis and should be testable now, but exposing an unauthenticated moderation surface would be irresponsible. A local store keeps the demonstration honest and disposable.
- Trade-offs: State is per instance, not durable in a hosted deployment; there is a single desk and no roles. It cannot be used for a real community until replaced.
- Revisit when: A public pilot is approved; replace with authenticated reviewers, audited storage, rate limiting, spam controls and an appeals path before opening contributions.

## D-008 — Keep English canonical and Chinese translations aligned by index
- Status: Accepted — 2026-12-15
- Decision: Research fields remain canonical in English, with optional Chinese working translations stored alongside them (`scope_notes_zh`, `compared_concept_zh`, `comparison_question_zh`, `similarities_zh`, `differences_zh`, `limits_of_analogy_zh`, `claim_zh`, `alternatives_zh`, `author_or_school_zh`, `translation_note_zh`, `limitations_zh`, `rights.notes_zh`, `supports_zh`). Arrays align by index; the interface falls back to English when a Chinese field is absent. No machine translation runs at request time.
- Rationale: A bilingual product cannot show English analytical prose on Chinese pages. Index-aligned fields keep the two languages reviewable in one diff without duplicating record structure. The fallback avoids silent gaps while tests enforce alignment.
- Trade-offs: Every English edit must update its Chinese counterpart; review capacity must cover both languages. Working translations are not published scholarly translations and are labelled as such at the record level.
- Revisit when: The schema moves to a first-class localisation model (e.g. per-locale documents) or external translators join with a formal review workflow.

## D-009 — Render the Comparison Room as a derived view, not a second content store
- Status: Accepted — 2026-12-15
- Decision: Every page under `/compare` is derived at build time from the `comparisons` array already embedded in a concept record. `apps/web/src/lib/comparisons.ts` is the only source of comparison entries; there is no standalone comparison JSON, no duplicated ids and no separate editorial workflow. `target_concept_id` optionally links a comparandum to its own atlas record, and every dossier must still carry at least one limit of analogy.
- Rationale: Comparisons were already first-class fields of the record that owns them. Copying them into a second store would create two places to edit, two review states and a guaranteed drift between the atlas record and the comparison page. Deriving the room guarantees that the comparison a reader sees is exactly the comparison that was reviewed with the record.
- Trade-offs: A comparison cannot exist without an owner record, and a comparandum without `target_concept_id` has no clickable record of its own. Ordering follows corpus order, so reordering dossiers means reordering records. Adding a comparison requires a record edit and a rebuild, not a CMS action.
- Revisit when: Comparisons become co-authored across two records, need their own review history, or a CMS replaces record-level edits. At that point promote them to first-class entities with explicit owner and comparandum references.

## D-010 — Publish a static GitHub Pages edition alongside the server app
- Status: Accepted and deployed — 2026-12-15; original base path superseded by D-014.
- Decision: Deploy a static export to GitHub Pages with `STATIC_EXPORT=1`. The build removes server-only route handlers and the locale proxy from the CI workspace, sets the `/ai-civilization-dialogue` base path, prerenders all reading routes and ships a branded `404.html`. The Thought Bridge detects the static build and runs the deterministic composition in the browser; the Dialogue Commons shows seed decisions read-only and states why.
- Rationale: Pages is the only hosting available to the repository without a separate account or server credential. A static edition makes the reading experience, comparisons, search, citations and learning paths publicly accessible while keeping the source of truth single. Running the guide in the browser preserves the no-model, no-invented-citation guarantee without a server.
- Trade-offs: The Pages edition cannot accept contributions or run the JSON API. It duplicates no content, but it does alter two behaviours at build time (`api`/`proxy` removal, `force-dynamic` removal) through a CI script, so the static build must be tested whenever server routes change. Base-path routing means the site is served under a repository subpath rather than a domain root.
- Revisit when: A Node host with a domain is available for the full app, or GitHub Pages can be replaced by a deployment that supports route handlers and durable moderation storage.

## D-011 — Make review writes fail-closed behind a server operator credential
- Status: Accepted — 2026-12-15
- Decision: `POST /api/contributions/[id]/review` returns `503 review_unavailable` unless both `EWC_REVIEW_TOKEN` and `EWC_REVIEWER_ID` are configured on the server. When configured, it requires a constant-time-compared bearer token and records the actor from `EWC_REVIEWER_ID`; any `actor` in the request body is ignored. The dialogue UI reports the closed state, and an operator enters the token in memory for the session. This supersedes the authentication-related part of D-007.
- Rationale: The previous review route trusted a client-supplied actor and accepted any request, which made an unauthenticated moderation surface reachable. Fail-closed configuration means the safe state is the default, including on the static Pages edition. Binding the actor to server configuration removes a trivial impersonation path while keeping the demo single-operator and disposable.
- Trade-offs: A shared operator token is not an account, role model, revocation system or identity provider. It protects a local demonstration, not a public service. There is no tamper-evident audit store, reviewer separation, appeal path or multi-reviewer workflow. The token must be supplied securely at runtime and never committed.
- Revisit when: A public contribution flow is approved. Replace this bridge with authenticated reviewer accounts, roles, revocation, durable audited storage, rate limiting, spam controls and an appeals process. Do not describe the bridge as production authentication.

## D-012 — Deploy only from `main` and verify every pull request separately
- Status: Accepted — 2026-12-15
- Decision: `.github/workflows/pages.yml` deploys on `push` to `main` and manual dispatch only, with a deploy-job guard on `refs/heads/main`; it runs typecheck and tests before building the static artifact. `.github/workflows/ci.yml` runs install, typecheck, tests and a production build on pull requests and non-main branch pushes, with `contents: read`. Pull requests do not publish.
- Rationale: A branch push previously started a Pages deployment and was stopped only by the environment's branch policy, after the artifact had been uploaded. That is an accidental safeguard, not a deployment policy. Separating verification from publication makes the public site's source branch explicit and ensures a broken branch cannot replace the live edition.
- Trade-offs: A merged change is not live until the `main` workflow completes. The static build still mutates only its ephemeral workspace, so server routes must remain testable. Branch protection requiring the `verify` check is a repository setting outside this workflow and must be enabled by an administrator; the code cannot enforce it.
- Revisit when: A staging environment or a multi-environment release process is introduced, or the server edition gets a host with its own deployment policy.

## D-013 — Make Human Questions the ordinary-reader front door
- Status: Accepted — 2026-12-15
- Decision: Add a short, bilingual **Human Questions** layer at `/questions` and make it the primary entry from the homepage. Each reading begins with a concrete situation, uses two or three existing concept records, keeps one distinction, and folds the source ledger and limits behind an expandable panel. Launch with three readings (not enough; retaliation; living well), reusing eight of the twelve concept records. Do not add concept records or new sources for this layer, do not generate published prose with AI, and do not promote any reading above L1.
- Rationale: The previous front door began with civilizational concepts and provenance, which served researchers and educators better than ordinary readers. The project's stated goal is to serve ordinary people. A question-first structure lowers the cost of entry without lowering the evidentiary standard: the reading is plain, but every quotation still resolves to an existing source and every section carries an explicit limit. The layer also turns existing content into a reason to visit, instead of justifying more content production.
- Trade-offs: Editorial labour moves from record collection to plain-language rewriting, which is slower to scale. Short readings risk false simplification; the required "it does not mean" line, one-distinction constraint and source panel are counterweights, not guarantees. The layer is untested with ordinary readers, remains L1, and is not therapy, legal or safety advice. It may still read as more literary than a mass audience wants; the reader test must decide.
- Revisit when: 20–30 ordinary readers have tested the three readings. Keep and expand only if readers can retell a distinction and find it useful without feeling preached at. If not, rewrite the format before adding a fourth reading, and do not use page count or traffic as a substitute for comprehension.

## D-014 — Derive GitHub Pages paths from the current repository
- Status: Accepted — 2026-12-22
- Decision: Build Pages with `NEXT_PUBLIC_BASE_PATH` and `NEXT_PUBLIC_SITE_URL` derived from the current repository name and owner in the GitHub Actions context. Require the base-path setting for static exports, keep the root locale redirect relative, and update current public links to `Greatbeing/civora`. This supersedes D-001's repository-name assumption and the initial path recorded in D-010.
- Rationale: Renaming the project repository changed its Pages path, but the previous workflow and Next.js config continued emitting `/ai-civilization-dialogue` URLs. The new root redirected into the retired path, and all app navigation and assets pointed there, producing Pages 404s.
- Verification: The Pages workflow checks the generated root redirect, localized routes, asset prefix, canonical URL and absence of the retired path before upload.
- Revisit when: Pages moves to a custom domain or a user/organization site root, where the base-path convention differs.
