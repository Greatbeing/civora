import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CircleSlash2, GitFork, Scale } from "lucide-react";

import { concepts, learningPaths, benchmark, dialogueSeeds } from "@ewc/content";
import type { Locale } from "@/lib/site";
import { REVIEW_LEVELS, isLocale, localePath } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh ? "关于 · 一间会客厅，不是一座博物馆" : "About · a commons, not a museum",
    description: isZh
      ? "东西会客厅是一间跨文明的公共学习空间：有来源、可争议、双语互为镜像，AI 只做助手。"
      : "East-West Commons is a cross-civilizational public learning space: sourced, contestable, bilingual by mirror, with AI as assistant only.",
    alternates: {
      canonical: `/${locale}/about`,
      languages: { "zh-Hans": "/zh/about", en: "/en/about" },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";

  const principles = [
    {
      zh: "有据可查",
      en: "Sourced or silent",
      zhBody:
        "每一条关于概念的陈述都应对应可定位的文本、版本与页/节。没有来源的判断不进入正典记录。",
      enBody:
        "Every claim about a concept should map to a locatable text, edition and passage. Unsourced judgements do not enter the canonical record.",
    },
    {
      zh: "差异先于等同",
      en: "Difference before equivalence",
      zhBody:
        "比较必须同时给出相似与不可通约之处。把「空」直接等同于「无」，是把两个传统压成一个。",
      enBody:
        "Comparison must give both similarity and incommensurability. Equating emptiness with Daoist wu flattens two traditions into one.",
    },
    {
      zh: "双语互为镜像",
      en: "Bilingual by mirror",
      zhBody:
        "中英不是主从关系。两种语言各自承载解释传统，关键术语保留汉字并标注译法争议。",
      enBody:
        "Chinese and English are not a hierarchy. Each carries interpretive traditions; key terms retain Chinese characters and flagged translation disputes.",
    },
    {
      zh: "承认不确定",
      en: "Uncertainty stays visible",
      zhBody:
        "编校状态、审校级别与已知限制出现在每一条记录上，而不是藏在脚注里。",
      enBody:
        "Editorial status, review level and known limits appear on every record, not buried in footnotes.",
    },
    {
      zh: "AI 不是权威",
      en: "AI is not the authority",
      zhBody:
        "向导只编排已审材料，并公开检索轨迹。它可以拒答；它的输出不构成学术、法律或宗教权威。",
      enBody:
        "The guide only composes reviewed material and exposes its retrieval trace. It can abstain; its output carries no scholarly, legal or religious authority.",
    },
  ];

  const ladder = Array.from({ length: 5 }, (_, level) => level);

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-12 md:py-16">
          <p className="eyebrow">07 — {isZh ? "关于" : "About"}</p>
          <h1 className="display mt-5 max-w-3xl text-[clamp(2.6rem,5.2vw,4.6rem)]">
            {isZh ? "把客厅，而不是讲台，放在中心。" : "Put the room, not the lectern, at the centre."}
          </h1>
          <div className="mt-7 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div className="space-y-4 text-[15px] leading-[1.95] text-ink-2">
              <p>
                {isZh
                  ? "「东西」既是东方与西方，也是人们带进房间的东西：问题、文本、记忆与偏见。这里不是一座把所有文明摆进玻璃柜的博物馆，而是一间需要访客共同维护的会客厅。"
                  : "'East and West' names both directions and the things people bring into a room: questions, texts, memories, biases. This is not a museum that puts civilizations behind glass; it is a room that visitors help keep."}
              </p>
              <p>
                {isZh
                  ? "第一版只做一件事：让十二个概念在两种语言里都能被认真读到出处。我们宁可窄，也不把「文明」做成一张可以打分的排行榜。"
                  : "The first version does one thing: let twelve concepts be read with their sources in two languages. We would rather be narrow than turn 'civilization' into a scoreboard."}
              </p>
            </div>
            <blockquote className="border-l-2 border-vermilion pl-5">
              <p className="font-serif text-[22px] leading-[1.5] text-ink">
                {isZh
                  ? "让世界彼此理解。"
                  : "A place for the world to understand one another."}
              </p>
              <footer className="mt-3 font-mono text-[8.5px] uppercase tracking-[0.08em] text-ink-3">
                {isZh ? "项目宗旨" : "Project purpose"}
              </footer>
            </blockquote>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-4 border-t border-line pt-6 sm:grid-cols-4">
            {[
              [concepts.length, isZh ? "概念记录" : "concept records"],
              [learningPaths.length, isZh ? "学习路径" : "learning paths"],
              [benchmark.length, isZh ? "接地检查" : "grounding checks"],
              [dialogueSeeds.length, isZh ? "公开审校样例" : "public review samples"],
            ].map(([value, label]) => (
              <div key={String(label)}>
                <p className="font-serif text-[1.9rem] leading-none">{value}</p>
                <p className="mt-2 font-mono text-[8px] uppercase leading-[1.5] tracking-[0.06em] text-ink-3">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.55fr_1.45fr] lg:gap-14">
          <div>
            <p className="eyebrow">{isZh ? "工作原则" : "Working principles"}</p>
            <h2 className="mt-2 font-serif text-2xl leading-snug">
              {isZh ? "五条不允许妥协的规则" : "Five rules we do not trade away"}
            </h2>
            <p className="mt-3 text-[12px] leading-[1.85] text-ink-3">
              {isZh
                ? "它们约束写作、比较、翻译与向导的行为。违反其中一条，比少写一条记录更糟。"
                : "They constrain writing, comparison, translation and the guide. Breaking one is worse than writing one record fewer."}
            </p>
          </div>
          <ol>
            {principles.map((principle, index) => (
              <li key={principle.en} className="grid gap-3 border-t border-line py-5 first:border-t-0 first:pt-0 sm:grid-cols-[44px_1fr]">
                <span className="font-mono text-[10px] text-vermilion">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-serif text-xl leading-snug text-ink">
                    {isZh ? principle.zh : principle.en}
                  </h3>
                  <p className="mt-2 max-w-2xl text-[12.5px] leading-[1.9] text-ink-2">
                    {isZh ? principle.zhBody : principle.enBody}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-paper-deep/40">
        <div className="wrap grid gap-8 py-10 md:grid-cols-2 md:py-12">
          <div>
            <p className="eyebrow">{isZh ? "这是什么" : "What this is"}</p>
            <ul className="mt-3 space-y-2.5">
              {[
                isZh ? "一条可核查的双语概念学习路径。" : "A checkable bilingual route into concepts.",
                isZh ? "一份公开来源台账与编校状态。" : "A public source ledger and editorial status.",
                isZh ? "一个只编排已审材料的检索式向导。" : "A retrieval guide that composes reviewed material only.",
                isZh ? "一间可以提交纠错、并保留决定历史的公地。" : "A commons where corrections are filed and decisions kept.",
              ].map((item) => (
                <li key={item} className="grid grid-cols-[14px_1fr] gap-2 text-[12.5px] leading-relaxed text-ink-2">
                  <span className="mt-2 h-px w-2.5 bg-celadon" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">{isZh ? "这还不是什么" : "What it is not yet"}</p>
            <ul className="mt-3 space-y-2.5">
              {[
                isZh ? "不是覆盖全球文明的百科。" : "Not an encyclopedia of global civilizations.",
                isZh ? "不是能替代专家的学术权威。" : "Not a scholarly authority replacing specialists.",
                isZh ? "不是已通过社群测试的成品。" : "Not a finished product that has passed community testing.",
                isZh ? "不是可以公开托管的社区服务。" : "Not a community service ready for public hosting.",
              ].map((item) => (
                <li key={item} className="grid grid-cols-[14px_1fr] gap-2 text-[12.5px] leading-relaxed text-ink-3">
                  <span className="mt-2 h-px w-2.5 bg-line-strong" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.55fr_1.45fr] lg:gap-14">
          <div>
            <p className="eyebrow">{isZh ? "编校阶梯" : "Review ladder"}</p>
            <h2 className="mt-2 font-serif text-2xl leading-snug">
              {isZh ? "一条记录如何变得可信" : "How a record earns trust"}
            </h2>
            <p className="mt-3 text-[12px] leading-[1.85] text-ink-3">
              {isZh
                ? "当前全部概念与路径处于 L1：有来源草稿，经编辑台初审。没有任何记录声称达到 L3 专家审校或 L4 社群测试。"
                : "All concepts and paths currently sit at L1: sourced drafts with an editorial desk review. No record claims L3 specialist review or L4 community testing."}
            </p>
          </div>
          <div className="border border-line bg-surface">
            {ladder.map((level) => {
              const active = level === 1;
              return (
                <div
                  key={level}
                  className={`grid grid-cols-[52px_1fr_auto] items-center gap-3 border-b border-line px-4 py-3 last:border-0 ${
                    active ? "bg-vermilion/[0.04]" : ""
                  }`}
                >
                  <span className={`font-mono text-[10px] ${active ? "text-vermilion" : "text-ink-3"}`}>
                    L{level}
                  </span>
                  <span className={`text-[12.5px] ${active ? "text-ink" : "text-ink-2"}`}>
                    {REVIEW_LEVELS[level]?.[locale] ?? `L${level}`}
                  </span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.05em] text-ink-3">
                    {level <= 1 ? (isZh ? "当前" : "current") : isZh ? "目标" : "target"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="border border-line bg-surface p-5">
            <Scale size={16} className="text-vermilion" strokeWidth={1.4} />
            <p className="mt-4 font-serif text-lg">{isZh ? "许可" : "Licensing"}</p>
            <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-3">
              {isZh
                ? "代码以 Apache-2.0 发布；项目原创文档与编辑内容以 CC BY 4.0 发布。第三方译文与研究著作仅作引用，权利状态逐条标注。"
                : "Code under Apache-2.0; original documentation and editorial content under CC BY 4.0. Third-party translations and scholarship are quoted only, with per-item rights status."}
            </p>
          </div>
          <div className="border border-line bg-surface p-5">
            <CircleSlash2 size={16} className="text-vermilion" strokeWidth={1.4} />
            <p className="mt-4 font-serif text-lg">{isZh ? "不做什么" : "What we refuse"}</p>
            <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-3">
              {isZh
                ? "不排名文明，不生成伪引文，不把 AI 输出当作传统本身的代言，不用「东方智慧」抹平内部争论。"
                : "No civilizational ranking, no fabricated citations, no AI ventriloquising a tradition, no 'Eastern wisdom' that erases internal argument."}
            </p>
          </div>
          <div className="border border-line bg-surface p-5">
            <GitFork size={16} className="text-vermilion" strokeWidth={1.4} />
            <p className="mt-4 font-serif text-lg">{isZh ? "参与" : "Take part"}</p>
            <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-3">
              {isZh
                ? "代码、内容与决策日志公开。带出处的纠错、译注与另一种解读都可以提交；重大修改需审校签核。"
                : "Code, content and the decision log are public. Sourced corrections, translation notes and alternative readings are welcome; material changes need sign-off."}
            </p>
            <Link
              href={localePath(locale, "/dialogue")}
              className="mt-3 inline-flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.06em] text-ink-2 underline-offset-4 hover:text-vermilion hover:underline"
            >
              {isZh ? "进入对话公地" : "Enter the commons"}
              <ArrowUpRight size={10} strokeWidth={1.6} />
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-[11.5px] leading-relaxed text-ink-3">
            {isZh
              ? "这是一个研究预览，由项目编辑台维护。所有内容均标注「审校中」；在专家审校完成前，请勿将其用于考试、临床、法律或宗教裁决。"
              : "This is a research preview maintained by the project editorial desk. Every record is marked in review. Until specialist review is complete, do not use it for examinations, clinical, legal or religious decisions."}
          </p>
          <a
            href="https://github.com/Greatbeing/civora"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-2 hover:text-vermilion"
          >
            github.com/Greatbeing/civora
            <ArrowUpRight size={11} strokeWidth={1.6} />
          </a>
        </div>
      </section>
    </>
  );
}
