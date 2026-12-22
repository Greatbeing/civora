"use client";

import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { Locale } from "@/lib/site";
import { TRADITIONS, UI } from "@/lib/site";
import { ComparisonStatusChip } from "./ui";

export interface ExplorerComparison {
  id: string;
  href: string;
  ordinal: number;
  title: string;
  question: string;
  compared: string;
  owner: string;
  ownerLabel: string;
  ownerGlyph: string;
  tradition: string;
  status: string;
  counts: { similarities: number; differences: number; limits: number };
  firstLimit: string;
}

export function ComparisonExplorer({
  locale,
  entries,
}: {
  locale: Locale;
  entries: ExplorerComparison[];
}) {
  const isZh = locale === "zh";
  const ui = UI[locale];
  const [tradition, setTradition] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (tradition !== "all" && entry.tradition !== tradition) return false;
      if (!needle) return true;
      return [entry.title, entry.question, entry.compared, entry.owner]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [entries, query, tradition]);

  return (
    <div>
      <div className="flex flex-col gap-4 border-y border-line py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTradition("all")}
            aria-pressed={tradition === "all"}
            className={`chip ${tradition === "all" ? "chip-active" : ""}`}
          >
            {ui.all}
          </button>
          {Object.entries(TRADITIONS).map(([key, value]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTradition(key)}
              aria-pressed={tradition === key}
              className={`chip ${tradition === key ? "chip-active" : ""}`}
            >
              <span className="mr-1.5 font-serif text-[11px] opacity-70">{value.glyph}</span>
              {value[locale]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 border border-line bg-surface px-3 py-2 transition focus-within:border-vermilion/70 md:w-72">
          <Search size={13} className="shrink-0 text-ink-3" strokeWidth={1.6} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={isZh ? "搜索对照项或问题…" : "Search a comparandum or question…"}
            aria-label={isZh ? "搜索对照" : "Search comparisons"}
            className="w-full bg-transparent text-[12px] text-ink outline-none placeholder:text-ink-3"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={ui.resetFilters}
              className="text-ink-3 transition hover:text-ink"
            >
              <X size={12} strokeWidth={1.6} />
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
          {filtered.length} / {entries.length} {isZh ? "份档案" : "dossiers"}
        </p>
        {tradition !== "all" || query ? (
          <button
            type="button"
            onClick={() => {
              setTradition("all");
              setQuery("");
            }}
            className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 underline-offset-4 hover:text-vermilion hover:underline"
          >
            {ui.resetFilters}
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 border border-dashed border-line px-4 py-16 text-center text-[13px] text-ink-3">
          {ui.noResults}
        </p>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="group relative flex flex-col border border-line bg-surface transition hover:border-line-strong"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                  CMP—{String(entry.ordinal).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    {TRADITIONS[entry.tradition]?.[locale] ?? entry.tradition}
                  </span>
                  <ComparisonStatusChip status={entry.status} locale={locale} />
                </div>
              </div>

              <div className="flex flex-1 flex-col px-5 pb-4 pt-5">
                <h3 className="font-serif text-[1.55rem] leading-[1.3] text-ink">
                  <Link href={entry.href} className="transition group-hover:text-vermilion">
                    {entry.title}
                  </Link>
                </h3>
                <p className="mt-2.5 text-[12.5px] leading-[1.8] text-ink-2">
                  {entry.question}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                  <span>
                    {entry.counts.similarities} {isZh ? "相似" : "similarities"}
                  </span>
                  <span>
                    {entry.counts.differences} {isZh ? "差异" : "differences"}
                  </span>
                  <span className="text-vermilion">
                    {entry.counts.limits} {isZh ? "边界" : "limits"}
                  </span>
                </div>

                <div className="mt-4 border-l-2 border-vermilion/50 pl-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-vermilion">
                    {ui.burden}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-[1.7] text-ink-3">
                    {entry.firstLimit}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
                <span className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-line bg-paper font-serif text-[11px] text-vermilion">
                    {entry.ownerGlyph}
                  </span>
                  <span className="truncate font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    {isZh ? "自" : "from"} {entry.ownerLabel}
                  </span>
                </span>
                <Link
                  href={entry.href}
                  className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition group-hover:text-vermilion"
                >
                  {isZh ? "打开档案" : "Open dossier"}
                  <ArrowUpRight size={10} strokeWidth={1.6} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
