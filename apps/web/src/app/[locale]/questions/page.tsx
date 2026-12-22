import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock3, Quote, ShieldCheck } from "lucide-react";

import { HumanQuestionCard } from "@/components/human-question-card";
import { humanQuestions } from "@ewc/content";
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
    title: isZh ? "人间问题 · 从一个真问题开始" : "Human Questions · Start with a real question",
    description: isZh
      ? "不需要先成为专家。每篇五到六分钟，从两三个传统借一副眼镜，带走一个可以追问的区分。"
      : "No expertise required. In five or six minutes, borrow a lens from two or three traditions and leave with one distinction worth carrying.",
    alternates: {
      canonical: `/${locale}/questions`,
      languages: { "zh-Hans": "/zh/questions", en: "/en/questions" },
    },
  };
}

export default async function QuestionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const [first, ...rest] = humanQuestions;
  if (!first) notFound();

  return (
    <>
      <section className="border-b border-line bg-paper-deep/40">
        <div className="wrap py-12 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="eyebrow">00 — {isZh ? "人间问题" : "Human Questions"}</p>
              <h1 className="display mt-5 max-w-3xl text-[clamp(2.8rem,6vw,5rem)] text-balance">
                {isZh ? (
                  <>
                    有些问题，
                    <br className="hidden sm:block" />
                    不需要先成为专家。
                  </>
                ) : (
                  <>
                    Some questions do not require
                    <br className="hidden sm:block" />
                    a degree first.
                  </>
                )}
              </h1>
              <p className="mt-6 max-w-2xl text-[15px] leading-[1.95] text-ink-2 text-pretty">
                {isZh
                  ? "你不需要先读完一整个传统，才有资格问「我为什么总觉得不够」「别人冒犯我，我该怎么办」。这里每篇读本只做一件事：从一个真实处境出发，借两三个传统的眼光，留下一个更清楚的区分。"
                  : "You do not have to finish reading an entire tradition before asking 'why do I never feel like enough?' or 'what do I do when someone hurts me?' Each reading does one thing: it starts from a real situation, borrows two or three lenses, and leaves you with one clearer distinction."}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                [String(humanQuestions.length), isZh ? "篇读本" : "readings"],
                ["5–6", isZh ? "分钟" : "minutes"],
                ["1", isZh ? "个关键区分" : "distinction"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-serif text-[2rem] leading-none">{value}</p>
                  <p className="mt-2 font-mono text-[11px] uppercase leading-[1.5] tracking-[0.06em] text-ink-3">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="wrap py-10 md:py-14">
          <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            <HumanQuestionCard question={first} locale={locale} featured />
            <div className="flex flex-col justify-between gap-6 border border-line bg-surface p-6 md:p-7">
              <div>
                <p className="eyebrow">{isZh ? "怎么读" : "How to read"}</p>
                <ol className="mt-5 space-y-5">
                  {[
                    {
                      icon: Clock3,
                      zh: "先读场景",
                      en: "Start with the scene",
                      zhBody: "不急着记概念。先看它是否说中了你熟悉的某个时刻。",
                      enBody: "Do not rush to memorise a concept. First see whether the scene names a moment you know.",
                    },
                    {
                      icon: Quote,
                      zh: "只带一个区分",
                      en: "Carry one distinction",
                      zhBody: "每篇只留一个问题或一句话。读完后能用自己的话说出来，才算读到。",
                      enBody: "Each reading leaves one question or sentence. If you can say it in your own words afterwards, it has landed.",
                    },
                    {
                      icon: ShieldCheck,
                      zh: "来源在文末",
                      en: "Sources at the end",
                      zhBody: "正文尽量轻，证据不消失。想核对时，沿着引文走回原典与解释。",
                      enBody: "The prose stays light; the evidence does not disappear. When you want to check, follow the quotation back to the text and its interpretations.",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.zh} className="grid grid-cols-[20px_1fr] gap-3">
                        <Icon size={15} className="mt-0.5 text-vermilion" strokeWidth={1.5} />
                        <div>
                          <p className="font-serif text-[15px]">{isZh ? item.zh : item.en}</p>
                          <p className="mt-1 text-[12px] leading-[1.75] text-ink-2">
                            {isZh ? item.zhBody : item.enBody}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <p className="border-t border-line pt-4 font-mono text-[11px] leading-[1.7] uppercase tracking-[0.08em] text-ink-3">
                {isZh
                  ? "编辑性导读 · L1 来源草稿 · 不是心理、医疗或法律建议"
                  : "Editorial readings · L1 sourced drafts · not psychological, medical or legal advice"}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {rest.map((question) => (
              <HumanQuestionCard key={question.id} question={question} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper-deep/50">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow">{isZh ? "为什么从这里开始" : "Why start here"}</p>
              <h2 className="display mt-4 text-[clamp(2rem,3.4vw,3rem)]">
                {isZh ? "先让问题进来，再让概念进来。" : "Let the question in before the concept."}
              </h2>
            </div>
            <div className="grid gap-5 text-[13.5px] leading-[1.9] text-ink-2 sm:grid-cols-2">
              <p>
                {isZh
                  ? "传统的入口常常是概念：仁、道、空、无为。但对一个正在生活的人来说，入口往往是一个具体的困惑。把顺序倒过来，不是降低标准，而是让标准服务于理解。"
                  : "Traditions often begin with concepts: ren, dao, emptiness, wuwei. But for someone in the middle of a life, the entrance is often a concrete confusion. Reversing the order does not lower the standard; it makes the standard serve understanding."}
              </p>
              <p>
                {isZh
                  ? "每篇读本都从现有概念记录中取材，并保留来源、限制与未完成之处。它不替传统下结论，也不把几个传统熬成同一锅「东方智慧」。"
                  : "Every reading draws on the existing concept records and keeps their sources, limits and unfinished edges. It does not conclude on behalf of a tradition, or boil several traditions into one pot of 'Eastern wisdom'."}
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-line pt-5">
            <Link href={localePath(locale, "/atlas")} className="btn btn-ghost">
              <BookOpen size={14} strokeWidth={1.5} />
              {isZh ? "想深入了解：进入图鉴" : "Go deeper: enter the Atlas"}
            </Link>
            <Link
              href={localePath(locale, "/about")}
              className="link-quiet text-[12.5px]"
            >
              {isZh ? "阅读我们的方法" : "Read our method"}
              <ArrowRight size={13} strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
