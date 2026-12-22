import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock3, Route, ShieldAlert } from "lucide-react";

import { PathRunner, type RunnerStep } from "@/components/path-runner";
import { StatusBadge } from "@/components/ui";
import { concepts, learningPaths } from "@ewc/content";
import type { Locale } from "@/lib/site";
import { localiseReviewer } from "@/lib/editorial-zh";
import { TRADITIONS, UI, formatDate, isLocale, localePath } from "@/lib/site";

export function generateStaticParams() {
  return learningPaths.map((path) => ({ id: path.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const path = learningPaths.find((item) => item.id === id);
  if (!path) return { title: "Path not found" };
  const title = locale === "zh" ? path.title_zh : path.title_en;
  const description = locale === "zh" ? path.subtitle_zh : path.subtitle_en;
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/paths/${path.id}`,
      languages: {
        "zh-Hans": `/zh/paths/${path.id}`,
        en: `/en/paths/${path.id}`,
      },
    },
    openGraph: { title, description, type: "article" },
  };
}

export default async function PathPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const ui = UI[locale];

  const index = learningPaths.findIndex((item) => item.id === id);
  const path = learningPaths[index];
  if (!path) notFound();

  const tradition = TRADITIONS[path.tradition.id]?.[locale] ?? path.tradition.name;
  const objectives = isZh ? path.objectives_zh : path.objectives_en;

  const steps: RunnerStep[] = path.steps.map((step) => {
    const concept = concepts.find((item) => item.id === step.concept_id);
    return {
      id: step.id,
      conceptId: step.concept_id,
      conceptLabel: concept
        ? isZh
          ? concept.labels.zh
          : concept.labels.en
        : step.concept_id,
      title: isZh ? step.title_zh : step.title_en,
      prompt: isZh ? step.prompt_zh : step.prompt_en,
      href: localePath(locale, `/atlas/${step.concept_id}`),
    };
  });

  const before = {
    prompt: isZh ? path.before_question.prompt_zh : path.before_question.prompt_en,
    options: path.before_question.options.map((option) => ({
      id: option.id,
      text: isZh ? option.zh : option.en,
    })),
    answerId: path.before_question.answer_id,
    explanation: isZh
      ? path.before_question.explanation_zh
      : path.before_question.explanation_en,
  };
  const after = {
    prompt: isZh ? path.after_question.prompt_zh : path.after_question.prompt_en,
    options: path.after_question.options.map((option) => ({
      id: option.id,
      text: isZh ? option.zh : option.en,
    })),
    answerId: path.after_question.answer_id,
    explanation: isZh
      ? path.after_question.explanation_zh
      : path.after_question.explanation_en,
  };

  const next = learningPaths[(index + 1) % learningPaths.length];
  const nextPath =
    next && next.id !== path.id
      ? {
          title: isZh ? next.title_zh : next.title_en,
          href: localePath(locale, `/paths/${next.id}`),
        }
      : undefined;

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-8 md:py-12">
          <Link
            href={localePath(locale, "/paths")}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
          >
            <ArrowLeft size={10} strokeWidth={1.6} />
            {ui.paths}
          </Link>

          <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-active">{tradition}</span>
                <StatusBadge status={path.editorial.status} locale={locale} />
              </div>
              <h1 className="display mt-4 max-w-2xl text-[clamp(2.2rem,4.4vw,3.7rem)]">
                {isZh ? path.title_zh : path.title_en}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                {isZh ? path.subtitle_zh : path.subtitle_en}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 size={10} strokeWidth={1.6} />
                  {path.duration_minutes} {ui.minutes}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Route size={10} strokeWidth={1.6} />
                  {steps.length} {ui.steps}
                </span>
                <span>
                  {ui.reviewLevel} L{path.editorial.review_level}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-celadon" />
                  {ui.localProgress}
                </span>
              </div>
            </div>

            <div className="border border-line bg-surface">
              <div className="border-b border-line px-5 py-3">
                <p className="eyebrow">{isZh ? "读完之后" : "By the end"}</p>
              </div>
              <ul className="space-y-3 px-5 py-4">
                {objectives.map((objective, objectiveIndex) => (
                  <li key={objective} className="grid grid-cols-[16px_1fr] gap-2 text-[12px] leading-[1.75] text-ink-2">
                    <span className="font-mono text-[11px] text-vermilion">
                      {String(objectiveIndex + 1).padStart(2, "0")}
                    </span>
                    {objective}
                  </li>
                ))}
              </ul>
              <div className="border-t border-line px-5 py-3">
                <p className="text-[11px] leading-relaxed text-ink-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                    {isZh ? "适合" : "For"}
                  </span>
                  <br />
                  {isZh ? path.audience_zh : path.audience_en}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-8 md:py-10">
        <PathRunner
          locale={locale}
          pathId={path.id}
          steps={steps}
          before={before}
          after={after}
          nextPath={nextPath}
        />
      </section>

      <section className="border-t border-line bg-paper-deep/50">
        <div className="wrap grid gap-6 py-10 md:grid-cols-2 md:py-12">
          <div>
            <p className="eyebrow flex items-center gap-1.5">
              <ShieldAlert size={11} strokeWidth={1.6} />
              {ui.limitations}
            </p>
            <ul className="mt-3 space-y-2.5">
              {(isZh ? path.editorial.limitations_zh ?? path.editorial.limitations : path.editorial.limitations)?.map((limitation) => (
                <li key={localiseReviewer(locale, limitation)} className="border-l-2 border-line pl-3 text-[12px] leading-[1.85] text-ink-2">
                  {localiseReviewer(locale, limitation)}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] leading-relaxed text-ink-3">
              {isZh ? "最后审校" : "Last reviewed"} ·{" "}
              {path.editorial.last_reviewed_at
                ? formatDate(locale, path.editorial.last_reviewed_at)
                : ui.underReview}
              {" · "}
              {path.editorial.reviewers?.map((reviewer) => localiseReviewer(locale, reviewer)).join(locale === "zh" ? "、" : ", ") ?? localiseReviewer(locale, "Project editorial desk")}
            </p>
          </div>

          <div className="border border-line bg-surface p-5">
            <p className="eyebrow">{isZh ? "继续" : "Continue"}</p>
            <p className="mt-2 font-serif text-lg leading-snug">
              {isZh
                ? "这条路径只覆盖一个问题的四个侧面。换一条路径，看看同一批概念如何被另一条传统重新组织。"
                : "This path covers four sides of one question. Take another and see the same concepts reorganised by a different tradition."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={localePath(locale, "/paths")} className="btn btn-ghost">
                {isZh ? "全部路径" : "All paths"}
                <ArrowUpRight size={12} strokeWidth={1.6} />
              </Link>
              <Link href={localePath(locale, "/bridge")} className="btn btn-primary">
                {ui.ask}
                <ArrowUpRight size={12} strokeWidth={1.6} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
