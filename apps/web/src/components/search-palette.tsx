"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/site";
import { UI } from "@/lib/site";
import type { SearchItem } from "@/lib/search";

export function SearchPalette({
  open,
  onClose,
  locale,
  items,
}: {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  items: SearchItem[];
}) {
  const ui = UI[locale];
  const isZh = locale === "zh";
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items.slice(0, 8);
    const scored = items
      .map((item) => {
        const title = item.title.toLowerCase();
        const subtitle = item.subtitle.toLowerCase();
        let score = 0;
        if (title === normalized || item.keywords.includes(normalized)) score += 2;
        if (title.startsWith(normalized)) score += 3;
        if (title.includes(normalized)) score += 2;
        if (subtitle.includes(normalized)) score += 1;
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((left, right) => right.score - left.score);
    return scored.slice(0, 12).map((entry) => entry.item);
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setCursor(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setCursor((value) => Math.min(value + 1, Math.max(results.length - 1, 0)));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setCursor((value) => Math.max(value - 1, 0));
      }
      if (event.key === "Enter" && results[cursor]) {
        event.preventDefault();
        router.push(results[cursor].href);
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cursor, onClose, open, results, router]);

  if (!open) return null;

  const kindLabel = (kind: SearchItem["kind"]) =>
    kind === "concept"
      ? ui.concepts
      : kind === "question"
        ? ui.questions
        : kind === "path"
          ? ui.paths
          : kind === "comparison"
            ? ui.comparisons
            : ui.pages;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-ink/40 px-4 pt-[9vh] backdrop-blur-[4px] animate-fade"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.search}
        className="w-full max-w-[640px] border border-line-strong bg-surface shadow-[0_40px_120px_-30px_rgba(20,16,8,0.5)]"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3 transition focus-within:border-vermilion/60">
          <Search size={16} className="shrink-0 text-ink-3" strokeWidth={1.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setCursor(0);
            }}
            type="search"
            placeholder={ui.searchPlaceholder}
            aria-label={ui.search}
            className="w-full bg-transparent py-1 font-sans text-sm text-ink outline-none placeholder:text-ink-3"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className="flex h-7 w-7 shrink-0 items-center justify-center border border-line text-ink-3 transition hover:border-line-strong hover:text-ink"
          >
            <X size={13} strokeWidth={1.6} className="sm:hidden" />
            <span className="hidden font-mono text-[11px] sm:inline">ESC</span>
          </button>
        </div>

        <div className="max-h-[52vh] overflow-y-auto py-2">
          {results.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-ink-3">
              {ui.searchEmpty}
            </p>
          ) : (
            <ul role="listbox" aria-label={ui.search}>
              {results.map((item, index) => (
                <li key={`${item.kind}-${item.id}`} role="option" aria-selected={index === cursor}>
                  <button
                    type="button"
                    onMouseEnter={() => setCursor(index)}
                    onClick={() => {
                      router.push(item.href);
                      onClose();
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition ${
                      index === cursor ? "bg-surface-2" : "hover:bg-surface-2/60"
                    }`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-line bg-paper font-serif text-sm text-vermilion">
                      {item.glyph ?? "·"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-serif text-[15px] text-ink">
                        {item.title}
                      </span>
                      <span className="block truncate text-[11px] text-ink-3">
                        {item.subtitle}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                      {kindLabel(item.kind)}
                    </span>
                    <ArrowUpRight
                      size={13}
                      className="shrink-0 text-ink-3"
                      strokeWidth={1.5}
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2">
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 sm:inline">
            ↑ ↓ · ENTER · ESC
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 sm:hidden">
            {isZh ? "点按结果打开" : "Tap a result"}
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 sm:inline">
            {ui.searchHint}
          </span>
        </div>
      </div>
    </div>
  );
}
