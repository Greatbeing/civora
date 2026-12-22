"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/site";
import { localePath } from "@/lib/site";

const STEPS = [
  {
    num: "01",
    zh: "发现",
    en: "Discover",
    zhBody: "从一条概念、一部文本、一个人物或一个问题进入。不要求你先懂，只要求你愿意靠近。",
    enBody: "Enter through a concept, a text, a person or a question. You do not need prior knowledge — only a willingness to come closer.",
    zhList: ["12 条经编校的概念记录", "三条分传统的学习路径", "可按传统与状态筛选的图鉴"],
    enList: ["12 editorially staged concept records", "Three tradition-specific learning paths", "An atlas filterable by tradition and status"],
    href: "/atlas",
    zhCta: "浏览图鉴",
    enCta: "Browse the atlas",
  },
  {
    num: "02",
    zh: "定位",
    en: "Orient",
    zhBody: "先给出坐标：传统、时期、文本、学派、地域，以及这条记录目前处在什么审校状态。",
    enBody: "Establish the coordinates first: tradition, period, text, school, region — and the editorial status of the record itself.",
    zhList: ["历史与地域范围说明", "范围提示与常见误解", "显式的编校层级"],
    enList: ["Historical and geographic scope", "Scope notes and common misreadings", "An explicit review level"],
  },
  {
    num: "03",
    zh: "阅读",
    en: "Read",
    zhBody: "读原文，再读工作译文与译注。关键术语保留汉字与转写，不把陌生概念悄悄换成熟悉的口号。",
    enBody: "Read the original, then a working translation with notes. Key terms keep their characters and transliteration; unfamiliar ideas are not silently replaced by familiar slogans.",
    zhList: ["古典原文与章节定位", "项目工作译文（非出版译本）", "逐条译注与歧义说明"],
    enList: ["Primary text with chapter locators", "Project working translations (not published ones)", "Translation notes and disclosed ambiguity"],
  },
  {
    num: "04",
    zh: "比较",
    en: "Compare",
    zhBody: "比较必须同时给出相似、差异与类比的边界。仅仅「看起来像」不足以构成比较。",
    enBody: "A comparison must present similarities, differences and the limits of analogy together. Looking alike is not enough.",
    zhList: ["经审校的比较记录", "「不等同于」的关系标注", "反面案例与历史脉络"],
    enList: ["Curated comparison records", "Explicit 'not equivalent to' relations", "Counterexamples and historical context"],
    href: "/compare",
    zhCta: "进入对照室",
    enCta: "Enter the Comparison Room",
  },
  {
    num: "05",
    zh: "提问",
    en: "Ask",
    zhBody: "向导只使用已收录的记录作答，并显示检索轨迹、来源编号与解释层级；证据不足时明确拒答。",
    enBody: "The guide answers only from curated records, showing its retrieval trace, citation keys and explanation level. When evidence is insufficient, it abstains.",
    zhList: ["入门与深入两种层级", "逐句可回溯的引文", "证据不足即拒答"],
    enList: ["Introductory and advanced levels", "Sentence-level citation tracing", "Abstention when evidence is missing"],
    href: "/bridge",
    zhCta: "向向导提问",
    enCta: "Ask the guide",
  },
  {
    num: "06",
    zh: "核实",
    en: "Verify",
    zhBody: "每一条引文都能回到来源台账：作者、版本、定位、权利状态，以及它具体支持了哪一句主张。",
    enBody: "Every citation returns to a source ledger: author, edition, locator, rights status and the specific claim it supports.",
    zhList: ["公共领域与版权状态", "来源支持的具体主张", "可复制到论文的引用信息"],
    enList: ["Public-domain and copyright status", "The exact claims a source supports", "Citation details you can reuse"],
  },
  {
    num: "07",
    zh: "共建",
    en: "Contribute",
    zhBody: "纠错、译注、另一种解读与提问都进入审校队列，保留决定历史。AI 不替人做出版决定。",
    enBody: "Corrections, translation notes, alternative readings and questions enter a review queue with a preserved decision history. AI does not make publication decisions.",
    zhList: ["带证据的结构化提交", "人工审校与理由记录", "可申诉、可修订的状态机"],
    enList: ["Structured, evidence-bearing submissions", "Human review with recorded reasons", "A contestable, revisable state machine"],
    href: "/dialogue",
    zhCta: "进入对话公地",
    enCta: "Enter the Dialogue Commons",
  },
];

export function JourneyStepper({ locale }: { locale: Locale }) {
  const [active, setActive] = useState(0);
  const isZh = locale === "zh";
  const step = STEPS[active] ?? STEPS[0]!;

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <ol className="flex flex-col" aria-label={isZh ? "产品旅程" : "Product journey"}>
        {STEPS.map((item, index) => {
          const selected = index === active;
          return (
            <li key={item.num}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={selected ? "step" : undefined}
                className={`group flex w-full items-center gap-4 border-b border-line py-3.5 text-left transition ${
                  selected ? "text-ink" : "text-ink-3 hover:text-ink-2"
                }`}
              >
                <span
                  className={`font-mono text-[11px] tracking-[0.08em] transition ${
                    selected ? "text-vermilion" : "text-ink-3"
                  }`}
                >
                  {item.num}
                </span>
                <span className="font-serif text-[1.45rem] leading-none">
                  {isZh ? item.zh : item.en}
                </span>
                <span className="ml-auto font-serif text-xs text-ink-3">
                  {isZh ? item.en : item.zh}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full transition ${
                    selected ? "bg-vermilion" : "bg-transparent group-hover:bg-line-strong"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ol>

      <div className="relative flex min-h-[360px] flex-col justify-between border border-line bg-surface p-6 md:p-8">
        <span
          aria-hidden="true"
          className="glyph-watermark absolute -right-2 -top-8 font-serif text-[9rem] leading-none md:text-[12rem]"
        >
          {step.num}
        </span>
        <div className="relative z-10">
          <p className="eyebrow">
            {isZh ? "旅程站点" : "Journey stop"} · {step.num} / 07
          </p>
          <h3 className="mt-4 font-serif text-[2rem] leading-tight">
            {isZh ? step.zh : step.en}
            <span className="ml-3 text-base text-ink-3">
              {isZh ? step.en : step.zh}
            </span>
          </h3>
          <p className="mt-4 max-w-lg text-[14px] leading-[1.85] text-ink-2">
            {isZh ? step.zhBody : step.enBody}
          </p>
        </div>
        <div className="relative z-10 mt-8 border-t border-line pt-5">
          <ul className="space-y-2">
            {(isZh ? step.zhList : step.enList).map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[12.5px] text-ink-2">
                <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-vermilion" />
                {item}
              </li>
            ))}
          </ul>
          {step.href ? (
            <Link
              href={localePath(locale, step.href)}
              className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-vermilion underline-offset-4 hover:underline"
            >
              {isZh ? step.zhCta : step.enCta}
              <ArrowUpRight size={10} strokeWidth={1.7} />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
