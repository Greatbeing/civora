import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock3, FileCheck2, Users2 } from "lucide-react";

import { ContributionStudio } from "@/components/contribution-studio";
import { listContributions } from "@/lib/contribution-store";
import { reviewWritesConfigured } from "@/lib/review-auth";
import { concepts, dialogueSeeds } from "@ewc/content";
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
    title: isZh ? "对话公地 · 在分歧中共同校正" : "Dialogue Commons · correcting in disagreement",
    description: isZh
      ? "提交带证据的纠错、译注、提问与另一种解读。所有贡献进入人工审校，保留完整决定历史，不会自动发布。"
      : "Submit evidence-bearing corrections, translation notes, questions and alternative readings. Everything enters human review with a preserved decision history; nothing is auto-published.",
    alternates: {
      canonical: `/${locale}/dialogue`,
      languages: { "zh-Hans": "/zh/dialogue", en: "/en/dialogue" },
    },
  };
}

export const dynamic = "force-dynamic";

export default async function DialoguePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";

  const conceptOptions = concepts.map((concept) => ({
    id: concept.id,
    label: isZh ? concept.labels.zh : concept.labels.en,
    tradition: concept.tradition.id,
  }));

  const contributions = await listContributions();
  const reviewWritesEnabled = reviewWritesConfigured();
  const pending = contributions.filter((item) =>
    ["submitted", "in_review", "changes_requested"].includes(item.status),
  ).length;

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="eyebrow">05 — {isZh ? "对话公地" : "Dialogue Commons"}</p>
              <h1 className="display mt-5 max-w-2xl text-[clamp(2.6rem,5vw,4.4rem)]">
                {isZh ? "在分歧中，共同校正。" : "Correct one another, in disagreement."}
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                {isZh
                  ? "理解不是共识的终点。这里接收可核查的纠错、译注、提问与另一种解读；每一条都进入人工审校，并保留完整的决定历史。"
                  : "Understanding is not the end of disagreement. This is where checkable corrections, translation notes, questions and alternative readings go to human review with a preserved decision history."}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                [contributions.length + "", isZh ? "审校条目" : "records"],
                [pending + "", isZh ? "待审" : "awaiting review"],
                ["0", isZh ? "自动发布" : "auto-published"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-serif text-[2rem] leading-none">{value}</p>
                  <p className="mt-2 font-mono text-[8.5px] uppercase leading-[1.5] tracking-[0.06em] text-ink-3">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-8 md:py-10">
        <ContributionStudio
          locale={locale}
          conceptOptions={conceptOptions}
          initialContributions={contributions}
          reviewWritesEnabled={reviewWritesEnabled}
        />
      </section>

      <section className="border-t border-line bg-paper-deep/50">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Clock3,
                title: isZh ? "不自动发布" : "Nothing auto-publishes",
                body: isZh
                  ? "AI 不拥有对正典内容的写入权。每一条贡献先进入队列，由人决定。"
                  : "AI has no write access to canonical content. Every contribution enters a queue first.",
              },
              {
                icon: FileCheck2,
                title: isZh ? "证据优先" : "Evidence first",
                body: isZh
                  ? "需要可核查的出处，而不是态度。文本证据、学术解释与个人推论必须分开。"
                  : "Checkable references, not attitudes. Textual evidence, scholarship and personal inference must be distinguished.",
              },
              {
                icon: Users2,
                title: isZh ? "保留分歧" : "Keep the disagreement",
                body: isZh
                  ? "不强迫共识。被拒绝的纠错也会保留理由；重大分歧在记录中显性呈现。"
                  : "Consensus is not forced. Declined corrections keep their reasons; material disagreement stays visible in the record.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="border border-line bg-surface p-5">
                  <Icon size={17} className="text-vermilion" strokeWidth={1.4} />
                  <p className="mt-4 font-serif text-lg">{item.title}</p>
                  <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-3">{item.body}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 border border-line bg-surface p-6 md:p-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <p className="eyebrow">{isZh ? "开源与公开审校" : "Open review"}</p>
                <p className="mt-3 font-serif text-xl leading-snug text-ink">
                  {isZh
                    ? "产品内的审校台还在演示阶段；代码与内容记录已在 GitHub 上公开审校。"
                    : "The in-product desk is still a demo; code and content records are under public review on GitHub."}
                </p>
                <p className="mt-2 max-w-2xl text-[12.5px] leading-[1.85] text-ink-3">
                  {isZh
                    ? "你可以直接打开一条概念记录，提交带出处的 issue 或 pull request。重大修改需要审校者签核，并记录在决策日志中。"
                    : "Open a concept record and file a sourced issue or pull request. Material changes require reviewer sign-off and are recorded in the decision log."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={localePath(locale, "/atlas")}
                  className="btn btn-ghost"
                >
                  {isZh ? "选择一条记录" : "Choose a record"}
                  <ArrowUpRight size={13} strokeWidth={1.5} />
                </Link>
                <a
                  href="https://github.com/Greatbeing/civora/issues/new/choose"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  {isZh ? "在 GitHub 提交" : "Open on GitHub"}
                  <ArrowUpRight size={13} strokeWidth={1.5} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
