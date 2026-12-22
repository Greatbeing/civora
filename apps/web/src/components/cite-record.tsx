"use client";

import { Check, ChevronDown, Copy, Download } from "lucide-react";
import { useMemo, useState } from "react";
import type { Locale } from "@/lib/site";
import { UI } from "@/lib/site";
import { buildCitations, type CitationFormat } from "@/lib/citation";

export function CiteRecord({
  locale,
  id,
  title,
  url,
  version,
  kindLabel,
}: {
  locale: Locale;
  id: string;
  title: string;
  url: string;
  version: string;
  kindLabel: string;
}) {
  const ui = UI[locale];
  const isZh = locale === "zh";
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<CitationFormat>("chicago");
  const [copied, setCopied] = useState<CitationFormat | null>(null);

  const citations = useMemo(
    () => buildCitations({ id, title, url, version, kindLabel }),
    [id, kindLabel, title, url, version],
  );

  async function copy(value: CitationFormat) {
    try {
      await navigator.clipboard.writeText(citations[value]);
      setCopied(value);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  }

  function download() {
    const blob = new Blob([citations.bibtex], { type: "application/x-bibtex;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `${id}.bib`;
    anchor.click();
    URL.revokeObjectURL(href);
  }

  const labels: Record<CitationFormat, string> = {
    chicago: isZh ? "引注" : "Chicago",
    bibtex: "BibTeX",
    url: isZh ? "链接" : "Link",
  };

  return (
    <div className="border border-line bg-surface">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span>
          <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
            {isZh ? "引用" : "Cite"}
          </span>
          <span className="mt-0.5 block font-serif text-[13px] text-ink">
            {isZh ? "引用这条记录" : "Cite this record"}
          </span>
        </span>
        <ChevronDown
          size={13}
          strokeWidth={1.6}
          className={`shrink-0 text-ink-3 transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div className="border-t border-line px-4 py-3">
          <div className="flex flex-wrap items-center gap-1">
            {(["chicago", "bibtex", "url"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setFormat(value)}
                aria-pressed={format === value}
                className={`border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.06em] transition ${
                  format === value
                    ? "border-ink bg-ink text-paper"
                    : "border-line text-ink-3 hover:border-line-strong hover:text-ink"
                }`}
              >
                {labels[value]}
              </button>
            ))}
          </div>

          <pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap break-words border border-line bg-paper p-2.5 font-mono text-[11px] leading-[1.7] text-ink-2">
            {citations[format]}
          </pre>

          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void copy(format)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition hover:text-vermilion"
            >
              {copied === format ? (
                <Check size={10} strokeWidth={2} className="text-celadon" />
              ) : (
                <Copy size={10} strokeWidth={1.6} />
              )}
              {copied === format ? ui.copied : ui.copy}
            </button>
            {format === "bibtex" ? (
              <button
                type="button"
                onClick={download}
                className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-ink"
              >
                <Download size={10} strokeWidth={1.6} />
                .bib
              </button>
            ) : (
              <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                {version}
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
