import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  Quote,
  ShieldCheck,
} from "lucide-react";
import {
  adjacentQuestions,
  questionSources,
  questionTraditions,
  resolveQuestionSections,
} from "@/lib/questions";
import { getHumanQuestion, humanQuestions } from "@ewc/content";
import type { Locale } from "@/lib/site";
import {
  RIGHTS_STATUS,
  SOURCE_TYPES,
  TRADITIONS,
  isLocale,
  localePath,
} from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return humanQuestions.map((question) => ({ slug: question.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const question = getHumanQuestion(slug);
  if (!question) return {};
  const isZh = locale === "zh";
  const title = isZh ? question.question_zh : question.question_en;
  const description = isZh ? question.standfirst_zh : question.standfirst_en;

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/questions/${question.slug}`,
      languages: {
        "zh-Hans": `/zh/questions/${question.slug}`,
        en: `/en/questions/${question.slug}`,
      },
    },
    openGraph: {
      title,
      description,
      type: "article",
      images: [{ url: "/art/hero-ink.jpg", width: 1536, height: 864, alt: "" }],
    },
  };
}

export default async function HumanQuestionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const question = getHumanQuestion(slug);
  if (!question) notFound();

  const sections = resolveQuestionSections(question);
  if (sections.some((item) => !item.concept || !item.passage)) notFound();

  const sources = questionSources(question);
  const traditions = questionTraditions(question);
  const { previous, next } = adjacentQuestions(question);
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    "https://greatbeing.github.io/civora";
  const articleUrl = `${baseUrl}/${locale}/questions/${question.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: isZh ? question.question_zh : question.question_en,
    description: isZh ? question.standfirst_zh : question.standfirst_en,
    inLanguage: isZh ? "zh-Hans" : "en",
    mainEntityOfPage: articleUrl,
    author: {
      "@type": "Organization",
      name: "East-West Commons",
    },
    publisher: {
      "@type": "Organization",
      name: "East-West Commons",
    },
    about: sections
      .filter((item) => item.concept)
      .map((item) => ({
        "@type": "Thing",
        name: isZh ? item.concept!.labels.zh : item.concept!.labels.en,
        description: isZh
          ? item.concept!.definition.short_zh
          : item.concept!.definition.short_en,
      })),
    citation: sources
      .filter((item) => item.primary)
      .map((item) => item.source.title),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article>
        <header className="border-b border-line bg-paper-deep/40">
          <div className="wrap py-10 md:py-14">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Link
                href={localePath(locale, "/questions")}
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3 transition hover:text-vermilion"
              >
                <ArrowLeft size={12} strokeWidth={1.5} />
                {isZh ? "所有问题" : "All questions"}
              </Link>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
                {isZh ? "人间问题" : "Human Questions"} · Q
                {String(question.number).padStart(2, "0")}
              </span>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="eyebrow">
                  {traditions
                    .map((id) => TRADITIONS[id]?.[locale] ?? id)
                    .join(" · ")}
                </p>
                <h1 className="display mt-5 max-w-5xl text-[clamp(2.6rem,4.8vw,4.6rem)] text-balance">
                  {isZh ? question.question_zh : question.question_en}
                </h1>
                <p className="mt-6 max-w-2xl font-serif text-[1.15rem] leading-[1.7] text-ink-2 text-pretty md:text-[1.3rem]">
                  {isZh ? question.standfirst_zh : question.standfirst_en}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-x-5 gap-y-3 border-t border-line pt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 lg:min-w-[180px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                <div>
                  <dt className="text-ink-3">{isZh ? "阅读" : "Reading"}</dt>
                  <dd className="mt-1 inline-flex items-center gap-1.5 text-ink-2">
                    <Clock3 size={11} strokeWidth={1.5} />
                    {question.reading_minutes} {isZh ? "分钟" : "min"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-3">{isZh ? "传统" : "Traditions"}</dt>
                  <dd className="mt-1 text-ink-2">{traditions.length}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">{isZh ? "层级" : "Level"}</dt>
                  <dd className="mt-1 text-ink-2">L{question.editorial.review_level}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">{isZh ? "版本" : "Version"}</dt>
                  <dd className="mt-1 text-ink-2">{question.version}</dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        <div className="wrap py-10 md:py-14">
          <div className="mx-auto max-w-[760px]">
            <div className="question-scene border-l border-vermilion/50 pl-5 md:pl-7">
              <p className="eyebrow">{isZh ? "一个场景" : "A scene"}</p>
              <div className="mt-4 space-y-4">
                {(isZh ? question.scene_zh : question.scene_en).map((paragraph, index) => (
                  <p
                    key={paragraph}
                    className={
                      index === 0
                        ? "question-lede font-serif text-[1.25rem] leading-[1.75] text-ink md:text-[1.4rem]"
                        : "text-[15px] leading-[1.95] text-ink-2"
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {sections.map(({ section, concept, passage }, index) => (
              <section
                key={section.id}
                id={section.id}
                className="mt-14 scroll-mt-24 border-t border-line pt-10"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-vermilion">
                    {String(index + 1).padStart(2, "0")} ·{" "}
                    {isZh ? section.label_zh : section.label_en}
                  </p>
                  {concept ? (
                    <Link
                      href={localePath(locale, `/atlas/${concept.id}`)}
                      className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 transition hover:text-vermilion"
                    >
                      {isZh ? "概念记录" : "Concept record"}
                      <ArrowUpRight size={10} strokeWidth={1.5} />
                    </Link>
                  ) : null}
                </div>

                <h2 className="mt-4 font-serif text-[clamp(1.7rem,2.8vw,2.35rem)] leading-[1.25] text-balance">
                  {isZh ? section.heading_zh : section.heading_en}
                </h2>

                <div className="mt-5 space-y-4 text-[15.5px] leading-[1.95] text-ink-2">
                  {(isZh ? section.body_zh : section.body_en).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                {passage ? (
                  <blockquote className="my-8 border-y border-line py-6">
                    <Quote size={18} className="text-vermilion/70" strokeWidth={1.4} />
                    <p className="quote-cn mt-3 text-[1.35rem] leading-[1.7] text-ink">
                      {passage.text_zh}
                    </p>
                    <p className="mt-4 font-serif text-[15px] leading-[1.8] text-ink-2">
                      {passage.translation_en}
                    </p>
                    <footer className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                      <span>{passage.locator}</span>
                      {concept ? (
                        <Link
                          href={localePath(locale, `/atlas/${concept.id}`)}
                          className="text-ink-3 underline decoration-line-strong underline-offset-4 transition hover:text-vermilion"
                        >
                          {isZh ? concept.labels.zh : concept.labels.en}
                        </Link>
                      ) : null}
                    </footer>
                    {passage.translation_note_zh || passage.translation_note_en ? (
                      <details className="mt-4">
                        <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                          {isZh ? "译注" : "Translation note"}
                        </summary>
                        <p className="mt-2 text-[12px] leading-[1.8] text-ink-3">
                          {isZh
                            ? passage.translation_note_zh ?? passage.translation_note_en
                            : passage.translation_note_en ?? passage.translation_note_zh}
                        </p>
                      </details>
                    ) : null}
                  </blockquote>
                ) : null}

                <div className="border border-celadon/30 bg-celadon/[0.055] p-5 md:p-6">
                  <p className="eyebrow text-celadon">{isZh ? "可以带走的" : "Carry this"}</p>
                  <p className="mt-3 font-serif text-[1.1rem] leading-[1.7] text-ink">
                    {isZh ? section.takeaway_zh : section.takeaway_en}
                  </p>
                </div>

                <p className="mt-4 border-l border-line-strong pl-4 text-[12.5px] leading-[1.85] text-ink-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-vermilion">
                    {isZh ? "它不意味着" : "It does not mean"}
                  </span>{" "}
                  {isZh ? section.not_zh : section.not_en}
                </p>
              </section>
            ))}

            <section className="mt-14 border border-ink bg-ink p-6 text-paper md:p-9">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/80">
                {isZh ? "一个关键区分" : "One distinction"}
              </p>
              <h2 className="mt-3 font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-none">
                {isZh ? question.distinction.title_zh : question.distinction.title_en}
              </h2>
              <p className="mt-4 max-w-xl text-[13.5px] leading-[1.85] text-paper/85">
                {isZh ? question.distinction.lead_zh : question.distinction.lead_en}
              </p>
              <div className="mt-7 grid gap-4 md:grid-cols-3">
                {question.distinction.items.map((item, index) => (
                  <div key={item.label_en} className="border-t border-paper/20 pt-4">
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-paper/75">
                      0{index + 1}
                    </p>
                    <p className="mt-2 font-serif text-[1.2rem]">
                      {isZh ? item.label_zh : item.label_en}
                    </p>
                    <p className="mt-2 text-[12px] leading-[1.8] text-paper/80">
                      {isZh ? item.text_zh : item.text_en}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-10 border border-line bg-paper-deep/60 p-6 md:p-8">
              <p className="eyebrow">{isZh ? "今晚可以做的" : "For tonight"}</p>
              <h2 className="mt-3 font-serif text-[1.55rem] leading-tight">
                {isZh ? question.practice.title_zh : question.practice.title_en}
              </h2>
              <p className="mt-4 text-[14.5px] leading-[1.95] text-ink-2">
                {isZh ? question.practice.body_zh : question.practice.body_en}
              </p>
              <p className="mt-5 border-t border-line pt-4 text-[12px] leading-[1.8] text-ink-3">
                {isZh ? question.practice.note_zh : question.practice.note_en}
              </p>
            </section>

            <p className="mt-12 max-w-2xl font-serif text-[1.3rem] leading-[1.75] text-ink text-pretty">
              {isZh ? question.closing_zh : question.closing_en}
            </p>

            <details className="mt-12 border border-line bg-surface">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-2">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={13} className="text-celadon" strokeWidth={1.5} />
                  {isZh ? "来源、限制与未完成之处" : "Sources, limits and unfinished edges"}
                </span>
                <span className="text-ink-3">{sources.length}</span>
              </summary>
              <div className="border-t border-line px-5 py-5">
                <p className="text-[12px] leading-[1.8] text-ink-2">
                  {isZh
                    ? "这篇读本没有独立的来源台账；它使用下列概念记录中已有的引文与来源。带「本篇引文来源」标记的条目，是正文引文的直接来源。"
                    : "This reading has no separate source ledger. It uses the quotations and sources already held in the concept records below. Items marked 'Quoted here' are the direct sources of the quotations in the text."}
                </p>

                <div className="mt-5 space-y-5">
                  {sections.map(({ section, concept }) => {
                    if (!concept) return null;
                    return (
                      <div key={concept.id}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                          <Link
                            href={localePath(locale, `/atlas/${concept.id}`)}
                            className="font-serif text-[15px] text-ink underline decoration-line-strong underline-offset-4 transition hover:text-vermilion"
                          >
                            {isZh ? concept.labels.zh : concept.labels.en}
                          </Link>
                          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                            {TRADITIONS[concept.tradition.id]?.[locale] ?? concept.tradition.id}
                          </span>
                        </div>
                        <ul className="mt-3 space-y-2">
                          {concept.source_references.map((source) => {
                            const isPrimary =
                              source.id ===
                              sections.find((item) => item.section.id === section.id)
                                ?.passage?.source_reference_id;
                            return (
                              <li
                                key={source.id}
                                className="grid gap-1 text-[12px] leading-[1.7] text-ink-2 sm:grid-cols-[1fr_auto] sm:gap-4"
                              >
                                <span>
                                  {isPrimary ? (
                                    <span className="mr-1.5 border border-vermilion/30 bg-vermilion/[0.05] px-1 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-vermilion">
                                      {isZh ? "本篇引文来源" : "Quoted here"}
                                    </span>
                                  ) : null}
                                  {source.title}
                                  {source.creator_or_translator
                                    ? ` · ${source.creator_or_translator}`
                                    : ""}
                                  {source.locator ? ` · ${source.locator}` : ""}
                                </span>
                                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                                  {SOURCE_TYPES[source.source_type]?.[locale] ?? source.source_type}
                                  {" · "}
                                  {RIGHTS_STATUS[source.rights_status]?.[locale] ??
                                    source.rights_status}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 border-t border-line pt-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                    {isZh ? "这篇读本的限制" : "Limits of this reading"}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {(isZh
                      ? question.editorial.limitations_zh
                      : question.editorial.limitations_en
                    ).map((limit) => (
                      <li
                        key={limit}
                        className="grid grid-cols-[12px_1fr] gap-2 text-[12px] leading-[1.8] text-ink-3"
                      >
                        <span className="mt-[0.6em] h-px w-2 bg-vermilion/70" aria-hidden="true" />
                        <span>{limit}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                    {isZh
                      ? `编辑状态 · ${question.editorial.status} · L${question.editorial.review_level}`
                      : `Editorial status · ${question.editorial.status} · L${question.editorial.review_level}`}
                  </p>
                  <p className="mt-4 text-[12px] leading-[1.8] text-ink-3">
                    {isZh ? "发现引文、翻译或判断上的问题？" : "Found a problem with a quotation, translation or judgement?"}{" "}
                    <a
                      href="https://github.com/Greatbeing/civora/issues/new?template=content_review.yml"
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-line-strong underline-offset-4 transition hover:text-vermilion"
                    >
                      {isZh ? "提交内容复核" : "Submit a content review"}
                    </a>
                  </p>
                </div>
              </div>
            </details>

            <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-5">
              {sections.map(({ section, concept }) =>
                concept ? (
                  <Link
                    key={section.id}
                    href={localePath(locale, `/atlas/${concept.id}`)}
                    className="inline-flex items-center gap-2 border border-line bg-surface px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition hover:border-vermilion/40 hover:text-vermilion"
                  >
                    {concept.labels.original_script ?? concept.labels.zh}
                    <span className="text-ink-3">{concept.labels[locale]}</span>
                    <ArrowUpRight size={10} strokeWidth={1.5} />
                  </Link>
                ) : null,
              )}
            </div>
          </div>
        </div>

        <nav className="border-t border-line bg-paper-deep/50">
          <div className="wrap grid gap-0 sm:grid-cols-2">
            {previous ? (
              <Link
                href={localePath(locale, `/questions/${previous.slug}`)}
                className="group border-b border-line py-7 sm:border-b-0 sm:border-r sm:pr-8"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                  {isZh ? "上一篇" : "Previous"}
                </p>
                <p className="mt-2 font-serif text-[1.35rem] leading-tight text-ink transition group-hover:text-vermilion">
                  {isZh ? previous.question_zh : previous.question_en}
                </p>
              </Link>
            ) : (
              <div className="border-b border-line py-7 sm:border-b-0 sm:border-r sm:pr-8" />
            )}
            {next ? (
              <Link
                href={localePath(locale, `/questions/${next.slug}`)}
                className="group py-7 text-left sm:pl-8 sm:text-right"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                  {isZh ? "下一篇" : "Next"}
                </p>
                <p className="mt-2 font-serif text-[1.35rem] leading-tight text-ink transition group-hover:text-vermilion">
                  {isZh ? next.question_zh : next.question_en}
                </p>
              </Link>
            ) : (
              <Link
                href={localePath(locale, "/questions")}
                className="group py-7 text-left sm:pl-8 sm:text-right"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                  {isZh ? "回到" : "Return to"}
                </p>
                <p className="mt-2 font-serif text-[1.35rem] leading-tight text-ink transition group-hover:text-vermilion">
                  {isZh ? "所有问题" : "All questions"}
                </p>
              </Link>
            )}
          </div>
        </nav>
      </article>
    </>
  );
}
