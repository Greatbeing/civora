import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock3, Route } from "lucide-react";

import { learningPaths } from "@ewc/content";
import type { Locale } from "@/lib/site";
import { TRADITIONS, UI, isLocale, localePath } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh ? "学习路径 · 三条有入口的路线" : "Learning paths · three routes with an entrance",
    description: isZh
      ? "以问题而非章节组织的引导路径：入门前先答一问，读四站记录，离开前再判断一次。"
      : "Guided routes organised by question rather than chapter: answer before you start, read four records, judge again at the end.",
    alternates: {
      canonical: `/${locale}/paths`,
      languages: { "zh-Hans": "/zh/paths", en: "/en/paths" },
    },
  };
}

export default async function PathsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const ui = UI[locale];

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="eyebrow">04 — {ui.paths}</p>
              <h1 className="display mt-5 max-w-2xl text-[clamp(2.6rem,5vw,4.4rem)]">
                {isZh ? "先有问题，再有路线。" : "A question first, then a route."}
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                {isZh
                  ? "每条路径二十到三十分钟，四站记录，两个判断题。入场问题不计分，只为让你看见自己原来的假设；离场问题用来对照。"
                  : "Each path runs twenty to thirty minutes: four records and two judgement questions. The opening question is unscored — it shows you your starting assumption. The closing one lets you compare."}
              </p>
            </div>
            <div className="border border-line bg-paper-deep p-5">
              <p className="eyebrow">{isZh ? "方法说明" : "Method note"}</p>
              <p className="mt-2 text-[12px] leading-[1.85] text-ink-3">
                {isZh
                  ? "路径不是课程，也不授予资格。判断题是未经验证的试点工具，不能作为学习评估。所有路径状态为「审校中」，审校级别 L1–L2。"
                  : "Paths are not courses and confer no credential. The questions are unvalidated pilot instruments, not learning assessments. Every path is marked under review at L1–L2."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-10 md:py-12">
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {learningPaths.map((path, index) => {
            const tradition = TRADITIONS[path.tradition.id]?.[locale] ?? path.tradition.name;
            return (
              <article
                key={path.id}
                className="group relative flex flex-col border border-line bg-surface p-5 transition hover:border-line-strong md:p-6"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-2 font-serif text-[4.5rem] leading-none text-ink/[0.045]"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="chip chip-active">{tradition}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    <Clock3 size={9} strokeWidth={1.6} />
                    {path.duration_minutes} {ui.minutes}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    <Route size={9} strokeWidth={1.6} />
                    {path.steps.length} {ui.steps}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-[20px] leading-[1.35] text-ink">
                  <Link href={localePath(locale, `/paths/${path.id}`)} className="hover:text-vermilion">
                    {isZh ? path.title_zh : path.title_en}
                  </Link>
                </h2>
                <p className="mt-2.5 max-w-lg text-[12.5px] leading-[1.85] text-ink-2">
                  {isZh ? path.subtitle_zh : path.subtitle_en}
                </p>

                <ul className="mt-5 space-y-2 border-t border-line pt-4">
                  {(isZh ? path.objectives_zh : path.objectives_en).slice(0, 3).map((objective) => (
                    <li key={objective} className="grid grid-cols-[12px_1fr] gap-2 text-[12px] leading-relaxed text-ink-2">
                      <span className="mt-2 h-px w-2 bg-vermilion" />
                      {objective}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                    {ui.underReview} · L{path.editorial.review_level}
                  </span>
                  <Link
                    href={localePath(locale, `/paths/${path.id}`)}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition group-hover:text-vermilion"
                  >
                    {ui.startPath}
                    <ArrowUpRight size={11} strokeWidth={1.6} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 flex flex-col gap-4 border border-line bg-paper-deep px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] leading-relaxed text-ink-3">
            {isZh
              ? "没有找到合适的入口？向导向你解释一个具体问题，并给出可读的原文位置。"
              : "No suitable entrance? The guide will explain a specific question and point you to a readable passage."}
          </p>
          <Link
            href={localePath(locale, "/bridge")}
            className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 hover:text-vermilion"
          >
            {isZh ? "换一种方式开始" : "Start another way"}
            <ArrowUpRight size={11} strokeWidth={1.6} />
          </Link>
        </div>
      </section>
    </>
  );
}
