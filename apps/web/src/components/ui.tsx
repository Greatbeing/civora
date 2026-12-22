import type { ReactNode } from "react";
import type { Locale } from "@/lib/site";
import {
  CLAIM_STATUS,
  CLAIM_TYPES,
  COMPARISON_STATUS,
  EDITORIAL_STATUS,
  REVIEW_LEVELS,
  RIGHTS_STATUS,
  SOURCE_TYPES,
  TRADITIONS,
  UI,
} from "@/lib/site";

export function Eyebrow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}

export function SectionHeading({
  index,
  title,
  description,
  className = "",
}: {
  index?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${className}`}>
      <div>
        {index ? <p className="eyebrow mb-3">{index}</p> : null}
        <h2 className="display text-3xl md:text-[2.6rem]">{title}</h2>
      </div>
      {description ? (
        <p className="max-w-md text-sm leading-relaxed text-ink-3 text-pretty md:text-right">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function TraditionChip({
  tradition,
  locale,
  showGlyph = false,
}: {
  tradition: string;
  locale: Locale;
  showGlyph?: boolean;
}) {
  const item = TRADITIONS[tradition];
  if (!item) return null;
  return (
    <span className="inline-flex items-center gap-1.5 border border-line bg-surface px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2">
      {showGlyph ? <span className="font-serif text-xs text-vermilion">{item.glyph}</span> : null}
      {item[locale]}
    </span>
  );
}

export function StatusBadge({
  status,
  locale,
  tone = "neutral",
}: {
  status: string;
  locale: Locale;
  tone?: "neutral" | "accent" | "celadon";
}) {
  const label = EDITORIAL_STATUS[status]?.[locale] ?? status;
  const color =
    tone === "accent"
      ? "border-vermilion/30 bg-vermilion/[0.06] text-vermilion"
      : tone === "celadon"
        ? "border-celadon/30 bg-celadon/[0.08] text-celadon"
        : "border-line bg-surface-2 text-ink-2";
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] ${color}`}
    >
      <span className="inline-block h-1 w-1 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function ReviewMeter({
  level,
  locale,
  compact = false,
}: {
  level: number;
  locale: Locale;
  compact?: boolean;
}) {
  const label = REVIEW_LEVELS[level]?.[locale] ?? `Level ${level}`;
  return (
    <div className="flex items-center gap-2">
      <span className="flex items-end gap-[3px]" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => (
          <span
            key={index}
            className={`w-[3px] ${
              index <= level
                ? index >= 3
                  ? "bg-vermilion"
                  : "bg-celadon"
                : "bg-line"
            }`}
            style={{ height: 4 + index * 2 }}
          />
        ))}
      </span>
      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
        {compact ? `L${level}` : `${label} · L${level}`}
      </span>
    </div>
  );
}

export function RightsBadge({
  rights,
  locale,
}: {
  rights: string;
  locale: Locale;
}) {
  const label = RIGHTS_STATUS[rights]?.[locale] ?? rights;
  const open =
    rights === "public_domain_verified" || rights === "open_license_verified";
  return (
    <span
      className={`inline-flex border px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] ${
        open
          ? "border-celadon/35 bg-celadon/[0.07] text-celadon"
          : "border-gold/35 bg-gold/[0.06] text-gold"
      }`}
    >
      {label}
    </span>
  );
}

export function ClaimTypeChip({
  type,
  locale,
}: {
  type: string;
  locale: Locale;
}) {
  const label = CLAIM_TYPES[type]?.[locale] ?? type;
  return (
    <span className="inline-flex border border-line bg-paper px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
      {label}
    </span>
  );
}

export function ClaimStatusChip({
  status,
  locale,
}: {
  status: string;
  locale: Locale;
}) {
  const label = CLAIM_STATUS[status]?.[locale] ?? status;
  const accent = status === "debated" || status === "needs_review";
  return (
    <span
      className={`font-mono text-[11px] uppercase tracking-[0.06em] ${
        accent ? "text-vermilion" : "text-celadon"
      }`}
    >
      {label}
    </span>
  );
}

export function ComparisonStatusChip({
  status,
  locale,
}: {
  status: string;
  locale: Locale;
}) {
  const label = COMPARISON_STATUS[status]?.[locale] ?? status;
  return (
    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
      {label}
    </span>
  );
}

export function SourceTypeLabel({
  type,
  locale,
}: {
  type: string;
  locale: Locale;
}) {
  return <>{SOURCE_TYPES[type]?.[locale] ?? type}</>;
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className="prose-editorial prose-copy">{children}</div>;
}

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-line px-6 py-16 text-center">
      <p className="font-serif text-lg text-ink">{title}</p>
      {hint ? <p className="mt-2 max-w-sm text-sm text-ink-3">{hint}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

export function LegalNote({
  locale,
  children,
}: {
  locale: Locale;
  children?: ReactNode;
}) {
  return (
    <div className="border-l-2 border-line pl-4 text-xs leading-relaxed text-ink-3">
      {children ?? UI[locale].localProgress}
    </div>
  );
}
