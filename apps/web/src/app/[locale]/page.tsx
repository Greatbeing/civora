import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  Compass,
  GitBranch,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { ConceptCard } from "@/components/concept-card";
import { EntryStage } from "@/components/entry-stage";
import { HumanQuestionCard } from "@/components/human-question-card";
import { JourneyStepper } from "@/components/journey-stepper";
import { Overture } from "@/components/overture";
import { Reveal } from "@/components/reveal";
import { Eyebrow, SectionHeading, TraditionChip } from "@/components/ui";
import { answerQuestion } from "@ewc/ai-core";
import {
  benchmark,
  concepts,
  humanQuestions,
  learningPaths,
} from "@ewc/content";
import { assetPath } from "@/lib/site";
import type { Locale } from "@/lib/site";
import {
  BRAND,
  REVIEW_LEVELS,
  TRADITIONS,
  UI,
  isLocale,
  localePath,
} from "@/lib/site";
import { runBenchmark } from "@ewc/ai-core";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: { "zh-Hans": "/zh", en: "/en" },
    },
    openGraph: {
      title: isZh
        ? "东西会客厅 · 让思想跨越边界，而不失去它的来处"
        : "East-West Commons · Ideas can travel. Context must travel with them.",
      description: isZh ? BRAND.missionZh : BRAND.missionEn,
      images: [{ url: "/art/hero-ink.jpg", width: 1536, height: 864, alt: "" }],
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const ui = UI[locale];

  const sourceCount = concepts.reduce(
    (total, concept) => total + concept.source_references.length,
    0,
  );
  const passageCount = concepts.reduce(
    (total, concept) => total + (concept.passages?.length ?? 0),
    0,
  );
  const report = runBenchmark(benchmark, concepts);
  const previewConcept =
    concepts.find((concept) => concept.id === "concept-ren") ?? concepts[0]!;
  const atlasPreview = ["concept-ren", "concept-dao", "concept-kong"]
    .map((id) => concepts.find((concept) => concept.id === id))
    .filter((concept): concept is NonNullable<typeof concept> => Boolean(concept));

  const previewQuestion = isZh
    ? "仁和礼是什么关系？"
    : "How are ren and li related?";
  const previewAnswer = answerQuestion(previewQuestion, concepts, {
    locale,
    level: "intro",
  });
  const sourceSections = previewAnswer.sections.filter(
    (section) => section.kind === "source",
  );
  const readingSections = previewAnswer.sections.filter(
    (section) => section.kind === "reading",
  );
  const renSource = sourceSections[0];
  const liSource = sourceSections[1] ?? sourceSections[0];
  const liReading = readingSections[1] ?? readingSections[0];
  const previewRenQuote = renSource?.blocks.find(
    (block) => block.type === "quote",
  );
  const previewQuote = liSource?.blocks.find((block) => block.type === "quote");
  const previewRelation = liReading?.blocks.find(
    (block) => block.type === "para",
  );
  const previewCitationKeys = new Set(
    [
      ...(previewRenQuote?.citations ?? []),
      ...(previewQuote?.citations ?? []),
      ...(previewRelation?.citations ?? []),
    ].filter((key): key is string => Boolean(key)),
  );
  const previewCitations = previewAnswer.citations.filter((citation) =>
    previewCitationKeys.has(citation.key),
  );

  const strings = {
    preview: isZh ? "研究预览 · 2026" : "Research preview · 2026",
    h1a: isZh ? "让思想跨越边界，" : "Ideas can travel.",
    h1b: isZh ? "而不失去它的来处。" : "Context must travel with them.",
    sub: isZh
      ? "从一个真问题开始，借不同传统的眼光，把眼前的生活看得更清楚。"
      : "Start with a real question. Borrow the eyes of different traditions to see your own life more clearly.",
    ctaAtlas: isZh ? "从一个问题开始" : "Start with a question",
    ctaBridge: isZh ? "与思想向导对话" : "Ask the Thought Bridge",
    stats: [
      [String(concepts.length), isZh ? "已收录的概念" : "indexed concepts"],
      [String(sourceCount), isZh ? "来源台账条目" : "source entries"],
      [
        `${report.passed}/${report.total}`,
        isZh ? "内部接地检查" : "grounding checks",
      ],
      [String(learningPaths.length), isZh ? "条学习路径" : "learning paths"],
    ] as Array<[string, string]>,
    corpusLabel: isZh ? "试点语料库" : "The pilot corpus",
    problemTitle: isZh
      ? "当思想被翻译得太快，它就失去了来处。"
      : "When ideas are translated too quickly, they lose their provenance.",
    problemLead: isZh
      ? "语言翻译可以传递字面意思，却无法自动传递语境。一个概念的历史、论争与制度背景，常常在流通中被压成一句可转发的口号。"
      : "Language translation can carry literal meaning; it cannot automatically carry context. A concept's history, arguments and institutions are often compressed into a shareable slogan.",
    fragments: [
      {
        quote: isZh ? "「己所不欲，勿施于人」" : "'Do not impose on others what you do not want.'",
        issue: isZh
          ? "被当作一句普遍的励志格言，而「恕」与礼、角色和推己及人的实践被抹去。"
          : "Read as a universal inspirational maxim, erasing shu's ties to ritual, roles and the practice of extending oneself.",
        source: isZh ? "《论语》15.24 · concept-shu" : "Analects 15.24 · concept-shu",
      },
      {
        quote: isZh ? "「道法自然」" : "'Dao models itself on ziran.'",
        issue: isZh
          ? "被译成「道遵循大自然」，一个关于自发性与不强行行动的概念被误置为生态口号。"
          : "Translated as 'dao follows nature', turning a concept of spontaneity and noncoercion into an ecological slogan.",
        source: isZh ? "《老子》25 · concept-ziran" : "Daodejing 25 · concept-ziran",
      },
      {
        quote: isZh ? "「色即是空」" : "'Form is emptiness.'",
        issue: isZh
          ? "被读成「什么都没有」，于是空性、缘起与伦理责任一起被取消。"
          : "Read as 'nothing exists', cancelling emptiness, dependent origination and ethical responsibility together.",
        source: isZh ? "《心经》 · concept-kong" : "Heart Sutra · concept-kong",
      },
    ],
    pillarsTitle: isZh ? "五层，而不是一个聊天框。" : "Five layers, not a chat box.",
    pillarsLead: isZh
      ? "可信的跨文明理解不是一次生成，而是知识、解释、AI、对话与共建五层相互支撑的结果。"
      : "Trustworthy cross-cultural understanding is not a single generation. It is five mutually supporting layers.",
    atlasTitle: isZh ? "从一个字开始。" : "Begin with a single character.",
    atlasLead: isZh
      ? "每一条记录都带有原文、来源、权利状态、解释分歧与审校层级。它们不是定义，而是可供检查的论证起点。"
      : "Each record carries primary passages, sources, rights status, interpretive disputes and a review level. These are checkable starting points, not definitions to memorise.",
    truthTitle: isZh
      ? "信任不是一句声明，而是一种结构。"
      : "Trust is a structure, not a claim.",
    truthLead: isZh
      ? "我们不要求你相信一个模型。我们要求你能够沿着每一条引文，自己走回来源。"
      : "We do not ask you to trust a model. We ask that you can follow every citation back to its source yourself.",
    ctaTitle: isZh ? "如果我们只翻译词语，世界会更吵。" : "If we only translate words, the world gets louder.",
    ctaBody: isZh
      ? "会客厅需要研究者、译者、教师、开发者与好奇的读者。你不需要代表一个文明，只需要愿意把一件事说清楚。"
      : "The commons needs researchers, translators, educators, developers and curious readers. You do not need to represent a civilisation — only to make one thing clearer.",
  };

  return (
    <>
      <Overture locale={locale} />

      {/* ----------------------------------------------------------- entry */}
      <EntryStage
        locale={locale}
        stats={strings.stats}
        corpora={[
          "儒家 · Analects",
          "道家 · Daodejing",
          "佛教 · Nikāya",
        ]}
        corpusMeta={`${passageCount} ${
          isZh ? "段原文" : "passages"
        } · 2 ${isZh ? "种语言" : "languages"}`}
        inkSrc={assetPath("/art/hero-ink.jpg")}
        primaryHref={localePath(locale, "/questions")}
        preview={{
          glyph: previewConcept.labels.original_script ?? previewConcept.labels.zh,
          zh: previewConcept.labels.zh,
          en: previewConcept.labels.en,
          transliteration: previewConcept.labels.transliteration ?? "",
          sources: previewConcept.source_references.length,
          level: `L${previewConcept.editorial.review_level}`,
        }}
        copy={{
          eyebrow: strings.preview,
          h1a: strings.h1a,
          h1b: strings.h1b,
          sub: strings.sub,
          atlas: strings.ctaAtlas,
          bridge: strings.ctaBridge,
          scroll: isZh ? "向下 · 进入会客厅" : "Scroll · enter the commons",
          figure: "FIG. 01",
          caption: isZh
            ? "一条线，回到源头。"
            : "One line, returning to the source.",
          corpusLabel: strings.corpusLabel,
        }}
      />

      {/* -------------------------------------------------------- questions */}
      <section className="border-b border-line">
        <div className="wrap py-12 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Eyebrow>00 — {isZh ? "人间问题" : "Human questions"}</Eyebrow>
              <h2 className="display mt-4 text-[clamp(2.1rem,4.2vw,3.5rem)] text-balance">
                {isZh ? "先从一个真问题开始。" : "Start with a real question."}
              </h2>
              <p className="mt-4 max-w-xl text-[14.5px] leading-[1.9] text-ink-2 text-pretty">
                {isZh
                  ? "不需要先读懂一个传统。每篇五到六分钟，从一个具体处境出发，借两三个传统的眼光，留下一个可以带走的区分。"
                  : "You do not need to finish reading a tradition first. In five or six minutes, each reading starts from a concrete situation, borrows two or three lenses, and leaves one distinction worth carrying."}
              </p>
            </div>
            <Link
              href={localePath(locale, "/questions")}
              className="link-quiet shrink-0 text-[12.5px]"
            >
              {isZh ? "查看全部问题" : "All questions"}
              <ArrowRight size={13} strokeWidth={1.5} />
            </Link>
          </div>

          {humanQuestions[0] ? (
            <div className="mt-8 grid gap-4 lg:grid-cols-[1.45fr_0.55fr]">
              <HumanQuestionCard
                question={humanQuestions[0]}
                locale={locale}
                featured
              />
              <div className="border-t border-line">
                {humanQuestions.slice(1, 3).map((question) => (
                  <Link
                    key={question.id}
                    href={localePath(locale, `/questions/${question.slug}`)}
                    className="group flex items-start justify-between gap-4 border-b border-line py-5 transition"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-vermilion">
                        Q{String(question.number).padStart(2, "0")} ·{" "}
                        {question.reading_minutes} {isZh ? "分钟" : "min"}
                      </p>
                      <p className="mt-2 font-serif text-[1.25rem] leading-[1.35] text-ink transition group-hover:text-vermilion">
                        {isZh ? question.question_zh : question.question_en}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={14}
                      className="mt-1 shrink-0 text-ink-3 transition group-hover:text-vermilion"
                      strokeWidth={1.5}
                    />
                  </Link>
                ))}
                <p className="pt-4 text-[12px] leading-[1.8] text-ink-3">
                  {isZh
                    ? "先读一篇就好。理解通常不是从「全部」开始的。"
                    : "One reading is enough to begin. Understanding rarely starts with 'everything'."}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* --------------------------------------------------------- problem */}
      <section id="after-entry" className="scroll-mt-[72px] border-b border-line">
        <div className="wrap py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Eyebrow>01 — {isZh ? "问题" : "The problem"}</Eyebrow>
              <h2 className="display mt-5 text-[clamp(2rem,3.6vw,3.2rem)]">
                {strings.problemTitle}
              </h2>
              <p className="mt-6 max-w-md text-[14.5px] leading-[1.9] text-ink-2 text-pretty">
                {strings.problemLead}
              </p>
              <div className="mt-8 inline-flex items-center gap-3 border border-line bg-surface px-4 py-3">
                <ShieldCheck size={16} className="text-celadon" strokeWidth={1.5} />
                <p className="text-[12px] leading-snug text-ink-2">
                  {isZh
                    ? "答案的形状可以很流畅；证据的形状必须很具体。"
                    : "Answers can be fluent. Evidence has to be specific."}
                </p>
              </div>
            </div>

            <div className="divide-y divide-line border-t border-line">
              {strings.fragments.map((fragment, index) => (
                <Reveal key={fragment.source} delay={index * 60}>
                  <div className="grid gap-4 py-7 sm:grid-cols-[40px_1fr] sm:gap-6">
                    <span className="font-mono text-[11px] tracking-[0.1em] text-vermilion">
                      0{index + 1}
                    </span>
                    <div>
                      <p className="quote-cn text-[1.5rem] text-ink">
                        {fragment.quote}
                      </p>
                      <p className="mt-3 max-w-xl text-[13.5px] leading-[1.85] text-ink-2">
                        {fragment.issue}
                      </p>
                      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                        {fragment.source}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- journey */}
      <section className="border-b border-line bg-paper-deep/60">
        <div className="wrap py-16 md:py-24">
          <SectionHeading
            index={`02 — ${isZh ? "旅程" : "The journey"}`}
            title={isZh ? "探索 → 定位 → 阅读 → 比较 → 提问 → 核实 → 共建" : "Explore → orient → read → compare → ask → verify → contribute"}
            description={
              isZh
                ? "一次完整的理解事件，而不是一次页面浏览。以下七个站点在本预览中都可以走通。"
                : "A complete understanding event, not a page view. All seven stops are walkable in this preview."
            }
          />
          <div className="mt-10">
            <JourneyStepper locale={locale} />
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- pillars */}
      <section className="border-b border-line">
        <div className="wrap py-16 md:py-24">
          <SectionHeading
            index={`03 — ${isZh ? "支柱" : "Pillars"}`}
            title={strings.pillarsTitle}
            description={strings.pillarsLead}
          />

          <div className="mt-10 grid gap-3 md:grid-cols-6">
            <Link
              href={localePath(locale, "/atlas")}
              className="group relative flex min-h-[290px] flex-col justify-between overflow-hidden border border-ink bg-ink p-6 text-paper transition hover:border-vermilion md:col-span-4 md:p-8"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-paper/80">
                  01 · {isZh ? "文明图鉴" : "Civilization Atlas"}
                </span>
                <Compass size={18} className="text-paper/80" strokeWidth={1.3} />
              </div>
              <div className="relative z-10 mt-14">
                <h3 className="font-serif text-[2.4rem] leading-none">
                  {isZh ? "文明图鉴" : "Civilization Atlas"}
                </h3>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-paper/80">
                  {concepts.length} records · {sourceCount} source entries
                </p>
                <p className="mt-5 max-w-md text-[13.5px] leading-[1.8] text-paper/85">
                  {isZh
                    ? "可追溯的概念、文本、人物与论争。每个条目都带着它的来处、权利状态与未完成之处。"
                    : "Traceable concepts, texts, people and disputes — each carrying its provenance, rights status and unfinished edges."}
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between border-t border-paper/15 pt-4">
                <div aria-hidden="true" className="flex gap-2 font-serif text-3xl text-paper/20">
                  {["仁", "道", "空"].map((glyph) => (
                    <span key={glyph}>{glyph}</span>
                  ))}
                </div>
                <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-paper/80 transition group-hover:text-paper">
                  {ui.viewAll}
                  <ArrowUpRight size={12} strokeWidth={1.5} />
                </span>
              </div>
            </Link>

            <Link
              href={localePath(locale, "/bridge")}
              className="group relative flex min-h-[290px] flex-col justify-between overflow-hidden border border-[#a3342b] bg-[#a3342b] p-6 text-[#f8f2e6] transition hover:bg-[#8f2b23] md:col-span-2"
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f8f2e6]/85">
                  02 · {isZh ? "思想桥" : "Thought Bridge"}
                </span>
                <Sparkles size={17} className="text-[#f8f2e6]/85" strokeWidth={1.3} />
              </div>
              <div className="relative z-10 mt-12">
                <h3 className="font-serif text-[2rem] leading-none">
                  {isZh ? "思想桥" : "Thought Bridge"}
                </h3>
                <p className="mt-4 text-[12.5px] leading-[1.8] text-[#f8f2e6]">
                  {isZh
                    ? "只依据已收录记录作答。给出引文、检索轨迹与不确定性；证据不足就拒答。"
                    : "Answers only from curated records, with citations, retrieval traces and uncertainty. It abstains when evidence is missing."}
                </p>
              </div>
              <div className="mt-6 border-t border-white/20 pt-4">
                <p className="font-serif text-[2.4rem] leading-none">
                  {report.passed}
                  <span className="text-base text-[#f8f2e6]/85">/{report.total}</span>
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[#f8f2e6]/85">
                  {isZh ? "内部接地检查通过" : "internal grounding checks passed"}
                </p>
              </div>
            </Link>

            {[
              {
                num: "03",
                href: "/dialogue",
                icon: MessageSquare,
                zh: "对话公地",
                en: "Dialogue Commons",
                zhBody: "提问、纠错、译注与另一种解读进入人工审校。没有自动发布，只有可追溯的决定。",
                enBody: "Questions, corrections, translation notes and alternative readings enter human review. No automatic publication — only traceable decisions.",
                meta: `${isZh ? "4 条示例决定记录" : "4 seed decision records"}`,
              },
              {
                num: "04",
                href: "/paths",
                icon: BookOpen,
                zh: "学习路径",
                en: "Learning Paths",
                zhBody: "从阅读前的判断，到阅读后的理解变化。三条路径，三条进入传统的线索。",
                enBody: "From a judgement before reading to a measured shift afterward. Three routes into three traditions.",
                meta: `${learningPaths.length} ${isZh ? "条路径 · 理解增益本地记录" : "paths · local comprehension record"}`,
              },
              {
                num: "05",
                href: "/developers",
                icon: Braces,
                zh: "开放平台",
                en: "Open Platform",
                zhBody: "内容模型、JSON API、离线评测与贡献流程。让社区可以检查、复用与扩展。",
                enBody: "Content model, JSON API, offline evaluation and contribution workflow — inspectable, reusable, extendable.",
                meta: "Apache-2.0 · CC BY 4.0",
              },
            ].map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.num}
                  href={localePath(locale, pillar.href)}
                  className="card group flex min-h-[240px] flex-col justify-between p-5 md:col-span-2 md:p-6"
                >
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
                      {pillar.num} · {isZh ? pillar.zh : pillar.en}
                    </span>
                    <Icon size={17} className="text-ink-3 transition group-hover:text-vermilion" strokeWidth={1.4} />
                  </div>
                  <div className="mt-10">
                    <h3 className="font-serif text-[1.65rem] leading-none">
                      {isZh ? pillar.zh : pillar.en}
                    </h3>
                    <p className="mt-3 text-[12.5px] leading-[1.8] text-ink-2">
                      {isZh ? pillar.zhBody : pillar.enBody}
                    </p>
                  </div>
                  <div className="mt-6 border-t border-line pt-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                      {pillar.meta}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- atlas */}
      <section className="border-b border-line bg-paper-deep/50">
        <div className="wrap py-16 md:py-24">
          <SectionHeading
            index={`04 — ${isZh ? "图鉴" : "Atlas"}`}
            title={strings.atlasTitle}
            description={strings.atlasLead}
          />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {atlasPreview.map((concept, index) => (
              <Reveal key={concept.id} delay={index * 80}>
                <ConceptCard concept={concept} locale={locale} index={concepts.indexOf(concept)} />
              </Reveal>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <div className="flex flex-wrap items-center gap-3">
              {Object.entries(TRADITIONS).map(([key, value]) => (
                <TraditionChip key={key} tradition={key} locale={locale} showGlyph />
              ))}
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                {isZh
                  ? "全部为 Level 1 有来源草稿"
                  : "All records are Level 1 sourced drafts"}
              </span>
            </div>
            <Link href={localePath(locale, "/atlas")} className="link-quiet text-[12.5px]">
              {isZh ? `查看全部 ${concepts.length} 条记录` : `View all ${concepts.length} records`}
              <ArrowRight size={13} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- bridge */}
      <section className="border-b border-line">
        <div className="wrap py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div>
              <SectionHeading
                index={`05 — ${isZh ? "思想桥" : "Bridge"}`}
                title={isZh ? "它不会假装什么都知道。" : "It does not pretend to know everything."}
                description={
                  isZh
                    ? "一个真实的问题，一条真实的回答：来自本地检索与模板组织，不调用外部生成模型。"
                    : "A real question, a real answer: assembled by local retrieval and templates, with no external generative model."
                }
              />

              <div className="mt-8 border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line px-5 py-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
                    {ui.guide} · v0.3
                  </p>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-celadon">
                    <span className="h-1 w-1 rounded-full bg-celadon" />
                    {ui.modelNone}
                  </span>
                </div>
                <div className="px-5 py-5 md:px-7 md:py-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                  {ui.asked}
                  </p>
                  <p className="mt-2 font-serif text-xl">
                    {previewQuestion}
                  </p>

                  <div className="mt-6 border-t border-line pt-5">
                    <span className="inline-flex items-center gap-1.5 border border-celadon/30 bg-celadon/[0.06] px-2 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-celadon">
                      <span className="h-1 w-1 rounded-full bg-celadon" />
                      {ui.grounded}
                    </span>
                    <p className="mt-4 max-w-xl text-[14px] leading-[1.9] text-ink-2">
                      {previewAnswer.summary}
                    </p>
                    {previewQuote && previewQuote.type === "quote" ? (
                      <p className="mt-4 max-w-xl font-serif text-[15px] leading-[1.75] text-ink">
                        {previewQuote.text}
                      </p>
                    ) : null}
                    {previewRelation && previewRelation.type === "para" ? (
                      <p className="mt-4 max-w-xl text-[13px] leading-[1.9] text-ink-2">
                        {previewRelation.text}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                      {ui.citations}
                    </span>
                    {previewCitations.map((citation) => (
                      <span
                        key={citation.key}
                        title={citation.title}
                        className="inline-flex items-center gap-1 border border-line bg-paper px-2 py-1 font-mono text-[11px] text-ink-2"
                      >
                        <span className="text-vermilion">{citation.key}</span>
                        {citation.concept_label}
                        {citation.locator ? ` · ${citation.locator}` : ""}
                      </span>
                    ))}
                    <Link
                      href={localePath(locale, "/bridge")}
                      className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 transition hover:text-vermilion"
                    >
                      {ui.ask}
                      <ArrowUpRight size={11} strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <aside className="flex flex-col justify-between gap-8 border border-line bg-ink p-6 text-paper md:p-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-paper/80">
                  {isZh ? "它如何工作" : "How it works"}
                </p>
                <ol className="mt-5 space-y-5">
                  {[
                    [
                      isZh ? "检索" : "Retrieve",
                      isZh
                        ? "在 12 条已收录记录中做本地词法检索，并扩展中英术语。"
                        : "Local lexical retrieval across 12 curated records with bilingual term expansion.",
                    ],
                    [
                      isZh ? "组装" : "Compose",
                      isZh
                        ? "只使用释义、原文、解释与比较字段，按层级组织回答。"
                        : "Only definitions, passages, interpretations and comparisons are composed, by level.",
                    ],
                    [
                      isZh ? "引证" : "Cite",
                      isZh
                        ? "每段引文绑定来源 ID，渲染前校验其存在性。"
                        : "Every quotation binds to a source ID, validated before rendering.",
                    ],
                    [
                      isZh ? "拒答" : "Abstain",
                      isZh
                        ? "无直接概念命中、涉及文明排序或超出语料时，明确说证据不足。"
                        : "No direct concept match, civilizational ranking, or out-of-corpus questions trigger explicit abstention.",
                    ],
                  ].map(([title, body]) => (
                    <li key={title} className="grid grid-cols-[18px_1fr] gap-3">
                      <span className="mt-[0.45em] h-1 w-1 rounded-full bg-vermilion" />
                      <div>
                        <p className="font-serif text-[15px] text-paper">{title}</p>
                        <p className="mt-1 text-[12px] leading-[1.7] text-paper/80">
                          {body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-paper/15 pt-5">
                <p className="text-[12px] leading-[1.8] text-paper/80">
                  {isZh
                    ? "这不是一个通用聊天机器人，也不连接开放互联网。它的克制是产品的一部分。"
                    : "This is not a general chatbot and does not connect to the open internet. Its restraint is part of the product."}
                </p>
                <Link
                  href={localePath(locale, "/bridge")}
                  className="mt-4 inline-flex items-center gap-2 border border-paper/25 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-paper transition hover:border-[#f4efe3]/60"
                >
                  {ui.ask}
                  <ArrowRight size={12} strokeWidth={1.5} />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- transparency */}
      <section className="border-b border-line bg-paper-deep/50">
        <div className="wrap py-16 md:py-24">
          <SectionHeading
            index={`06 — ${isZh ? "透明性" : "Transparency"}`}
            title={strings.truthTitle}
            description={strings.truthLead}
          />

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <div className="border border-line bg-surface p-6">
              <p className="eyebrow">{isZh ? "编校阶梯" : "The review ladder"}</p>
              <div className="mt-5 space-y-3">
                {[0, 1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className={`flex items-center justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0 ${
                      level === 1 ? "text-ink" : "text-ink-3"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11px]">L{level}</span>
                      <span className="text-[12.5px]">
                        {REVIEW_LEVELS[level]?.[locale] ?? `L${level}`}
                      </span>
                    </div>
                    <span className="flex items-end gap-[2px]" aria-hidden="true">
                      {[0, 1, 2, 3, 4].map((bar) => (
                        <span
                          key={bar}
                          className={`w-[3px] ${
                            bar <= level
                              ? level === 1
                                ? "bg-vermilion"
                                : "bg-celadon"
                              : "bg-line"
                          }`}
                          style={{ height: 4 + bar * 2.4 }}
                        />
                      ))}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[12px] leading-relaxed text-ink-3">
                {isZh
                  ? "层级描述的是流程，不是「真理分数」。当前 12 条记录全部处于 L1。"
                  : "The ladder describes process, not a truth score. All 12 records currently sit at L1."}
              </p>
            </div>

            <div className="border border-line bg-surface p-6">
              <p className="eyebrow">{isZh ? "来源与权利" : "Sources and rights"}</p>
              <div className="mt-5 space-y-4">
                {[
                  {
                    glyph: "公",
                    zh: "公共领域已核实",
                    en: "Public domain verified",
                    note: isZh
                      ? "先秦与汉译佛典原文，逐条标注版本与定位。"
                      : "Pre-modern Chinese and Buddhist texts, with edition and locator recorded.",
                  },
                  {
                    glyph: "引",
                    zh: "引用待审",
                    en: "Quotation review required",
                    note: isZh
                      ? "现代研究仅作参考与摘要，不复制受版权保护的译文。"
                      : "Modern scholarship is referenced and summarised, never reproduced.",
                  },
                  {
                    glyph: "译",
                    zh: "项目工作译文",
                    en: "Project working translation",
                    note: isZh
                      ? "英文译文为项目自译，明确标注，不冒充出版译本。"
                      : "English renderings are project-original and labelled as such.",
                  },
                ].map((item) => (
                  <div key={item.en} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-line font-serif text-sm text-vermilion">
                      {item.glyph}
                    </span>
                    <div>
                      <p className="text-[12.5px] text-ink">{isZh ? item.zh : item.en}</p>
                      <p className="mt-1 text-[12px] leading-relaxed text-ink-3">
                        {item.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-line bg-surface p-6">
              <p className="eyebrow">{isZh ? "AI 的边界" : "The boundary of AI"}</p>
              <ul className="mt-5 space-y-4">
                {[
                  [isZh ? "有来源" : "Grounded", isZh ? "只从已收录记录检索与组织。" : "Retrieves and composes only from curated records."],
                  [isZh ? "可核实" : "Verifiable", isZh ? "每条引文有编号、定位与权利状态。" : "Every citation has a key, locator and rights status."],
                  [isZh ? "会拒答" : "Willing to abstain", isZh ? "证据不足时不给流畅的猜测。" : "No fluent guesses when evidence is missing."],
                  [isZh ? "不排序" : "No rankings", isZh ? "不评价文明优劣，不把相似当作等同。" : "No civilizational ranking; resemblance is not identity."],
                  [isZh ? "人负责" : "Human accountability", isZh ? "AI 不拥有对正典内容的写入权。" : "AI has no write access to canonical content."],
                ].map(([title, body]) => (
                  <li key={title} className="grid grid-cols-[16px_1fr] gap-2.5">
                    <span className="mt-[0.45em] h-1 w-1 rounded-full bg-celadon" />
                    <div>
                      <p className="text-[12.5px] text-ink">{title}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-ink-3">{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 flex flex-col items-start justify-between gap-4 border border-vermilion/30 bg-vermilion/[0.04] px-5 py-4 md:flex-row md:items-center">
            <div className="flex items-start gap-3">
              <GitBranch size={16} className="mt-0.5 shrink-0 text-vermilion" strokeWidth={1.5} />
              <p className="text-[12.5px] leading-relaxed text-ink-2">
                {isZh
                  ? "当前状态：12 条概念均为 Level 1 有来源草稿；专家审校、真实用户研究与公开试点的门槛尚未通过。"
                  : "Current status: all 12 concepts are Level 1 sourced drafts. Specialist review, real user research and public-pilot gates are not yet met."}
              </p>
            </div>
            <Link
              href={localePath(locale, "/about")}
              className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-vermilion underline-offset-4 hover:underline"
            >
              {isZh ? "查看项目状态" : "Read project status"}
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- cta */}
      <section className="relative overflow-hidden bg-[#14130f] text-[#f4efe3]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-0 select-none font-serif text-[16rem] leading-none text-[#f4efe3]/[0.04] md:text-[24rem]"
        >
          和
        </div>
        <div className="wrap relative z-10 py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f4efe3]/80">
                07 — {isZh ? "共建" : "Build together"}
              </p>
              <h2 className="display mt-5 max-w-2xl text-[clamp(2.2rem,4.6vw,4rem)] text-[#f4efe3]">
                {strings.ctaTitle}
              </h2>
              <p className="mt-6 max-w-xl text-[14px] leading-[1.9] text-[#f4efe3]/80">
                {strings.ctaBody}
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <Link
                href="https://github.com/Greatbeing/civora/blob/main/CONTRIBUTING.md"
                target="_blank"
                rel="noreferrer"
                className="btn w-full border-[#f4efe3]/30 bg-[#f4efe3] text-[#191712] hover:bg-[#a3342b] hover:text-white lg:w-auto"
              >
                {isZh ? "阅读贡献指南" : "Read the contribution guide"}
                <ArrowUpRight size={15} strokeWidth={1.5} />
              </Link>
              <Link
                href={localePath(locale, "/developers")}
                className="btn w-full border-[#f4efe3]/25 text-[#f4efe3] hover:border-[#f4efe3]/60 lg:w-auto"
              >
                {isZh ? "打开开发者平台" : "Open the developer platform"}
                <ArrowRight size={15} strokeWidth={1.5} />
              </Link>
              <p className="mt-2 text-right font-mono text-[11px] uppercase tracking-[0.08em] text-[#f4efe3]/80">
                {isZh
                  ? "无需代表一个文明 · 只需把一件事说清楚"
                  : "No need to represent a civilisation · just make one thing clearer"}
              </p>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-3 border-t border-[#f4efe3]/15 pt-6 md:flex-row md:items-center md:justify-between">
            <p className="font-serif text-[15px] text-[#f4efe3]/85">
              「君子和而不同。」
              <span className="ml-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#f4efe3]/80">
                {isZh ? "《论语》13.23" : "Analects 13.23"}
              </span>
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#f4efe3]/80">
              {BRAND.en} · 2026
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
