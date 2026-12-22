"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import type { ConceptRecord } from "@ewc/content-schema";
import { ConceptCard } from "./concept-card";
import { EmptyState } from "./ui";
import type { Locale } from "@/lib/site";
import { TRADITIONS, UI } from "@/lib/site";

export function AtlasExplorer({
  concepts,
  locale,
}: {
  concepts: ConceptRecord[];
  locale: Locale;
}) {
  const ui = UI[locale];
  const isZh = locale === "zh";
  const [tradition, setTradition] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return concepts.filter((concept) => {
      if (tradition !== "all" && concept.tradition.id !== tradition) return false;
      if (!normalized) return true;
      const haystack = [
        concept.labels.zh,
        concept.labels.en,
        concept.labels.transliteration,
        concept.labels.original_script,
        ...(concept.labels.aliases ?? []),
        concept.definition.short_zh,
        concept.definition.short_en,
        ...(concept.scope_notes ?? []),
        ...(concept.passages ?? []).map((passage) => passage.text_zh),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [concepts, query, tradition]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: concepts.length };
    for (const concept of concepts) {
      map[concept.tradition.id] = (map[concept.tradition.id] ?? 0) + 1;
    }
    return map;
  }, [concepts]);

  return (
    <div>
      <div className="sticky top-[72px] z-30 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="wrap flex flex-col gap-3 py-3.5 md:flex-row md:items-center md:justify-between">
          <div
            className="no-scrollbar flex items-center gap-2 overflow-x-auto"
            role="group"
            aria-label={isZh ? "按传统筛选" : "Filter by tradition"}
          >
            <button
              type="button"
              onClick={() => setTradition("all")}
              aria-pressed={tradition === "all"}
              className={`chip shrink-0 ${tradition === "all" ? "chip-active" : ""}`}
            >
              {ui.all}
              <span className="opacity-55">{counts.all}</span>
            </button>
            {Object.entries(TRADITIONS).map(([key, value]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTradition(key)}
                aria-pressed={tradition === key}
                className={`chip shrink-0 ${tradition === key ? "chip-active" : ""}`}
              >
                <span className="font-serif text-[11px]">{value.glyph}</span>
                {value[locale]}
                <span className="opacity-55">{counts[key] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="flex flex-1 items-center gap-2 border border-line bg-surface px-3 py-2 transition focus-within:border-vermilion/70 md:w-[250px]">
              <Search size={13} className="shrink-0 text-ink-3" strokeWidth={1.5} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={ui.searchConcepts}
                aria-label={ui.searchConcepts}
                className="w-full bg-transparent font-sans text-[12px] outline-none placeholder:text-ink-3"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={ui.resetFilters}
                  className="text-ink-3 hover:text-ink"
                >
                  <X size={12} />
                </button>
              ) : null}
            </label>
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
              {filtered.length} / {concepts.length}
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title={ui.noResults}
            hint={
              isZh
                ? "试试繁体字、拼音，或清除筛选条件。"
                : "Try a traditional character, a transliteration, or clear the filters."
            }
            action={
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setQuery("");
                  setTradition("all");
                }}
              >
                {ui.resetFilters}
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((concept) => (
            <ConceptCard
              key={concept.id}
              concept={concept}
              locale={locale}
              index={concepts.indexOf(concept)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
