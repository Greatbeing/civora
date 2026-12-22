import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Quote, ScanSearch, ShieldAlert } from "lucide-react";

import { GuideConsole } from "@/components/guide-console";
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
    title: isZh ? "思想桥 · 有来源的提问" : "Thought Bridge · ask with provenance",
    description: isZh
      ? "一个只依据已收录、可追溯记录作答的双语向导。显示引文、检索轨迹与不确定性；证据不足时明确拒答。"
      : "A bilingual guide that answers only from curated, traceable records — with citations, retrieval traces and explicit abstention.",
    alternates: {
      canonical: `/${locale}/bridge`,
      languages: { "zh-Hans": "/zh/bridge", en: "/en/bridge" },
    },
  };
}

export default async function BridgePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const ui = UI[locale];

  const suggestionConcepts = ["concept-ren", "concept-dao", "concept-kong", "concept-wuwei"].flatMap(
    (id) => {
      const concept = concepts.find((item) => item.id === id);
      return concept ? [concept] : [];
    },
  );
  const suggestions = suggestionConcepts.flatMap((concept) =>
    (concept.questions ?? []).slice(0, 1).map((item) => (isZh ? item.zh : item.en)),
  );
  const extra = isZh
    ? ["仁和礼是什么关系？", "空和道家的无有什么区别？"]
    : ["How are ren and li related?", "Is emptiness the same as Daoist wu?"];
  const allSuggestions = [...suggestions, ...extra].slice(0, 6);

  const sourceCount = concepts.reduce(
    (total, concept) => total + concept.source_references.length,
    0,
  );

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="eyebrow">03 — {isZh ? "思想桥" : "Thought Bridge"}</p>
              <h1 className="display mt-5 max-w-2xl text-[clamp(2.6rem,5vw,4.4rem)]">
                {isZh ? "问一个有来处的问题。" : "Ask a question with a provenance."}
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                {isZh
                  ? "向导不会自由生成知识。它只检索本项目已收录的 12 条记录，把释义、原文、解释与比较组织成一条可检查的回答，并标出每一处引文。"
                  : "The guide does not generate knowledge freely. It retrieves from the twelve curated records, composes definitions, passages, interpretations and comparisons into a checkable answer, and marks every citation."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {[
                [isZh ? "12 条记录" : "12 records", "bg-surface"],
                [`${sourceCount} ${isZh ? "来源" : "sources"}`, "bg-surface"],
                [ui.modelNone, "bg-celadon/10 text-celadon border-celadon/30"],
              ].map(([label, className]) => (
                <span
                  key={label}
                  className={`inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] ${className}`}
                >
                  <span className="h-1 w-1 rounded-full bg-current opacity-60" />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-8 md:py-10">
        <GuideConsole
          locale={locale}
          suggestions={allSuggestions}
          corpusStats={{ concepts: concepts.length, sources: sourceCount, checks: 30 }}
        />
      </section>

      <section className="border-t border-line bg-paper-deep/50">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Quote,
                zh: "引文，而不是断言",
                en: "Citations, not assertions",
                zhBody:
                  "每段回答中的引文都绑定来源 ID；来源台账给出作者、版本、定位与权利状态。",
                enBody:
                  "Every quotation binds to a source ID; the ledger gives author, edition, locator and rights status.",
              },
              {
                icon: ScanSearch,
                zh: "轨迹，而不是黑箱",
                en: "A trace, not a black box",
                zhBody:
                  "展开检索轨迹可以看到命中了哪些记录、得分与是否直接命中概念。",
                enBody:
                  "Expand the retrieval trace to see which records matched, their scores and whether the concept was directly named.",
              },
              {
                icon: ShieldAlert,
                zh: "拒答，而不是猜测",
                en: "Abstention, not guessing",
                zhBody:
                  "超出语料、涉及文明排序或证据不足时，向导会明确说「无法回答」。",
                enBody:
                  "Out-of-corpus questions, civilizational rankings and insufficient evidence trigger an explicit refusal.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.en} className="border border-line bg-surface p-5">
                  <Icon size={17} className="text-vermilion" strokeWidth={1.4} />
                  <p className="mt-4 font-serif text-lg">{isZh ? item.zh : item.en}</p>
                  <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-3">
                    {isZh ? item.zhBody : item.enBody}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-4 border border-line bg-surface px-5 py-4 md:flex-row md:items-center md:justify-between">
            <p className="max-w-2xl text-[12px] leading-relaxed text-ink-3">
              {isZh
                ? "评测说明：30 个内部接地检查覆盖定义、比较、常见误读、引用完整性与 7 类拒答情境。它不是学术质量评估，也不替代专家审校。"
                : "Evaluation note: thirty internal grounding checks cover definitions, comparisons, common misreadings, citation integrity and seven abstention scenarios. This is not a scholarly quality assessment and does not replace specialist review."}
            </p>
            <Link
              href={localePath(locale, "/developers")}
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition hover:text-vermilion"
            >
              {isZh ? "查看完整评测" : "View the full evaluation"}
              <ArrowUpRight size={11} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
