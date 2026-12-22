import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";

import { CiteRecord } from "@/components/cite-record";
import {
  ComparisonStatusChip,
  RightsBadge,
  SourceTypeLabel,
  TraditionChip,
} from "@/components/ui";
import {
  comparedLabel,
  comparisonEntries,
  comparisonQuestion,
  comparisonTarget,
  comparisonText,
  getComparisonEntry,
} from "@/lib/comparisons";
import type { Locale } from "@/lib/site";
import {
  REVIEW_LEVELS,
  UI,
  formatDate,
  isLocale,
  localePath,
} from "@/lib/site";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://eastwestcommons.org";

export function generateStaticParams() {
  return comparisonEntries.map((entry) => ({ id: entry.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const entry = getComparisonEntry(id);
  if (!entry) return { title: "Comparison not found" };
  const title = `${entry.owner.labels[locale]} ↔ ${comparedLabel(entry, locale)}`;
  const description = comparisonQuestion(entry, locale);
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/compare/${entry.id}`,
      languages: {
        "zh-Hans": `/zh/compare/${entry.id}`,
        en: `/en/compare/${entry.id}`,
      },
    },
    openGraph: { title, description, type: "article" },
  };
}

export default async function ComparisonPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const ui = UI[locale];

  const entry = getComparisonEntry(id);
  if (!entry) notFound();

  const index = comparisonEntries.findIndex((item) => item.id === entry.id);
  const previous = comparisonEntries[(index - 1 + comparisonEntries.length) % comparisonEntries.length];
  const next = comparisonEntries[(index + 1) % comparisonEntries.length];

  const owner = entry.owner;
  const comparison = entry.comparison;
  const target = comparisonTarget(entry);
  const text = comparisonText(entry, locale);
  const ownerLabel = owner.labels[locale];
  const compared = comparedLabel(entry, locale);

  const sources = owner.source_references.filter((source) =>
    comparison.source_reference_ids.includes(source.id),
  );
  const related = comparisonEntries.filter(
    (item) => item.owner.id === owner.id && item.id !== entry.id,
  );

  const title = `${ownerLabel} ↔ ${compared}`;
  const url = `${BASE}/${locale}/compare/${entry.id}`;
  const kindLabel = isZh ? "对照档案，东西会客厅" : "Comparison dossier, East-West Commons";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    abstract: comparisonQuestion(entry, locale),
    inLanguage: locale === "zh" ? "zh-Hans" : "en",
    isPartOf: { "@type": "WebSite", name: "East-West Commons", url: BASE },
    publisher: { "@type": "Organization", name: "East-West Commons" },
    dateModified: owner.editorial.last_reviewed_at,
    keywords: [owner.labels.zh, owner.labels.en, comparison.compared_concept].join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-line">
        <div className="wrap py-8 md:py-12">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href={localePath(locale, "/compare")}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
            >
              <ArrowLeft size={10} strokeWidth={1.6} />
              {isZh ? "对照室" : "Comparison Room"}
            </Link>
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
              CMP—{String(entry.ordinal).padStart(2, "0")}
            </span>
          </div>

          <div className="mt-5 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <TraditionChip tradition={owner.tradition.id} locale={locale} />
                <ComparisonStatusChip status={comparison.status} locale={locale} />
                <span className="border border-line px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                  L{owner.editorial.review_level}
                </span>
              </div>
              <h1 className="display mt-4 max-w-3xl text-[clamp(2.2rem,4.8vw,4rem)]">
                {isZh && title.includes("（")
                  ? title.split(/(?=（)/).map((part) => (
                      <span key={part} className="block">
                        {part}
                      </span>
                    ))
                  : title}
              </h1>
              <p className="mt-5 max-w-2xl font-serif text-[18px] leading-[1.7] text-ink-2 text-pretty md:text-[20px]">
                {comparisonQuestion(entry, locale)}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                [text.similarities.length, isZh ? "相似" : "similarities"],
                [text.differences.length, isZh ? "差异" : "differences"],
                [text.limits.length, isZh ? "边界" : "limits"],
              ].map(([value, label], itemIndex) => (
                <div key={String(label)}>
                  <p
                    className={`font-serif text-[1.9rem] leading-none ${
                      itemIndex === 2 ? "text-vermilion" : "text-ink"
                    }`}
                  >
                    {value}
                  </p>
                  <p className="mt-2 font-mono text-[11px] uppercase leading-[1.5] tracking-[0.06em] text-ink-3">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-10 md:py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-12">
          <main>
            {/* ------------------------------------------------------ positions */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="relative overflow-hidden border border-line bg-surface p-5 md:p-6">
                <span
                  aria-hidden="true"
                  className="glyph-watermark pointer-events-none absolute -right-3 -top-6 font-serif text-[7rem] leading-none opacity-[0.09] dark:opacity-[0.13]"
                >
                  {owner.labels.original_script ?? owner.labels.zh}
                </span>
                <p className="eyebrow">{isZh ? "本图鉴记录" : "Atlas record"}</p>
                <h2 className="relative mt-3 font-serif text-[2rem] leading-none">
                  {ownerLabel}
                </h2>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                  {owner.labels.transliteration ? `${owner.labels.transliteration} · ` : ""}
                  {owner.labels.en}
                </p>
                <p className="relative mt-4 text-[12px] leading-[1.85] text-ink-2">
                  {owner.definition[isZh ? "short_zh" : "short_en"]}
                </p>
                <Link
                  href={localePath(locale, `/atlas/${owner.id}`)}
                  className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition hover:text-vermilion"
                >
                  {ui.readRecord}
                  <ArrowUpRight size={10} strokeWidth={1.6} />
                </Link>
              </div>

              <div className="relative flex flex-col overflow-hidden border border-line bg-paper-deep p-5 md:p-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-2 top-0 font-serif text-[7rem] leading-none text-ink/[0.06]"
                >
                  ↔
                </span>
                <p className="eyebrow">{isZh ? "对照项" : "Comparandum"}</p>
                <h2 className="relative mt-3 font-serif text-[1.55rem] leading-[1.25]">
                  {compared}
                </h2>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                  {target ? (isZh ? "本图鉴另有记录" : "Also in the atlas") : isZh ? "外部概念" : "External concept"}
                </p>
                {target ? (
                  <>
                    <p className="relative mt-4 text-[12px] leading-[1.85] text-ink-2">
                      {target.definition[isZh ? "short_zh" : "short_en"]}
                    </p>
                    <Link
                      href={localePath(locale, `/atlas/${target.id}`)}
                      className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition hover:text-vermilion"
                    >
                      {ui.readRecord}
                      <ArrowUpRight size={10} strokeWidth={1.6} />
                    </Link>
                  </>
                ) : (
                  <p className="relative mt-4 text-[12px] leading-[1.85] text-ink-3">
                    {isZh
                      ? "此对照项在本项目中没有独立记录。档案只比较它在本次论证中被引用的面向，不概括它的整个传统。"
                      : "This comparandum has no standalone record here. The dossier compares only the aspect invoked in this argument, not its whole tradition."}
                  </p>
                )}
              </div>
            </div>

            {/* ---------------------------------------------------- similarities */}
            <section className="mt-10 border-t border-line pt-8">
              <SectionHead index="01" title={ui.similarities} english={isZh ? "What aligns" : "相似之处"} />
              <ul className="mt-5 space-y-3">
                {text.similarities.map((item) => (
                  <li
                    key={item}
                    className="grid grid-cols-[14px_1fr] gap-3 border-b border-line pb-3 text-[13px] leading-[1.9] text-ink-2 last:border-0 last:pb-0"
                  >
                    <span className="mt-[0.65em] h-1.5 w-1.5 rounded-full bg-celadon" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* ----------------------------------------------------- differences */}
            <section className="mt-10 border-t border-line pt-8">
              <SectionHead index="02" title={ui.differences} english={isZh ? "What diverges" : "差异之处"} />
              <ul className="mt-5 space-y-3">
                {text.differences.map((item) => (
                  <li
                    key={item}
                    className="grid grid-cols-[14px_1fr] gap-3 border-b border-line pb-3 text-[13px] leading-[1.9] text-ink-2 last:border-0 last:pb-0"
                  >
                    <span className="mt-[0.65em] h-1.5 w-1.5 rounded-full bg-line-strong" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            {/* ----------------------------------------------------------- limits */}
            <section className="mt-10">
              <div className="border border-vermilion/35 bg-vermilion/[0.035]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vermilion/25 px-5 py-3">
                  <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-vermilion">
                    <ShieldAlert size={12} strokeWidth={1.7} />
                    03 — {ui.burden}
                  </p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    {isZh ? "不得省略" : "Do not omit"}
                  </p>
                </div>
                <ul className="space-y-3 px-5 py-5">
                  {text.limits.map((item) => (
                    <li
                      key={item}
                      className="grid grid-cols-[14px_1fr] gap-3 text-[13px] leading-[1.9] text-ink-2"
                    >
                      <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-vermilion" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-3 max-w-2xl text-[12px] leading-[1.85] text-ink-3">
                {isZh
                  ? "类比的边界不是免责声明，而是比较结果的一部分。只读相似之处，你得到的是一个听起来成立、但无法承担的结论。"
                  : "Limits are not a disclaimer; they are part of the result. Read the similarities alone and you get a conclusion that sounds true but cannot carry its weight."}
              </p>
            </section>

            {/* ---------------------------------------------------------- sources */}
            <section className="mt-10 border-t border-line pt-8">
              <SectionHead index="04" title={ui.sourceLedger} english={isZh ? "Where this comes from" : "来源"} />
              <ol className="mt-5 border border-line">
                {sources.map((source, sourceIndex) => (
                  <li
                    key={source.id}
                    className="grid gap-2 border-b border-line bg-surface px-4 py-4 last:border-0 md:grid-cols-[28px_1fr_auto] md:items-start md:gap-4"
                  >
                    <span className="font-mono text-[11px] text-ink-3">
                      {String(sourceIndex + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-serif text-[14px] leading-snug text-ink">{source.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-ink-3">
                        {[source.creator_or_translator, source.publication_details]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] text-ink-3">
                          <SourceTypeLabel type={source.source_type} locale={locale} />
                        </span>
                        {source.locator ? (
                          <span className="font-mono text-[11px] text-ink-3">{source.locator}</span>
                        ) : null}
                        <RightsBadge rights={source.rights_status} locale={locale} />
                      </div>
                    </div>
                    {source.url ? (
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3 hover:text-vermilion"
                      >
                        {ui.openSource}
                        <ExternalLink size={9} strokeWidth={1.6} />
                      </a>
                    ) : (
                      <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                        {isZh ? "纸本" : "Print"}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </section>

            {/* ----------------------------------------------------------- method */}
            <section className="mt-8 border-l-2 border-line pl-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                {isZh ? "这份档案如何形成" : "How this dossier was made"}
              </p>
              <p className="mt-2 max-w-2xl text-[12px] leading-[1.85] text-ink-3">
                {isZh
                  ? `档案直接取自「${owner.labels.zh}」概念记录中的对照字段，不另行改写。内容模型要求每份比较至少列出一条类比的边界；任何对英文原文的修改都必须在同一次提交中更新中文字段。`
                  : `The dossier is read directly from the comparison fields in the ${owner.labels.en} concept record; it is not rewritten. The content model requires at least one limit of analogy per comparison, and any English edit must update the Chinese field in the same change.`}
              </p>
            </section>
          </main>

          {/* ------------------------------------------------------------ aside */}
          <aside>
            <div className="sticky top-24 space-y-4">
              <div className="border border-line bg-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="eyebrow">{isZh ? "档案状态" : "Dossier status"}</p>
                  <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    CMP—{String(entry.ordinal).padStart(2, "0")}
                  </span>
                </div>
                <dl className="mt-3 space-y-2 text-[12px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{ui.status}</dt>
                    <dd>
                      <ComparisonStatusChip status={comparison.status} locale={locale} />
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{ui.reviewLevel}</dt>
                    <dd>{REVIEW_LEVELS[owner.editorial.review_level]?.[locale]}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{isZh ? "所属记录" : "Owner record"}</dt>
                    <dd className="text-right">{ownerLabel}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{isZh ? "最近审校" : "Last reviewed"}</dt>
                    <dd>{formatDate(locale, owner.editorial.last_reviewed_at)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-ink-3">{isZh ? "语言" : "Language"}</dt>
                    <dd>{locale === "zh" ? "中文 / English" : "English / 中文"}</dd>
                  </div>
                </dl>
                <Link
                  href={localePath(locale, `/atlas/${owner.id}`)}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 underline-offset-4 hover:text-vermilion hover:underline"
                >
                  {ui.readRecord}
                  <ArrowUpRight size={10} strokeWidth={1.6} />
                </Link>
              </div>

              <CiteRecord
                locale={locale}
                id={`compare-${entry.id}`}
                title={`${owner.labels.zh} ↔ ${comparedLabel(entry, "zh")}`}
                url={url}
                version={owner.version}
                kindLabel={kindLabel}
              />

              {related.length > 0 ? (
                <div className="border border-line bg-surface p-4">
                  <p className="eyebrow">
                    {isZh ? "同一记录的对照" : "More from this record"}
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {related.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={localePath(locale, `/compare/${item.id}`)}
                          className="group block text-[12px] leading-snug text-ink-2 transition hover:text-vermilion"
                        >
                          {item.owner.labels[locale]} ↔ {comparedLabel(item, locale)}
                          <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                            CMP—{String(item.ordinal).padStart(2, "0")}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap grid gap-0 sm:grid-cols-2">
          {[
            { entry: previous, direction: "previous" as const },
            { entry: next, direction: "next" as const },
          ].map(({ entry: item, direction }) =>
            item ? (
              <Link
                key={direction}
                href={localePath(locale, `/compare/${item.id}`)}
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
                    {item.owner.labels[locale]}
                    <span className="mx-2 text-ink-3">↔</span>
                    {comparedLabel(item, locale)}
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
            ) : null,
          )}
        </div>
      </section>
    </>
  );
}

function SectionHead({
  index,
  title,
  english,
}: {
  index: string;
  title: string;
  english: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="flex items-baseline gap-3 font-serif text-[1.6rem] leading-none text-ink">
        <span className="font-mono text-[11px] text-vermilion">{index}</span>
        {title}
      </h2>
      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">{english}</span>
    </div>
  );
}
