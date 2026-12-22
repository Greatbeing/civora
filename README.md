<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo-dark.svg">
    <img src="brand/logo-primary.svg" alt="东西会客厅 · East-West Commons" width="420">
  </picture>
</p>

<p align="center">
  <strong>A global, AI-enabled commons for cross-civilizational understanding and dialogue.</strong><br>
  <sub>一个让不同文明彼此理解、让世界共同参与建设的开放平台。</sub>
</p>

<p align="center">
  <strong>English</strong> · <a href="#中文版">中文</a>
</p>

<p align="center">
  <a href="https://github.com/Greatbeing/civora/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Greatbeing/civora/ci.yml?branch=main&label=verify&style=flat-square&labelColor=191712&color=4A6757" alt="CI"></a>
  <a href="https://github.com/Greatbeing/civora/actions/workflows/pages.yml"><img src="https://img.shields.io/github/actions/workflow/status/Greatbeing/civora/pages.yml?branch=main&label=pages&style=flat-square&labelColor=191712&color=A3342B" alt="Pages"></a>
  <img src="https://img.shields.io/badge/stage-research%20preview%20%C2%B7%20L1-A3342B?style=flat-square&labelColor=191712" alt="Stage: research preview, L1">
  <a href="LICENSES.md"><img src="https://img.shields.io/badge/licence-Apache--2.0%20%2B%20CC%20BY%204.0-4A6757?style=flat-square&labelColor=191712" alt="Licence"></a>
</p>

---

This repository is the whole project: the bilingual web app, the source-grounded content it renders, and the editorial rules that keep both honest. It runs today as a research preview. Nothing here has been specialist-reviewed or reader-tested, and this page says so wherever it matters.

