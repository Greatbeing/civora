import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { AtlasExplorer } from "@/components/atlas-explorer";
import { concepts } from "@ewc/content";
import type { Locale } from "@/lib/site";
import { UI, isLocale, localePath } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh ? "文明图鉴" : "Civilization Atlas",
    description: isZh
      ? "12 条经编校的概念记录：原文、来源、权利状态、解释分歧与比较的边界。"
      : "Twelve editorially staged concept records with primary passages, sources, rights, interpretive disputes and explicit limits of comparison.",
    alternates: {
      canonical: `/${locale}/atlas`,
      languages: { "zh-Hans": "/zh/atlas", en: "/en/atlas" },
    },
  };
}

export default async function AtlasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const ui = UI[locale];

  const sourceCount = concepts.reduce(
    (total, concept) => total + concept.source_references.length,
    0,
  );
  const comparisonCount = concepts.reduce(
    (total, concept) => total + concept.comparisons.length,
    0,
  );

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap pb-12 pt-12 md:pb-16 md:pt-16">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="eyebrow">01 — {isZh ? "文明图鉴" : "Civilization Atlas"}</p>
              <h1 className="display mt-5 max-w-2xl text-[clamp(2.6rem,5.4vw,4.6rem)]">
                {isZh ? "概念，不被压成标签。" : "Concepts, not labels."}
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                {isZh
                  ? "每一个条目都从一个可定位的文本出发，保留它的历史层次、解释分歧与未完成之处。我们不把「仁」等同于「爱」，也不把「空」等同于「无」。"
                  : "Each record begins from a locatable text and preserves its historical layers, interpretive disputes and unfinished edges. We do not equate ren with love, or emptiness with nothingness."}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                [String(concepts.length), isZh ? "概念记录" : "concept records"],
                [String(sourceCount), isZh ? "来源条目" : "source entries"],
                [String(comparisonCount), isZh ? "比较记录" : "comparisons"],
                ["L1", isZh ? "当前最高编校层级" : "highest current review level"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-serif text-[2rem] leading-none">{value}</dt>
                  <dd className="mt-2 font-mono text-[11px] uppercase leading-[1.6] tracking-[0.08em] text-ink-3">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="wrap py-8 md:py-10">
        <AtlasExplorer concepts={concepts} locale={locale} />

        <div className="mt-12 grid gap-6 border-t border-line pt-8 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="font-serif text-lg">
              {isZh ? "看到错误，或者另一种读法？" : "Found an error, or another reading?"}
            </p>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink-3">
              {isZh
                ? "每一条记录都接受带证据的纠错与译注。提交不会自动发布，而是进入人工审校并保留决定历史。"
                : "Every record accepts evidence-bearing corrections and translation notes. Submissions are never auto-published; they enter human review with a preserved decision history."}
            </p>
          </div>
          <Link href={localePath(locale, "/dialogue")} className="btn btn-ghost shrink-0">
            {isZh ? "提交一条贡献" : "Contribute evidence"}
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </Link>
        </div>

        <p className="mt-6 font-mono text-[11px] uppercase leading-relaxed tracking-[0.08em] text-ink-3">
          {ui.localProgress} · {isZh ? "内容许可 CC BY 4.0" : "Content licence CC BY 4.0"}
        </p>
      </section>
    </>
  );
}
