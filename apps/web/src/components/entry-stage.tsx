"use client";

import { ArrowDown, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import type { Locale } from "@/lib/site";
import { localePath } from "@/lib/site";

type Stat = [string, string];

type EntryPreview = {
  glyph: string;
  zh: string;
  en: string;
  transliteration: string;
  sources: number;
  level: string;
};

type EntryCopy = {
  eyebrow: string;
  h1a: string;
  h1b: string;
  sub: string;
  atlas: string;
  bridge: string;
  scroll: string;
  corpusLabel: string;
};

type EntryStageProps = {
  locale: Locale;
  stats: Stat[];
  preview: EntryPreview;
  previewHref: string;
  copy: EntryCopy;
  corpora: string[];
  corpusMeta: string;
  inkSrc: string;
  primaryHref: string;
};

/* ------------------------------------------------------------------ drawing */

/**
 * A one-point perspective of the cloister. The same square path is repeated
 * toward the vanishing point; the top-right corner of every frame stays open,
 * exactly like the mark. One line enters, the courtyard recedes, the source
 * waits at the end.
 */
function CloisterCorridor() {
  const vanishing = { x: 400, y: 500 };
  const frames = [
    { w: 760, h: 940, gap: 118 },
    { w: 622, h: 768, gap: 82 },
    { w: 505, h: 624, gap: 55 },
    { w: 408, h: 504, gap: 36 },
    { w: 328, h: 405, gap: 22 },
    { w: 263, h: 325, gap: 13 },
    { w: 210, h: 259, gap: 7 },
    { w: 167, h: 206, gap: 3 },
    { w: 132, h: 163, gap: 0 },
    { w: 102, h: 126, gap: 0 },
  ];

  return (
    <svg
      viewBox="0 0 800 1000"
      preserveAspectRatio="xMidYMid slice"
      className="entry-corridor"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="entry-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--vermilion)" stopOpacity="0.26" />
          <stop offset="38%" stopColor="var(--vermilion)" stopOpacity="0.08" />
          <stop offset="100%" stopColor="var(--vermilion)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="entry-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ink)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--ink)" stopOpacity="0.07" />
        </linearGradient>
        <linearGradient id="entry-ceiling" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--ink)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="var(--ink)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="entry-gate-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--vermilion)" />
          <stop offset="100%" stopColor="var(--vermilion-soft)" />
        </linearGradient>
        <filter
          id="entry-wobble"
          x="-4%"
          y="-4%"
          width="108%"
          height="108%"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.02"
            numOctaves="2"
            seed="11"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>

      <g className="entry-corridor__parallax">
        <rect x="0" y="0" width="800" height="500" fill="url(#entry-ceiling)" />
        <rect x="0" y="500" width="800" height="500" fill="url(#entry-floor)" />

        {/* the four drafting lines that carry the perspective */}
        <g className="entry-corridor__guides" stroke="var(--line-strong)" strokeWidth="1.1" opacity="0.26">
          <line x1="0" y1="0" x2={vanishing.x} y2={vanishing.y} />
          <line x1="800" y1="0" x2={vanishing.x} y2={vanishing.y} />
          <line x1="0" y1="1000" x2={vanishing.x} y2={vanishing.y} />
          <line x1="800" y1="1000" x2={vanishing.x} y2={vanishing.y} />
        </g>

        {/* nested, open-cornered frames, nearest first */}
        <g
          fill="none"
          stroke="var(--ink-2)"
          strokeLinecap="square"
          strokeLinejoin="miter"
          vectorEffect="non-scaling-stroke"
          filter="url(#entry-wobble)"
        >
          {frames.map((frame, index) => {
            const x = vanishing.x - frame.w / 2;
            const y = vanishing.y - frame.h / 2;
            const path = `M ${x + frame.w - frame.gap} ${y} H ${x} V ${
              y + frame.h
            } H ${x + frame.w} V ${y + frame.gap}`;
            return (
              <path
                key={frame.w}
                d={path}
                pathLength={1}
                className="entry-corridor__frame"
                style={{ animationDelay: `${120 + index * 88}ms` }}
                strokeWidth={index < 3 ? 1.6 : 1.2}
                opacity={index < 3 ? 0.92 : index < 6 ? 0.68 : 0.46}
              />
            );
          })}
        </g>

        {/* the threshold: the one opening in the outermost frame */}
        <path
          d={`M ${20 + 760 - 118} 30 L ${20 + 760} ${30 + 118}`}
          fill="none"
          stroke="var(--vermilion)"
          strokeWidth="1.4"
          strokeLinecap="square"
          opacity="0.58"
          pathLength={1}
          className="entry-corridor__threshold"
        />

        {/* a fine horizon, so the corridor has a floor to stand on */}
        <line
          x1="0"
          y1={vanishing.y + 2}
          x2="800"
          y2={vanishing.y + 2}
          stroke="var(--line-strong)"
          strokeWidth="1"
          opacity="0.42"
          vectorEffect="non-scaling-stroke"
        />

        {/* the light at the end of the walk */}
        <circle
          cx={vanishing.x}
          cy={vanishing.y}
          r="216"
          fill="url(#entry-glow)"
          className="entry-corridor__glow"
        />
        <rect
          x={vanishing.x - 32}
          y={vanishing.y - 42}
          width="64"
          height="84"
          fill="url(#entry-gate-fill)"
          className="entry-corridor__gate"
        />
        <rect
          x={vanishing.x - 32}
          y={vanishing.y + 42}
          width="64"
          height="88"
          fill="url(#entry-glow)"
          opacity="0.38"
          className="entry-corridor__gate"
        />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------- stage */

