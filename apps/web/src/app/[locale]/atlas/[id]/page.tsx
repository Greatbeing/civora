import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";

import {
  ClaimStatusChip,
  ClaimTypeChip,
  ComparisonStatusChip,
  RightsBadge,
  ReviewMeter,
  SourceTypeLabel,
  StatusBadge,
  TraditionChip,
} from "@/components/ui";
import { concepts, getConcept } from "@ewc/content";
import type { ConceptRecord } from "@ewc/content-schema";
import { localiseReviewer } from "@/lib/editorial-zh";
import type { Locale } from "@/lib/site";
import {
  COMPARISON_STATUS,
  EDITORIAL_STATUS,
  REVIEW_LEVELS,
  UI,
  formatDate,
  isLocale,
  localePath,
} from "@/lib/site";

export function generateStaticParams() {
  return concepts.flatMap((concept) => [
    { locale: "zh", id: concept.id },
    { locale: "en", id: concept.id },
  ]);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const concept = getConcept(id);
  if (!concept) return {};
  const isZh = locale === "zh";
  return {
    title: `${concept.labels.zh} ${concept.labels.en} · ${isZh ? "文明图鉴" : "Atlas"}`,
    description: concept.definition[isZh ? "short_zh" : "short_en"],
    alternates: {
      canonical: `/${locale}/atlas/${id}`,
      languages: {
        "zh-Hans": `/zh/atlas/${id}`,
        en: `/en/atlas/${id}`,
      },
    },
  };
}

function SectionHeader({
  index,
  title,
  english,
  note,
}: {
  index: string;
  title: string;
  english: string;
  note?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[11px] tracking-[0.1em] text-vermilion">
          {index}
        </span>
        <h2 className="font-serif text-[1.65rem] leading-tight md:text-[1.9rem]">
          {title}
          <span className="ml-3 font-serif text-sm italic text-ink-3">{english}</span>
        </h2>
      </div>
      {note ? (
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
          {note}
        </span>
      ) : null}
    </div>
  );
}

