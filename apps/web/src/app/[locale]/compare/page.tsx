import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, EqualNot, Split } from "lucide-react";

import { ComparisonExplorer, type ExplorerComparison } from "@/components/comparison-explorer";
import {
  comparedLabel,
  comparisonEntries,
  comparisonQuestion,
  comparisonStats,
  comparisonText,
} from "@/lib/comparisons";
import type { Locale } from "@/lib/site";
import { isLocale, localePath } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh ? "对照室 · 相似不是相同" : "Comparison Room · resemblance is not identity",
    description: isZh
      ? "十四份跨传统对照档案。每一份都从相似之处开始，以类比失效之处收束，并给出可核查的来源。"
      : "Fourteen cross-tradition dossiers. Each begins with resemblance and ends with where the analogy fails — with checkable sources.",
    alternates: {
      canonical: `/${locale}/compare`,
      languages: { "zh-Hans": "/zh/compare", en: "/en/compare" },
    },
  };
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const stats = comparisonStats();

  const entries: ExplorerComparison[] = comparisonEntries.map((entry) => {
    const text = comparisonText(entry, locale);
    return {
      id: entry.id,
      href: localePath(locale, `/compare/${entry.id}`),
      ordinal: entry.ordinal,
      title: `${entry.owner.labels[locale]} ↔ ${comparedLabel(entry, locale)}`,
      question: comparisonQuestion(entry, locale),
      compared: comparedLabel(entry, locale),
      owner: entry.owner.id,
      ownerLabel: entry.owner.labels[locale],
      ownerGlyph: entry.owner.labels.original_script ?? entry.owner.labels.zh,
      tradition: entry.owner.tradition.id,
      status: entry.comparison.status,
      counts: {
        similarities: text.similarities.length,
        differences: text.differences.length,
        limits: text.limits.length,
      },
      firstLimit: text.limits[0] ?? "",
    };
  });

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow">02 — {isZh ? "对照室" : "Comparison Room"}</p>
              <h1 className="display mt-5 max-w-2xl text-[clamp(2.7rem,5.4vw,4.8rem)]">
                {isZh ? "相似不是相同。" : "Resemblance is not identity."}
                <span className="mt-2 block text-vermilion">
                  {isZh ? "边界才是知识。" : "The boundary is the knowledge."}
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                {isZh
                  ? "把两个传统里的词放在一起，最容易发生的事不是误解，而是过早的同意。每一份对照档案都必须在相似之后，说明类比在哪里失效。"
                  : "Put two terms from different traditions side by side and the likeliest failure is not misunderstanding — it is premature agreement. Every dossier must say, after the similarities, where the analogy breaks."}
              </p>
            </div>

            <div className="border border-line bg-paper-deep p-5 md:p-6">
              <p className="eyebrow">{isZh ? "阅读方法" : "How to read a dossier"}</p>
              <ol className="mt-4 space-y-3">
                {[
                  [isZh ? "先看相似" : "Start with resemblance", isZh ? "它解释了为什么这个比较值得做。" : "It explains why the comparison is worth making."],
                  [isZh ? "再看差异" : "Then the differences", isZh ? "它解释了两个词为何不能互换。" : "It explains why the two terms cannot be swapped."],
                  [isZh ? "最后读边界" : "End with the limits", isZh ? "它说明这次比较本身会在哪里误导你。" : "It says where the comparison itself will mislead you."],
                ].map(([title, body], index) => (
                  <li key={title} className="grid grid-cols-[18px_1fr] gap-2">
                    <span className="font-mono text-[11px] text-vermilion">0{index + 1}</span>
                    <div>
                      <p className="text-[12.5px] text-ink">{title}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-3">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-line pt-6 sm:grid-cols-4">
            {[
              [stats.dossiers, isZh ? "份对照档案" : "dossiers"],
              [stats.traditions, isZh ? "个传统" : "traditions"],
              [stats.statements, isZh ? "条比较陈述" : "comparative statements"],
              [stats.limits, isZh ? "条类比边界" : "limits of analogy"],
            ].map(([value, label]) => (
              <div key={String(label)}>
                <dd className="font-serif text-[1.9rem] leading-none text-ink">{value}</dd>
                <dt className="mt-2 font-mono text-[11px] uppercase leading-[1.5] tracking-[0.06em] text-ink-3">
                  {label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wrap py-8 md:py-10">
        <ComparisonExplorer locale={locale} entries={entries} />
      </section>

      <section className="border-t border-line bg-paper-deep/50">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div>
              <p className="eyebrow">{isZh ? "为什么单独成室" : "Why a separate room"}</p>
              <h2 className="mt-2 font-serif text-2xl leading-snug text-ink">
                {isZh
                  ? "比较不是图鉴的附属品，而是最容易出错的一步。"
                  : "Comparison is not an appendix to the atlas. It is the step most likely to go wrong."}
              </h2>
              <p className="mt-4 text-[13px] leading-[1.9] text-ink-2">
                {isZh
                  ? "把「空」与「无」、「仁」与「爱」、「道」与 logos 并置，可以制造洞见，也可以制造一种听起来很深的错误。对照室把这一步单独拿出来，要求每份档案同时承担相似、差异与边界。"
                  : "Setting emptiness beside wu, ren beside love, or dao beside logos can produce insight — or a plausible-sounding error. This room isolates that step and requires every dossier to carry similarity, difference and limit together."}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: EqualNot,
                  title: isZh ? "不允许只写相似" : "No similarity-only dossiers",
                  body: isZh
                    ? "每份对照必须至少列出一条「类比的边界」，否则内容校验失败。"
                    : "Every comparison must list at least one limit of analogy; otherwise content validation fails.",
                },
                {
                  icon: Split,
                  title: isZh ? "差异必须可读" : "Difference must be legible",
                  body: isZh
                    ? "差异不是一句「文化不同」，而是具体的论证脉络、实践与制度差别。"
                    : "Difference is not 'culture differs'; it names arguments, practices and institutions.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="border border-line bg-surface p-5">
                    <Icon size={17} className="text-vermilion" strokeWidth={1.4} />
                    <p className="mt-4 font-serif text-[17px] leading-snug">{item.title}</p>
                    <p className="mt-2 text-[12px] leading-[1.8] text-ink-3">{item.body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-[12px] leading-relaxed text-ink-3">
              {isZh
                ? "所有档案均为 L1 有来源草稿，比较状态为「审校中」。边界不被视为免责声明，而是比较结果的一部分。"
                : "All dossiers are L1 sourced drafts marked under review. Limits are not a disclaimer; they are part of the result."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={localePath(locale, "/atlas")} className="btn btn-ghost">
                {isZh ? "回到图鉴" : "Back to the atlas"}
                <ArrowUpRight size={12} strokeWidth={1.6} />
              </Link>
              <Link href={localePath(locale, "/bridge")} className="btn btn-primary">
                {isZh ? "用问题检验它" : "Test it with a question"}
                <ArrowRight size={13} strokeWidth={1.6} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