A short route for a first visit: [why this exists](#why-this-project) → [what a record actually contains](#what-is-actually-inside-a-record) → [what runs today](#what-runs-today).

## Why this project

Language translation alone cannot resolve cultural misunderstanding. Ideas are shaped by history, institutions, religions, philosophical traditions and lived experience. A useful bridge must preserve those contexts while making ideas understandable across audiences.

Most cross-cultural material fails at exactly that point. A quotation arrives without its genre. A key term arrives as one English word that quietly drops half its meaning. A comparison arrives as "East and West both said something similar", which is the moment the difference disappears. And increasingly an AI answer arrives fluent, confident, and with no source that can be checked.

We are building the opposite: knowledge that travels *with* its context, comparisons that state their own limits, AI that answers from a corpus and abstains when it cannot, and dialogue that survives disagreement.

## What is actually inside a record

Every claim on this site resolves to a record, and a record can be audited. Take 仁 *rén*:

> 樊遲問仁。子曰：「愛人。」
>
> Fan Chi asked about *ren*. The Master said: "It is to love people." — *Analects* 12.22

- **The translation is labelled.** It is marked `project_working_translation`, with a note: "love" here renders *ài* (愛), an ethical care that extends through relationships — not romantic love, and not a doctrine of universal equal affection.
- **The interpretation is separated from the text.** Competing readings sit beside the passage with their own sources, instead of being blended into one confident voice.
- **The comparison carries its own limits.** 仁 against Christian *agapē*: both place concern for others near the centre of an excellent life, and the record then states that similarity at the level of "other-regard" does not establish structural equivalence, that *agapē* and *ren* each have contested histories, and that translating *ren* as "love" everywhere erases its link to ritual and self-cultivation.
- **The source ledger records rights status**, and the record says what it cannot yet support.

That is the unit of the project. Twelve of them exist — 仁 · 礼 · 君子 · 恕 · 道 · 无为 · 自然 · 有/无 · 缘起 · 空 · 无我 · 慈悲 — each marked `under_review` at review level L1.

## Mission

Help people understand civilizations beyond stereotypes and language barriers; help knowledge travel with context; and invite developers, researchers, translators, educators and curious readers worldwide to build the commons together.

## Product pillars

1. **Civilization Atlas** — curated, sourced knowledge about traditions, historical contexts, people, texts and concepts.
2. **AI Thought Bridge** — audience-aware explanations and translations grounded in traceable sources, with uncertainty and conceptual differences made visible.
3. **Dialogue Commons** — moderated, multilingual conversations, questions, annotations and collaborative interpretation.
4. **Learning Paths** — structured journeys for readers with different backgrounds, languages and levels of prior knowledge.
5. **Open Developer Platform** — documented data models, APIs, tools and contribution workflows that let the global community extend the platform.

## Principles

- **Fidelity before fluency:** preserve the meaning, context and ambiguity of source materials.
- **Difference before equivalence:** comparisons must not turn resemblance into identity.
- **Plurality, not essentialism:** no civilization is internally uniform; avoid “East thinks X, West thinks Y” generalizations.
- **Dialogue, not propaganda:** support reciprocal inquiry, disagreement and correction.
- **Evidence and provenance:** cite sources, identify interpretive choices, distinguish fact from inference.
- **Human accountability:** AI assists; people remain responsible for scholarship, moderation and consequential editorial decisions.
- **Open by design, safe by practice:** welcome contributions while respecting privacy, copyright, security and community standards.

## Initial MVP

The first release will test one focused experience: **explore a curated concept, understand its source context, compare carefully selected perspectives, ask an AI guide for an audience-aware explanation, and submit a correction or contribution.**

The initial content scope will be deliberately small: selected concepts from the *Analects*, the *Daodejing* and Buddhist thought, alongside carefully sourced comparative materials. Expansion to additional Chinese and non-Chinese traditions will follow research quality and community capacity.

## What runs today

A working bilingual vertical slice of that MVP — not a mockup, not a production service. Numbers match the site's own navigation.

**00 · Questions (人间问题).** Three readings, about six minutes each. Each begins with a real scene rather than a concept, borrows two or three traditions, and leaves one distinction behind. Every section resolves to an existing concept record and one of its passages; no source is invented for the sake of readability.

| Reading | Lenses | The distinction it leaves |
| --- | --- | --- |
| [Why do I never feel like enough?](https://greatbeing.github.io/civora/en/questions/not-enough) | 君子·无为·空 | **改善 / 证明 / 执取** — improve, prove, grasp |
| [When someone hurts me, should I hit back?](https://greatbeing.github.io/civora/en/questions/when-someone-hurts-me) | 恕·无为·慈悲 | **反击 / 设界 / 报复** — retaliate, set a boundary, take revenge |
| [What would it mean to live well?](https://greatbeing.github.io/civora/en/questions/a-good-life) | 仁·道·自然 | **方向 / 模板 / 表演** — direction, template, performance |

If you cannot restate the distinction in your own words afterwards, the reading has failed — [tell us](https://github.com/Greatbeing/civora/issues/new). The format, the six evidence rules and the reader test are in [HUMAN_QUESTIONS.md](docs/HUMAN_QUESTIONS.md).

**01 · Atlas (文明图鉴).** Twelve sourced concept records — definition, original passages, bilingual translation notes, competing interpretations, comparisons with mandatory *limits of analogy*, a source ledger with rights status, editorial limits and previous/next paging.

**02 · Compare (对照).** Fourteen dossiers derived from the records themselves. Owner and comparandum side by side, then similarities, differences and a limits panel; thirteen of them say plainly that the other side has no atlas record yet. Each dossier is citable (Chicago, BibTeX, permalink, `.bib`).

**03 · Bridge (思想桥).** A grounded guide that answers only from the curated corpus: deterministic retrieval and composition, no external generative model, no API keys. Every answer carries sealed citations and a retrieval trace, and abstains when evidence is thin, when the request is an evaluative ranking, or when the question is outside the corpus. Thirty internal benchmark cases include seven expected abstentions and seven false-equivalence traps.

**04 · Paths (学习路径).** Three guided routes, each with an opening judgement question, four reading stops and a closing question; progress stays in the browser.

**05 · Dialogue (对话公地).** A contribution form and a reviewer desk with a submit → review → decision-history state machine. The store is a local JSON file and is deliberately not production moderation. Contribution submission is unauthenticated in the local demo; review writes are **fail-closed** unless the server is configured with a single operator credential.

**06 · Developer surface.** A documented JSON API (`POST /api/guide`), bilingual sitemap and robots, locale proxy, static export, 59 tests and a content audit that fails on structural errors.

Explore it at `/zh` or `/en`. The reader's route is short on purpose — **question → reading → concept → comparison → bridge** — and the atlas stays the deeper layer.

## Static GitHub Pages edition

A **static GitHub Pages edition is live** at [greatbeing.github.io/civora](https://greatbeing.github.io/civora/). Reading, the atlas, the Comparison Room, search, citations and learning paths are fully static. The Thought Bridge runs the same deterministic guide **in the browser** (still no external model); the Dialogue Commons shows seed decisions read-only, because Pages has no server storage. The server edition runs locally with `npm run dev`; review writes there stay closed until an operator sets `EWC_REVIEW_TOKEN` and `EWC_REVIEWER_ID`. See [deployment boundaries](docs/DEPLOYMENT.md) and [security boundaries](docs/SECURITY_BOUNDARIES.md).

The Pages build is produced by `.github/workflows/pages.yml` with `STATIC_EXPORT=1` and deploys **only from `main`**. `.github/workflows/ci.yml` runs typecheck, tests, the content audit and a production build on every pull request and non-main branch push. The static build is the same source and content as the server app; only `src/app/api` and `src/proxy.ts` are removed for the export, and the guide selects its in-browser path at build time.

## Quickstart

Requires Node.js 20.9 or newer. No API keys, no external services, no paid resources.

```bash
npm install
npm run dev            # http://localhost:3000 — /zh or /en, binds 0.0.0.0
npm test               # 59 tests: content, readings, guide, citations, security
npm run build          # production build, 87 prerendered routes
npm run typecheck
npm run audit:content  # 12-concept / 14-comparison / 3-reading inventory, non-zero on structural error
```

Review writes are disabled by default. For a local single-operator demonstration, copy `.env.example` to `.env.local` and set `EWC_REVIEW_TOKEN` and `EWC_REVIEWER_ID`; never commit real values. This is not user authentication.

The workspace:

```
apps/web                  Next.js 16 App Router · bilingual routes · paper/ink design tokens
packages/ai-core          retrieval · composition · citation sealing · abstention · benchmark
packages/content-schema   TypeScript types + Draft 2020-12 JSON Schema
content/                  12 concepts · 14 comparisons · 3 readings · 3 paths · corpus 0.2.0
docs/                     vision · editorial standards · audit · decision log · limits
tests/                    content integrity, bilingual parity, grounding, security
```

Content is data, not markup: records are versioned, checked against a schema, and rendered by routes that cannot invent a source. The stack and grounding decisions are recorded one at a time in [the decision log](docs/DECISION_LOG.md).

## Workstreams

- Product discovery and user research
- Civilization studies and comparative philosophy
- Classical texts, translations and interpretation
- Intercultural communication and learning design
- AI grounding, retrieval, evaluation and safety
- Open-source engineering, documentation and community governance

## How to participate

The repository is open for global collaboration. See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution workflow, [docs/OPEN_SOURCE_GOVERNANCE.md](docs/OPEN_SOURCE_GOVERNANCE.md) for governance, and [LICENSES.md](LICENSES.md) for the software/content licence boundaries. Please do not submit third-party material unless its rights permit the proposed use and redistribution.

The most useful contribution right now is not code: read one of the three readings and tell us the sentence where you stopped following.

## Licences

- Software and schemas: [Apache-2.0](LICENSE).
- Original documentation and educational content: [CC BY 4.0](LICENSE-CONTENT.md).
- Third-party materials and brand assets are excluded unless a separate notice expressly says otherwise. See [the licence map](LICENSES.md).

## Status

**Stage:** working bilingual research preview.

| Running and checked | Not yet |
| --- | --- |
| Public web app, three bilingual readings, twelve curated records, fourteen dossiers, three learning paths, grounded guide with citations and abstention, contribution review workflow, JSON API | Ordinary-reader testing of the readings (the north-star measure), specialist (L3) review, community testing (L4) |
| 59 tests, content audit that fails on structural errors, typecheck, 87-route production build, static export | Accounts, production moderation, a hosted server deployment |
| Fail-closed review authorization, main-only Pages deployment, CI on every pull request, browser QA at 390 / 1280 / 1440 px | Bilateral evidence in the comparison schema, a completed accessibility/security audit |

Every record is marked `under_review` at review level L1. Do not treat the preview as scholarly, legal, medical or religious authority.

Full detail, including open blockers and next actions: [PROJECT_STATUS.md](docs/PROJECT_STATUS.md).

### How we would know this is failing

- Readers finish a reading and cannot say what the distinction was.
- A comparison reads as "they're basically the same", or as a scoreboard.
- The guide produces a confident sentence with no source behind it.
- The Chinese and English versions drift into two different projects.
- Contributors stop arriving, or arrive only to promote a tradition.

We would rather be small and checkable than large and unverifiable. Trust, usefulness and sustained participation are the things that have to earn scale.

## Project documents

- [Product vision and strategy](docs/PRODUCT_VISION.md)
- [Brand and positioning](docs/BRAND.md)
- [MVP scope and acceptance criteria](docs/MVP_SCOPE.md)
- [Human Questions editorial standard](docs/HUMAN_QUESTIONS.md)
- [Content model](docs/CONTENT_MODEL.md)
- [Research and editorial standards](docs/RESEARCH_STANDARDS.md)
- [Content audit — baseline](docs/CONTENT_AUDIT.md)
- [Technical architecture (provisional)](docs/TECHNICAL_ARCHITECTURE.md)
- [Deployment boundaries](docs/DEPLOYMENT.md)
- [Security boundaries](docs/SECURITY_BOUNDARIES.md)
- [Verified project status](docs/PROJECT_STATUS.md)
- [Roadmap](docs/ROADMAP.md)
- [Decision log](docs/DECISION_LOG.md)
- [Implementation report — plan §8](docs/IMPLEMENTATION_REPORT.md)
- [Implementation report — Human Questions](docs/IMPLEMENTATION_REPORT_QUESTIONS.md)
- [Open-source governance](docs/OPEN_SOURCE_GOVERNANCE.md)

---

## 中文版

> **一个让不同文明彼此理解、让世界共同参与建设的开放平台。**  
> A global, AI-enabled commons for cross-cultural understanding and dialogue.

这个仓库就是整个项目：双语网站、它所呈现的有出处的语料，以及让两者都保持诚实的编辑规则。它现在是一个研究预览版——没有任何内容经过专家审校或普通读者测试，下文每一处都会把这一点说明白。

初次访问建议这样读：[为什么做这件事](#为什么做这个项目) → [一条记录里到底有什么](#一条记录里到底有什么) → [现在能用的东西](#现在能用的东西)。英文半页在最上方。

### 为什么做这个项目

只靠翻译解决不了文化误解。想法是被历史、制度、宗教、哲学传统和具体生活塑造的；一座有用的桥必须把这些语境一起带过去，同时让不同背景的人都能读得懂。

而大多数跨文化内容恰恰在这里垮掉：一句引文丢掉了它的体裁；一个关键词被译成一个英文词，意思悄悄少了一半；一组比较被写成「东西方其实都差不多」，而差异就是在这句话里消失的；越来越多的答案来自 AI，流畅、笃定，却没有一处可以核对。

我们要做的是反面：让知识**带着语境**走；让比较自己说明限度；让 AI 只从语料里回答，答不了就不答；让对话容得下分歧。

### 一条记录里到底有什么

这里每一句话都会落到一条记录上，而记录是可以被核查的。以「仁」为例：

> 樊遲問仁。子曰：「愛人。」
>
> 樊迟问仁，孔子说：「爱人。」——《论语》12.22

- **译文是被标注过的。** 它标记为「项目工作译文」，并附说明：这里的「爱」对应的是「愛」——经由人伦关系推展的伦理关切，既不是浪漫之爱，也不是无差别的普世情感。
- **解释与原文分开摆放。** 数种互相竞争的解读各带自己的来源列在原文旁边，而不是被调和成一个笃定的声音。
- **比较自带限度。** 仁与基督教 *agapē* 的对照：两者都把对他人的关切放在好生活的中心；紧接着记录会说明，「同为关心他人」这一层相似并不构成结构上的等价，*agapē* 与「仁」各自都有争议史，而把「仁」在任何语境下都译作 love，会抹掉它与礼、与自我修养的关系。
- **来源账本记录权利状态**，记录也写明它目前还支撑不了什么。

这就是整个项目的单元。这样的记录有十二条——仁、礼、君子、恕、道、无为、自然、有/无、缘起、空、无我、慈悲——全部标为 `under_review`，审校等级 L1。

### 使命

帮助人们越过刻板印象与语言障碍去理解不同文明；让知识带着语境旅行；并邀请全世界的开发者、研究者、译者、教育者和好奇的读者一起建设这个公共空间。

### 五根支柱

1. **文明图鉴** —— 关于传统、历史语境、人物、文本与概念的有出处知识。
2. **AI 思想桥** —— 面向不同读者的解释与翻译，扎根于可追溯的来源，并把不确定与概念差异显现出来。
3. **对话公地** —— 有主持的多语言对话、提问、批注与共同解读。
4. **学习路径** —— 为不同背景、语言和先备知识的读者准备的有结构的阅读旅程。
5. **开放开发者平台** —— 有文档的数据模型、API、工具与贡献流程，让全球社区能够扩展它。

### 七条原则

- **忠实先于流畅：** 保留原文的意义、语境与歧义。
- **差异先于等同：** 比较不能把相似说成相同。
- **多元而非本质主义：** 没有哪个文明内部是齐整的；避免「东方如何、西方如何」的概括。
- **对话而非宣传：** 支持相互追问、分歧与更正。
- **证据与出处：** 引用来源，标明解释选择，区分事实与推断。
- **人的责任：** AI 是助手；学术判断、主持与有后果的编辑决定仍由人负责。
- **开放设计，谨慎实践：** 欢迎贡献，同时尊重隐私、版权、安全与社区规范。

### 初始 MVP

第一个版本只检验一件事：**打开一条有出处的概念记录、读懂它的原文语境、谨慎地对照几种视角、向 AI 向导问一句、并提交一处更正或贡献。**

内容范围刻意做小：先做《论语》《道德经》与佛家思想里的若干概念，以及有独立来源的对照材料。扩展到更多传统，取决于研究质量与社区容量，而不是路线图上的进度。

### 三篇读本

每篇大约六分钟，从一个具体处境开始，借两三个传统的眼睛，最后留下一个区分。每一节都指向一条已有的概念记录和它的一段原文。

| 读本 | 三双眼睛 | 留下的区分 |
| --- | --- | --- |
| [我为什么总觉得自己不够？](https://greatbeing.github.io/civora/zh/questions/not-enough) | 君子·无为·空 | **改善 / 证明 / 执取** |
| [别人冒犯我，我该不该反击？](https://greatbeing.github.io/civora/zh/questions/when-someone-hurts-me) | 恕·无为·慈悲 | **反击 / 设界 / 报复** |
| [怎样才算好好生活？](https://greatbeing.github.io/civora/zh/questions/a-good-life) | 仁·道·自然 | **方向 / 模板 / 表演** |

读完之后，你应该能用自己的话把那个区分说出来，并且知道它从哪里来。如果说不出，是读本失败了——[请告诉我们](https://github.com/Greatbeing/civora/issues/new)。格式、六条证据规则与读者测试的设计在 [HUMAN_QUESTIONS.md](docs/HUMAN_QUESTIONS.md)。

### 现在能用的东西

| 编号 | 模块 | 现在能做到什么 |
| --- | --- | --- |
| 00 | [人间问题](https://greatbeing.github.io/civora/zh/questions) | 三篇中英双语读本，每一节都可回溯到图鉴记录与原文 |
| 01 | [文明图鉴](https://greatbeing.github.io/civora/zh/atlas) | 十二条有出处的概念记录：定义、原文、翻译说明、数种解读、带限度的对照、权利状态 |
| 02 | [对照](https://greatbeing.github.io/civora/zh/compare) | 十四组对照读本，附强制的「类比限度」；其中十三组直说对方尚无图鉴记录 |
| 03 | [思想桥](https://greatbeing.github.io/civora/zh/bridge) | 只从语料作答的向导：封闭引用、检索轨迹，证据不足时选择不作答 |
| 04 | [学习路径](https://greatbeing.github.io/civora/zh/paths) | 三条路线：开场判断题、四个阅读站点、收束问题，进度只在本机 |
| 05 | [对话公地](https://greatbeing.github.io/civora/zh/dialogue) | 投稿与审校台；审校写入默认关闭，不是生产级审核 |
| 06 | 开发者 | 有文档的 JSON API、双语站点地图、静态导出、59 个测试、结构错误会失败的内容审计 |

### 静态版与服务器版

线上静态版在 [greatbeing.github.io/civora](https://greatbeing.github.io/civora/)，由 `.github/workflows/pages.yml` 生成，**只有 `main` 会部署**。部署路径从当前仓库名自动生成，避免仓库改名后资源和路由继续指向旧路径。阅读、图鉴、对照、搜索、引用、学习路径全部静态；思想桥在浏览器里跑同一套确定性逻辑（仍然没有外部模型）；对话公地只读，因为 Pages 没有服务端存储。

服务端版在本机用 `npm run dev` 运行；审校写入在配置操作员凭据前保持关闭。静态构建与服务端是同一份源码，导出时只移除 `src/app/api` 与 `src/proxy.ts`。

### 跑起来

需要 Node.js 20.9 或更新版本，不需要 API key 或任何付费服务。

```bash
npm install
npm run dev            # http://localhost:3000 —— /zh 或 /en
npm test               # 59 个测试：内容、读本、向导、引用、安全
npm run build          # 生产构建，87 条预渲染路由
npm run audit:content  # 12 / 14 / 3 清单，发现结构错误时退出码非零
```

工作站结构、环境变量、静态导出与部署细节见[部署边界](docs/DEPLOYMENT.md)与[安全边界](docs/SECURITY_BOUNDARIES.md)；技术选型与事实依据的处理，逐条记在[决策记录](docs/DECISION_LOG.md)里。

### 状态

**阶段：** 可运行的双语研究预览。

| 已在运行并验证 | 还没有 |
| --- | --- |
| 双语站点、三篇读本、十二条记录、十四组对照、三条路径、带引用的向导、投稿与审校流程、JSON API | 读本的普通读者测试（唯一的北极星指标）、专家（L3）审校、社区（L4）验证 |
| 59 个测试、结构错误会失败的内容审计、类型检查、87 条路由的构建、静态导出 | 账号体系、生产级审核、可托管的服务端版本 |
| 默认关闭的审校写入、仅 main 部署、每个 PR 跑 CI、390 / 1280 / 1440 px 的真实浏览器检查 | 对照数据的双侧证据、完整的无障碍与安全审查 |

所有记录都是 **L1**、`under_review`。这里的内容不构成学术、法律、医疗或宗教权威。

**怎样算这个项目失败：** 读者读完说不出那个区分；对照读起来像「其实差不多」或像记分牌；向导给出笃定却没有出处的句子；中英文两边漂成两个项目；贡献者不再来，或只为了推广某个传统而来。

宁可不做大，也要可核查。

### 一起做

最需要的贡献现在不是代码：读完三篇中的任意一篇，告诉我们你是在哪一句掉队的。贡献流程见 [CONTRIBUTING.md](CONTRIBUTING.md)，治理见[开源治理](docs/OPEN_SOURCE_GOVERNANCE.md)，许可边界见 [LICENSES.md](LICENSES.md)。第三方材料，请先确认其权利允许所提议的使用与再分发。

项目文档（愿景、编辑标准、内容审计、决策记录、路线图等）目前以英文撰写，完整索引在英文半页的 [Project documents](#project-documents) 一节。

### 工作方向

产品发现与用户研究 · 文明研究与比较哲学 · 古典文本、翻译与解释 · 跨文化沟通与学习设计 · AI 溯源、检索、评测与安全 · 开源工程、文档与社区治理

### 许可

软件与 schema 采用 [Apache-2.0](LICENSE)；原创文档与教育内容采用 [CC BY 4.0](LICENSE-CONTENT.md)。第三方材料与品牌资产除另有说明外不在授权范围内，详见[许可地图](LICENSES.md)。