function PassageBlock({
  concept,
  passageIndex,
  locale,
}: {
  concept: ConceptRecord;
  passageIndex: number;
  locale: Locale;
}) {
  const passage = concept.passages?.[passageIndex];
  if (!passage) return null;
  const isZh = locale === "zh";
  const source = concept.source_references.find(
    (item) => item.id === passage.source_reference_id,
  );
  const translationNote = isZh
    ? passage.translation_note_zh ?? passage.translation_note_en
    : passage.translation_note_en;

  return (
    <article className="border border-line bg-surface p-5 md:p-7">
      <div className="flex items-start justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
          {passage.locator}
        </p>
        <span className="border border-line px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
          {isZh ? "项目工作译文" : "Working translation"}
        </span>
      </div>

      <blockquote className="mt-5">
        <p className="quote-cn text-ink">
          {isZh ? passage.text_zh : passage.translation_en}
        </p>
        <p className="mt-4 border-l border-line pl-4 text-[13.5px] leading-[1.9] text-ink-2">
          {isZh ? passage.translation_en : passage.text_zh}
        </p>
      </blockquote>

      {translationNote ? (
        <div className="mt-5 border-t border-line pt-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
            {UI[locale].translationNote}
          </p>
          <p className="mt-1.5 text-[12px] leading-[1.8] text-ink-3">{translationNote}</p>
        </div>
      ) : null}

      {source ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <SourceTypeLabel type={source.source_type} locale={locale} />
          <span className="text-ink-3">·</span>
          <span className="text-[12px] text-ink-2">
            {source.creator_or_translator ?? source.title}
          </span>
          {source.url ? (
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
            >
              {UI[locale].openSource}
              <ArrowUpRight size={10} strokeWidth={1.5} />
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const concept = getConcept(id);
  if (!concept) notFound();

  const ui = UI[locale];
  const isZh = locale === "zh";
  const index = concepts.findIndex((item) => item.id === concept.id);
  const previous = concepts[(index - 1 + concepts.length) % concepts.length];
  const next = concepts[(index + 1) % concepts.length];

  const title = isZh ? concept.labels.zh : concept.labels.en;
  const secondary = isZh ? concept.labels.en : concept.labels.zh;
  const definition = isZh
    ? concept.definition.short_zh
    : concept.definition.short_en;
  const expanded = isZh
    ? concept.definition.expanded_zh
    : concept.definition.expanded_en;
  const glyph = concept.labels.original_script ?? concept.labels.zh;

  const sections = [
    { id: "definition", label: isZh ? "释义" : "Definition" },
    { id: "passages", label: isZh ? "原文" : "Passages" },
    { id: "interpretations", label: isZh ? "解释" : "Readings" },
    { id: "comparisons", label: isZh ? "比较" : "Comparisons" },
    { id: "sources", label: isZh ? "来源" : "Sources" },
    { id: "relations", label: isZh ? "关系" : "Relations" },
    { id: "editorial", label: isZh ? "修订" : "Revision" },
  ];

  const sourceById = new Map(
    concept.source_references.map((source) => [source.id, source]),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${concept.labels.zh} / ${concept.labels.en}`,
    description: definition,
    inLanguage: isZh ? "zh-Hans" : "en",
    isAccessibleForFree: true,
    license: "https://creativecommons.org/licenses/by/4.0/",
    version: concept.version,
    dateModified: concept.editorial.last_reviewed_at,
    citation: concept.source_references.map((source) => source.title),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* ------------------------------------------------------------- hero */}
      <section className="border-b border-line">
        <div className="wrap py-8 md:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3"
          >
            <Link
              href={localePath(locale, "/atlas")}
              className="transition hover:text-ink"
            >
              {isZh ? "文明图鉴" : "Atlas"}
            </Link>
            <span>/</span>
            <Link
              href={`${localePath(locale, "/atlas")}?tradition=${concept.tradition.id}`}
              className="transition hover:text-ink"
            >
              {concept.tradition.name}
            </Link>
            <span>/</span>
            <span className="text-ink-2">{concept.labels.original_script}</span>
          </nav>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
              <div className="flex shrink-0 items-start gap-4">
                <span
                  aria-hidden="true"
                  className="hidden select-none font-serif text-[7rem] leading-[0.78] text-ink sm:block"
                >
                  {glyph}
                </span>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <TraditionChip
                    tradition={concept.tradition.id}
                    locale={locale}
                    showGlyph
                  />
                  <StatusBadge status={concept.editorial.status} locale={locale} />
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                    {concept.id}
                  </span>
                </div>

                <h1 className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="display text-[clamp(2.4rem,5vw,4rem)]">{title}</span>
                  <span className="font-serif text-xl text-ink-3">{secondary}</span>
                </h1>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
                  {concept.labels.transliteration}
                  {concept.labels.aliases?.length
                    ? ` · ${concept.labels.aliases.join(" · ")}`
                    : ""}
                </p>
                <p className="mt-6 max-w-2xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                  {definition}
                </p>
              </div>
            </div>

            <aside className="border border-line bg-surface">
              <div className="border-b border-line px-4 py-3">
                <p className="eyebrow">{isZh ? "记录状态" : "Record status"}</p>
              </div>
              <dl className="divide-y divide-line px-4 text-[12px]">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-ink-3">{ui.status}</dt>
                  <dd className="text-right text-ink-2">
                    {EDITORIAL_STATUS[concept.editorial.status]?.[locale]}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-ink-3">{ui.reviewLevel}</dt>
                  <dd>
                    <ReviewMeter
                      level={concept.editorial.review_level}
                      locale={locale}
                    />
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-ink-3">{ui.version}</dt>
                  <dd className="font-mono text-[11px]">v{concept.version}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-ink-3">{ui.updated}</dt>
                  <dd className="font-mono text-[11px]">
                    {formatDate(locale, concept.editorial.last_reviewed_at)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-ink-3">{ui.license}</dt>
                  <dd className="text-right text-[11px] text-celadon">
                    {concept.rights.record_content_license}
                  </dd>
                </div>
              </dl>
              <div className="border-t border-line p-4">
                <Link
                  href={`${localePath(locale, "/bridge")}?q=${encodeURIComponent(
                    `${title}是什么意思？`,
                  )}`}
                  className="btn btn-primary w-full"
                >
                  {ui.ask}
                  <Sparkles size={13} strokeWidth={1.5} />
                </Link>
                <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                  {ui.modelNone}
                </p>
              </div>
            </aside>
          </div>

          {concept.scope_notes?.length ? (
            <div className="mt-8 flex flex-wrap items-start gap-x-3 gap-y-2 border-t border-line pt-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-vermilion">
                {ui.scopeNotes}
              </span>
              <ul className="flex flex-1 flex-col gap-2">
                {(isZh ? concept.scope_notes_zh ?? concept.scope_notes : concept.scope_notes).map((note) => (
                  <li key={note} className="flex gap-2 text-[12px] leading-[1.75] text-ink-2">
                    <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-vermilion/60" />
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* ------------------------------------------------------------- body */}
      <div className="wrap grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-16">
        <div className="min-w-0">
          <section id="definition" className="scroll-mt">
            <SectionHeader
              index="01"
              title={isZh ? "释义" : "Definition"}
              english={isZh ? "Definition" : "释义"}
              note={`${concept.definition.status} · v${concept.version}`}
            />
            <div className="prose-editorial mt-6 max-w-3xl text-[14.5px] leading-[1.95] text-ink-2">
              {(expanded ?? definition)
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
            </div>
          </section>

          {concept.passages?.length ? (
            <section id="passages" className="mt-12 scroll-mt border-t border-line pt-10">
              <SectionHeader
                index="02"
                title={isZh ? "原文与译注" : "Primary passages"}
                english={isZh ? "Primary text" : "原文"}
                note={`${concept.passages.length} ${isZh ? "段" : "passages"}`}
              />
              <div className="mt-6 space-y-4">
                {concept.passages.map((passage, passageIndex) => (
                  <PassageBlock
                    key={passage.id}
                    concept={concept}
                    passageIndex={passageIndex}
                    locale={locale}
                  />
                ))}
              </div>
              <p className="mt-4 text-[12px] leading-relaxed text-ink-3">
                {isZh
                  ? "引文使用公共领域原文。英文为项目工作译文，非出版译本；译文注释用于说明有争议的措辞，而非替代学术翻译。"
                  : "Quotations use public-domain primary text. English renderings are project working translations, not published translations; notes disclose contested wording rather than replacing scholarly translation."}
              </p>
            </section>
          ) : null}

          {concept.interpretations.length ? (
            <section
              id="interpretations"
              className="mt-12 scroll-mt border-t border-line pt-10"
            >
              <SectionHeader
                index="03"
                title={ui.interpretations}
                english={isZh ? "Interpretation" : "解释"}
                note={`${concept.interpretations.length} ${isZh ? "条" : "entries"}`}
              />
              <div className="mt-6 space-y-4">
                {concept.interpretations.map((interpretation) => (
                  <article key={interpretation.id} className="border border-line bg-surface p-5 md:p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <ClaimTypeChip type={interpretation.claim_type} locale={locale} />
                      <ClaimStatusChip status={interpretation.status} locale={locale} />
                      {interpretation.author_or_school ? (
                        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                          {isZh
                            ? interpretation.author_or_school_zh ??
                              interpretation.author_or_school
                            : interpretation.author_or_school}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-4 text-[14px] leading-[1.9] text-ink-2">
                      {isZh
                        ? interpretation.claim_zh ?? interpretation.claim
                        : interpretation.claim}
                    </p>
                    {interpretation.alternatives?.length ? (
                      <div className="mt-4 border-t border-line pt-3">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                          {isZh ? "其他读法" : "Alternative readings"}
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {(isZh
                            ? interpretation.alternatives_zh ??
                              interpretation.alternatives
                            : interpretation.alternatives
                          ).map((alternative) => (
                            <li
                              key={alternative}
                              className="flex gap-2 text-[12px] leading-relaxed text-ink-3"
                            >
                              <span className="mt-[0.5em] h-1 w-1 shrink-0 rounded-full bg-line-strong" />
                              {alternative}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                      {interpretation.source_reference_ids.map((sourceId) => {
                        const source = sourceById.get(sourceId);
                        if (!source) return null;
                        return (
                          <a
                            key={sourceId}
                            href="#sources"
                            className="inline-flex max-w-full items-center gap-1 border border-line bg-paper px-2 py-1 font-mono text-[11px] text-ink-3 transition hover:border-line-strong hover:text-ink"
                          >
                            <span className="text-vermilion">§</span>
                            <span className="truncate">{source.title}</span>
                          </a>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {concept.comparisons.length ? (
            <section
              id="comparisons"
              className="mt-12 scroll-mt border-t border-line pt-10"
            >
              <SectionHeader
                index="04"
                title={ui.comparisons}
                english={isZh ? "With limits" : "带边界的比较"}
                note={
                  isZh
                    ? "相似不等于等同"
                    : "Resemblance is not identity"
                }
              />
              <div className="mt-6 space-y-5">
                {concept.comparisons.map((comparison) => (
                  <article key={comparison.id} className="border border-line bg-surface">
                    <div className="border-b border-line p-5 md:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                          {isZh
                          ? comparison.compared_concept_zh ??
                            comparison.compared_concept
                          : comparison.compared_concept}
                        </p>
                        <ComparisonStatusChip status={comparison.status} locale={locale} />
                      </div>
                      <h3 className="mt-3 font-serif text-xl leading-snug">
                        {isZh
                          ? comparison.comparison_question_zh ??
                            comparison.comparison_question
                          : comparison.comparison_question}
                      </h3>
                    </div>

                    <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
                      <div className="p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-celadon">
                          {ui.similarities}
                        </p>
                        <ul className="mt-3 space-y-2">
                          {(isZh
                            ? comparison.similarities_zh ?? comparison.similarities
                            : comparison.similarities
                          ).map((item) => (
                            <li key={item} className="flex gap-2 text-[12px] leading-[1.8] text-ink-2">
                              <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-celadon" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                          {ui.differences}
                        </p>
                        <ul className="mt-3 space-y-2">
                          {(isZh
                            ? comparison.differences_zh ?? comparison.differences
                            : comparison.differences
                          ).map((item) => (
                            <li key={item} className="flex gap-2 text-[12px] leading-[1.8] text-ink-2">
                              <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-line-strong" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-vermilion/[0.035] p-5">
                        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-vermilion">
                          {ui.burden}
                        </p>
                        <ul className="mt-3 space-y-2">
                          {(isZh
                            ? comparison.limits_of_analogy_zh ??
                              comparison.limits_of_analogy
                            : comparison.limits_of_analogy
                          ).map((item) => (
                            <li key={item} className="flex gap-2 text-[12px] leading-[1.8] text-ink-2">
                              <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-vermilion" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                        {ui.sources}
                      </span>
                      {comparison.source_reference_ids.map((sourceId) => {
                        const source = sourceById.get(sourceId);
                        if (!source) return null;
                        return (
                          <a
                            key={sourceId}
                            href="#sources"
                            className="font-mono text-[11px] text-ink-3 underline-offset-2 hover:text-vermilion hover:underline"
                          >
                            {source.title}
                          </a>
                        );
                      })}
                      <Link
                        href={localePath(locale, `/compare/${comparison.id}`)}
                        className="ml-auto inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-vermilion underline-offset-2 hover:underline"
                      >
                        {isZh ? "在对照室细读" : "Read in the Comparison Room"}
                        <ArrowUpRight size={9} strokeWidth={1.7} />
                      </Link>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                        {COMPARISON_STATUS[comparison.status]?.[locale]}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          <section id="sources" className="mt-12 scroll-mt border-t border-line pt-10">
            <SectionHeader
              index="05"
              title={ui.sourceLedger}
              english={isZh ? "Source ledger" : "来源台账"}
              note={`${concept.source_references.length} ${isZh ? "条" : "entries"}`}
            />
            <div className="mt-6 overflow-hidden border border-line">
              <ul className="divide-y divide-line">
                {concept.source_references.map((source, sourceIndex) => (
                  <li key={source.id} className="bg-surface p-4 md:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 gap-3">
                        <span className="mt-0.5 font-mono text-[11px] text-ink-3">
                          {String(sourceIndex + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <p className="font-serif text-[14.5px] leading-snug text-ink">
                            {source.title}
                          </p>
                          <p className="mt-1 text-[12px] leading-relaxed text-ink-3">
                            {source.creator_or_translator}
                            {source.publication_details
                              ? ` · ${source.publication_details}`
                              : ""}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <SourceTypeLabel type={source.source_type} locale={locale} />
                            {source.locator ? (
                              <span className="font-mono text-[11px] text-ink-3">
                                {source.locator}
                              </span>
                            ) : null}
                            <RightsBadge rights={source.rights_status} locale={locale} />
                            {source.url ? (
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
                              >
                                <ExternalLink size={9} strokeWidth={1.5} />
                                {isZh ? "查看" : "Open"}
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-2.5">
                      {(isZh ? source.supports_zh ?? source.supports : source.supports).map((support) => (
                        <li
                          key={support}
                          className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-3"
                        >
                          ↳ {support}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
            {concept.rights.notes ? (
              <p className="mt-3 text-[11px] leading-relaxed text-ink-3">
                {isZh ? concept.rights.notes_zh ?? concept.rights.notes : concept.rights.notes}
              </p>
            ) : null}
          </section>

          {concept.relations?.length ? (
            <section id="relations" className="mt-12 scroll-mt border-t border-line pt-10">
              <SectionHeader
                index="06"
                title={ui.relations}
                english={isZh ? "Relations" : "概念关系"}
              />
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {concept.relations.map((relation) => {
                  const target = relation.target_concept_id
                    ? concepts.find((item) => item.id === relation.target_concept_id)
                    : undefined;
                  const label = target
                    ? isZh
                      ? target.labels.zh
                      : target.labels.en
                    : relation.label;
                  const note = isZh ? relation.note_zh : relation.note_en;
                  const content = (
                    <>
                      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                        {relation.type.replaceAll("_", " ")}
                      </p>
                      <p className="mt-1 font-serif text-[15px] text-ink">
                        {label}
                        {target ? (
                          <span className="ml-2 font-serif text-[11px] text-ink-3">
                            {isZh ? target.labels.en : target.labels.zh}
                          </span>
                        ) : null}
                      </p>
                      {note ? (
                        <p className="mt-1 text-[12px] leading-relaxed text-ink-3">
                          {note}
                        </p>
                      ) : null}
                    </>
                  );
                  return (
                    <li key={`${relation.type}-${relation.label}`}>
                      {target ? (
                        <Link
                          href={localePath(locale, `/atlas/${target.id}`)}
                          className="card block h-full p-4"
                        >
                          {content}
                          <span className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                            {isZh ? "打开记录" : "Open record"}
                            <ArrowUpRight size={9} strokeWidth={1.5} />
                          </span>
                        </Link>
                      ) : (
                        <div className="border border-dashed border-line p-4">{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section id="editorial" className="mt-12 scroll-mt border-t border-line pt-10">
            <SectionHeader
              index="07"
              title={isZh ? "修订与限制" : "Revision and limitations"}
              english={isZh ? "Limitations" : "修订"}
            />
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="border border-line bg-surface p-5">
                <p className="eyebrow">{ui.limitations}</p>
                <ul className="mt-3 space-y-2">
                  {(isZh
                    ? concept.editorial.limitations_zh ??
                      concept.editorial.limitations ??
                      []
                    : concept.editorial.limitations ?? []
                  ).map((limitation) => (
                    <li
                      key={limitation}
                      className="flex gap-2 text-[12px] leading-[1.8] text-ink-2"
                    >
                      <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-vermilion" />
                      {limitation}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border border-line bg-surface p-5">
                <p className="eyebrow">{isZh ? "审校信息" : "Review metadata"}</p>
                <dl className="mt-3 space-y-2 text-[12px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{isZh ? "层级" : "Level"}</dt>
                    <dd>
                      {REVIEW_LEVELS[concept.editorial.review_level]?.[locale]} · L
                      {concept.editorial.review_level}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{isZh ? "审校者" : "Reviewers"}</dt>
                    <dd className="text-right">
                      {concept.editorial.reviewers?.map((reviewer) => localiseReviewer(locale, reviewer)).join(locale === "zh" ? "、" : ", ") || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{isZh ? "最近审校" : "Last reviewed"}</dt>
                    <dd>{formatDate(locale, concept.editorial.last_reviewed_at)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{isZh ? "第三方材料" : "Third-party material"}</dt>
                    <dd>
                      {concept.rights.third_party_material_reviewed
                        ? isZh
                          ? "已核查"
                          : "Reviewed"
                        : isZh
                          ? "未核查"
                          : "Not reviewed"}
                    </dd>
                  </div>
                </dl>
                <Link
                  href={localePath(locale, "/dialogue")}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 underline-offset-4 hover:text-vermilion hover:underline"
                >
                  {isZh ? "提交纠错或译注" : "Submit a correction or note"}
                  <ArrowUpRight size={10} strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* --------------------------------------------------------- aside */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <div>
              <p className="eyebrow">{isZh ? "在本页" : "On this page"}</p>
              <ul className="mt-3 space-y-1.5">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="group flex items-center gap-2 text-[12px] text-ink-3 transition hover:text-ink"
                    >
                      <span className="h-px w-3 bg-line-strong transition group-hover:w-4 group-hover:bg-vermilion" />
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-line bg-surface p-4">
              <p className="eyebrow">{isZh ? "语言与翻译" : "Language and translation"}</p>
              <p className="mt-2 text-[12px] leading-[1.8] text-ink-3">
                {isZh
                  ? "关键术语保留汉字、拼音与多种英译。工作译文由项目撰写，并在争议处加注。"
                  : "Key terms keep characters, pinyin and multiple English renderings. Working translations are project-authored, with contested points annotated."}
              </p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                zh-Hans ↔ en · {concept.passages?.length ?? 0}{" "}
                {isZh ? "段对读" : "parallel passages"}
              </p>
            </div>

            <div className="border border-line bg-paper-deep p-4">
              <p className="font-serif text-[12.5px] leading-[1.8] text-ink-2">
                {isZh
                  ? "记录不是结论。它是一份可以被检查、被反驳、被修订的公开工作稿。"
                  : "A record is not a conclusion. It is a public working draft that can be checked, contested and revised."}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* ------------------------------------------------------------ pager */}
      <section className="border-t border-line">
        <div className="wrap grid gap-0 sm:grid-cols-2">
          {[
            ...(previous ? [{ concept: previous, direction: "previous" as const }] : []),
            ...(next ? [{ concept: next, direction: "next" as const }] : []),
          ].map(({ concept: item, direction }) => (
            <Link
              key={direction}
              href={localePath(locale, `/atlas/${item.id}`)}
              className={`group flex items-center gap-4 py-8 ${
                direction === "next"
                  ? "sm:border-l sm:border-line sm:pl-8 sm:text-right"
                  : "sm:pr-8"
              }`}
            >
              {direction === "previous" ? (
                <ArrowLeft
                  size={16}
                  className="shrink-0 text-ink-3 transition group-hover:-translate-x-1 group-hover:text-vermilion"
                  strokeWidth={1.4}
                />
              ) : null}
              <div className={direction === "next" ? "flex-1" : ""}>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                  {direction === "previous" ? ui.previous : ui.next}
                </p>
                <p className="mt-1 font-serif text-xl">
                  {isZh ? item.labels.zh : item.labels.en}
                  <span className="ml-2 text-sm text-ink-3">
                    {isZh ? item.labels.en : item.labels.zh}
                  </span>
                </p>
              </div>
              {direction === "next" ? (
                <ArrowRight
                  size={16}
                  className="ml-auto shrink-0 text-ink-3 transition group-hover:translate-x-1 group-hover:text-vermilion"
                  strokeWidth={1.4}
                />
              ) : null}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