export function EntryStage({
  locale,
  stats,
  preview,
  previewHref,
  copy,
  corpora,
  corpusMeta,
  inkSrc,
  primaryHref,
}: EntryStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isZh = locale === "zh";
  const bridgeHref = localePath(locale, "/bridge");

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let frame = 0;
    const onPointerMove = (event: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const rect = node.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        node.style.setProperty("--entry-px", x.toFixed(3));
        node.style.setProperty("--entry-py", y.toFixed(3));
      });
    };

    node.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      node.removeEventListener("pointermove", onPointerMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="entry relative isolate overflow-hidden border-b border-line"
      data-locale={locale}
    >
      <div className="entry-light" aria-hidden="true" />
      <svg
        viewBox="4 4 88 88"
        className="entry-watermark"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M84 12 H12 V84 H84 V28 H28 V68 H68 V48 H48"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="square"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="entry-grid wrap">
        <figure className="entry-portal">
          <div className="entry-portal__frame" aria-hidden="true">
            <div className="entry-portal__inner">
              <div
                className="entry-portal__ink"
                style={{
                  backgroundImage: `url(${inkSrc})`,
                }}
                aria-hidden="true"
              />
              <CloisterCorridor />
            </div>
          </div>

          <figcaption className="entry-caption">
            <Link href={previewHref} className="entry-caption__record">
              <span className="entry-caption__glyph" aria-hidden="true">
                {preview.glyph}
              </span>
              <span className="entry-caption__name">{preview.en}</span>
              <ArrowUpRight
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="entry-caption__arrow"
              />
            </Link>
            <span className="entry-caption__meta">
              {preview.transliteration} · {preview.sources}{" "}
              {isZh ? "条来源" : "sources"} · {preview.level}
            </span>
          </figcaption>
        </figure>

        <div className="entry-copy">
          <div className="entry-eyebrow">
            <span className="entry-dot" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </div>

          <h1 className="entry-title display">
            <span className="entry-line">
              <span>{copy.h1a}</span>
            </span>
            <span className="entry-line entry-line--accent">
              <span>{copy.h1b}</span>
            </span>
          </h1>

          <p className="entry-sub">{copy.sub}</p>

          <div className="entry-actions">
            <Link href={primaryHref} className="btn btn-accent entry-cta">
              {copy.atlas}
              <ArrowRight size={15} strokeWidth={1.6} />
            </Link>
            <Link href={bridgeHref} className="btn btn-ghost">
              {copy.bridge}
              <Sparkles size={14} strokeWidth={1.5} />
            </Link>
          </div>

          <dl className="entry-stats">
            {stats.map(([value, label]) => (
              <div key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>

          <a href="#after-entry" className="entry-scroll">
            <span className="entry-scroll__line" aria-hidden="true" />
            <span>{copy.scroll}</span>
            <ArrowDown size={12} strokeWidth={1.4} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="entry-corpus">
        <div className="wrap">
          <p className="entry-corpus__label">{copy.corpusLabel}</p>
          <div className="entry-corpus__meta">
            {corpora.map((corpus, index) => (
              <span key={corpus} className="entry-corpus__item">
                {index > 0 ? (
                  <span className="entry-corpus__slash" aria-hidden="true">
                    /
                  </span>
                ) : null}
                {corpus}
              </span>
            ))}
            <span className="entry-corpus__count">{corpusMeta}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
