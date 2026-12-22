import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ConceptRecord } from "@ewc/content-schema";
import type { Locale } from "@/lib/site";
import { TRADITIONS, UI, localePath } from "@/lib/site";
import { ReviewMeter, TraditionChip } from "./ui";

export function ConceptCard({
  concept,
  locale,
  index,
}: {
  concept: ConceptRecord;
  locale: Locale;
  index: number;
}) {
  const isZh = locale === "zh";
  const primary = isZh ? concept.labels.zh : concept.labels.en;
  const secondary = isZh ? concept.labels.en : concept.labels.zh;
  const definition = isZh
    ? concept.definition.short_zh
    : concept.definition.short_en;
  const glyph = concept.labels.original_script ?? concept.labels.zh;
  const tradition = TRADITIONS[concept.tradition.id];

  return (
    <Link
      href={localePath(locale, `/atlas/${concept.id}`)}
      className="card group flex h-full flex-col p-5 md:p-6"
    >
      <div className="relative z-10 flex items-start justify-between gap-3">
        <span className="mono-label">C—{String(index + 1).padStart(2, "0")}</span>
        <TraditionChip tradition={concept.tradition.id} locale={locale} />
      </div>

      <div
        aria-hidden="true"
        className="glyph-watermark pointer-events-none absolute -right-2 bottom-16 text-[10rem] transition-transform duration-700 group-hover:scale-[1.04] group-hover:-rotate-2 md:text-[12rem]"
      >
        {glyph}
      </div>

      <div className="relative z-10 mt-10">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="font-serif text-[2.6rem] leading-none tracking-tight">
            {primary}
          </h3>
          <span className="font-serif text-base text-ink-3">{secondary}</span>
        </div>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
          {concept.labels.transliteration}
          {tradition ? ` · ${tradition[locale]}` : ""}
        </p>
      </div>

      <p className="relative z-10 mt-5 line-clamp-3 text-[13.5px] leading-[1.75] text-ink-2">
        {definition}
      </p>

      <div className="relative z-10 mt-auto flex items-end justify-between gap-3 border-t border-line pt-5">
        <ReviewMeter level={concept.editorial.review_level} locale={locale} compact />
        <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
          {concept.source_references.length} {UI[locale].sources}
          <ArrowUpRight
            size={12}
            strokeWidth={1.5}
            className="text-ink-3 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-vermilion"
          />
        </span>
      </div>
    </Link>
  );
}
