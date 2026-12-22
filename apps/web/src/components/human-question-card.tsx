import { ArrowUpRight, Clock3 } from "lucide-react";
import Link from "next/link";

import { getConcept } from "@ewc/content";
import type { HumanQuestion } from "@ewc/content-schema";
import type { Locale } from "@/lib/site";
import { localePath } from "@/lib/site";

export function HumanQuestionCard({
  question,
  locale,
  featured = false,
}: {
  question: HumanQuestion;
  locale: Locale;
  featured?: boolean;
}) {
  const isZh = locale === "zh";
  const concepts = question.sections
    .map((section) => getConcept(section.concept_id))
    .filter((concept): concept is NonNullable<typeof concept> => Boolean(concept));

  return (
    <Link
      href={localePath(locale, `/questions/${question.slug}`)}
      className={`group relative flex flex-col justify-between overflow-hidden border border-line transition hover:border-vermilion/50 ${
        featured
          ? "min-h-[360px] bg-ink p-7 text-paper md:p-10"
          : "min-h-[280px] bg-surface p-6 md:p-7"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-3 -top-10 select-none font-serif leading-none ${
          featured
            ? "text-[13rem] text-paper/[0.055] md:text-[18rem]"
            : "text-[9rem] text-ink/[0.045]"
        }`}
      >
        {String(question.number).padStart(2, "0")}
      </span>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <p
          className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
            featured ? "text-paper/80" : "text-ink-3"
          }`}
        >
          {isZh ? "人间问题" : "A human question"} · Q
          {String(question.number).padStart(2, "0")}
        </p>
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] ${
            featured ? "text-paper/80" : "text-ink-3"
          }`}
        >
          <Clock3 size={11} strokeWidth={1.5} />
          {question.reading_minutes} {isZh ? "分钟" : "min"}
        </span>
      </div>

      <div className="relative z-10 mt-12 max-w-2xl">
        <h3
          className={`font-serif leading-[1.18] text-balance ${
            featured
              ? "text-[clamp(2.2rem,4vw,3.6rem)]"
              : "text-[clamp(1.6rem,2.4vw,2rem)]"
          }`}
        >
          {isZh ? question.question_zh : question.question_en}
        </h3>
        <p
          className={`mt-4 max-w-xl text-[13px] leading-[1.85] ${
            featured ? "text-paper/80" : "text-ink-2"
          }`}
        >
          {isZh ? question.standfirst_zh : question.standfirst_en}
        </p>
      </div>

      <div
        className={`relative z-10 mt-8 flex flex-wrap items-end justify-between gap-4 border-t pt-4 ${
          featured ? "border-paper/15" : "border-line"
        }`}
      >
        <div className="flex flex-wrap gap-2">
          {concepts.map((concept) => (
            <span
              key={concept.id}
              className={`border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.06em] ${
                featured
                  ? "border-paper/20 text-paper/80"
                  : "border-line bg-paper text-ink-3"
              }`}
            >
              {concept.labels[locale]}
            </span>
          ))}
        </div>
        <span
          className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] ${
            featured
              ? "text-paper/80 transition group-hover:text-paper"
              : "text-ink-3 transition group-hover:text-vermilion"
          }`}
        >
          {isZh ? "开始阅读" : "Begin reading"}
          <ArrowUpRight size={12} strokeWidth={1.5} />
        </span>
      </div>
    </Link>
  );
}
