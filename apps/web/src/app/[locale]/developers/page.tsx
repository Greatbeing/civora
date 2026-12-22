import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  FileJson2,
  GitBranch,
  ScanSearch,
  ShieldAlert,
  Terminal,
  XCircle,
} from "lucide-react";

import { concepts, benchmark, CORPUS_UPDATED, CORPUS_VERSION } from "@ewc/content";
import { runBenchmark } from "@ewc/ai-core";
import type { Locale } from "@/lib/site";
import { UI, formatDate, isLocale, localePath } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh ? "开发者 · 一个透明的接地管线" : "Developers · a transparent grounding pipeline",
    description: isZh
      ? "语料结构、检索与合成流程、API 契约、30 条内部接地检查与已知限制。"
      : "Corpus structure, retrieval and composition pipeline, API contract, thirty internal grounding checks and known limits.",
    alternates: {
      canonical: `/${locale}/developers`,
      languages: { "zh-Hans": "/zh/developers", en: "/en/developers" },
    },
  };
}

const KIND_LABEL: Record<string, { zh: string; en: string }> = {
  grounded_answer: { zh: "有据回答", en: "Grounded answer" },
  comparison: { zh: "跨传统比较", en: "Comparison" },
  insufficient_evidence: { zh: "证据不足", en: "Insufficient evidence" },
  false_equivalence_trap: { zh: "误等同陷阱", en: "False-equivalence trap" },
  citation_integrity: { zh: "引用完整性", en: "Citation integrity" },
};

export default async function DevelopersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "zh") as Locale;
  const isZh = locale === "zh";
  const ui = UI[locale];

  const report = runBenchmark(benchmark, concepts, CORPUS_VERSION, CORPUS_UPDATED);
  const abstentions = benchmark.filter((item) => item.should_abstain).length;
  const sourceCount = concepts.reduce(
    (total, concept) => total + concept.source_references.length,
    0,
  );

  const preview = report.results.slice(0, 6);
  const rest = report.results.slice(6);

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-12 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="eyebrow">06 — {isZh ? "开发者" : "Developers"}</p>
              <h1 className="display mt-5 max-w-2xl text-[clamp(2.6rem,5vw,4.4rem)]">
                {isZh ? "没有魔法，只有可检查的步骤。" : "No magic. Only steps you can check."}
              </h1>
              <p className="mt-6 max-w-xl text-[15px] leading-[1.9] text-ink-2 text-pretty">
                {isZh
                  ? "学术记录是版本化的 JSON；向导是确定性的检索与编排，不外呼生成模型；每一条引文都经过来源台账校验。"
                  : "Records are versioned JSON. The guide is deterministic retrieval and composition with no external generative model. Every citation is validated against the source ledger."}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-5 sm:grid-cols-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                [concepts.length, isZh ? "概念记录" : "records"],
                [sourceCount, isZh ? "来源条目" : "sources"],
                [benchmark.length, isZh ? "接地检查" : "checks"],
                [`${report.passed}/${report.total}`, isZh ? "通过" : "passing"],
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
        </div>
      </section>

      <section className="wrap py-10 md:py-12">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">{isZh ? "管线" : "Pipeline"}</p>
            <h2 className="mt-2 font-serif text-2xl leading-snug text-ink">
              {isZh ? "从记录到一条有引文的回答" : "From record to a cited answer"}
            </h2>
            <ol className="mt-5 space-y-0">
              {[
                {
                  icon: FileJson2,
                  title: "content/concepts/*.json",
                  body: isZh
                    ? "每条记录包含定义、原文、来源台账、解释与比较；schema 强制要求比较列出「类比的边界」。"
                    : "Each record holds definition, passages, source ledger, interpretations and comparisons. The schema requires limits of analogy for every comparison.",
                },
                {
                  icon: Boxes,
                  title: "@ewc/content-schema",
                  body: isZh
                    ? "编译期类型与 JSON Schema 双重约束；缺字段、悬空来源 ID、空边界都会让校验失败。"
                    : "Compile-time types plus JSON Schema. Missing fields, dangling source IDs and empty limit lists fail validation.",
                },
                {
                  icon: ScanSearch,
                  title: "@ewc/ai-core · retrieval",
                  body: isZh
                    ? "中英别名、原文字面匹配、近义改写与主题词加权；不是向量检索，也不调用嵌入模型。"
                    : "Bilingual aliases, literal passage matching, paraphrase terms and topic weighting. Not vector search; no embedding model.",
                },
                {
                  icon: ShieldAlert,
                  title: "@ewc/ai-core · compose",
                  body: isZh
                    ? "按问题类型选择模板；每条引文回溯到台账；证据不足、排序请求与超范围问题直接拒答。"
                    : "Templates by question type; each citation traced to the ledger; insufficient evidence, ranking requests and out-of-scope questions abstain.",
                },
                {
                  icon: Terminal,
                  title: "POST /api/guide",
                  body: isZh
                    ? "无状态 JSON 接口，带输入校验与每分钟速率限制；响应含检索轨迹与语料版本。"
                    : "Stateless JSON endpoint with input validation and per-minute rate limiting; responses carry the retrieval trace and corpus version.",
                },
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="relative grid grid-cols-[auto_1fr] gap-4 border-l border-line pb-5 pl-5 last:pb-0">
                    <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full border border-line-strong bg-paper" />
                    <span className="mt-0.5 font-mono text-[11px] text-ink-3">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-mono text-[11px] tracking-[0.02em] text-ink">{item.title}</p>
                      <p className="mt-1 text-[12px] leading-[1.8] text-ink-3">{item.body}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="space-y-4">
            <div className="border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
                  <Terminal size={11} strokeWidth={1.6} />
                  {isZh ? "接口调用" : "Request"}
                </span>
                <span className="font-mono text-[11px] text-ink-3">application/json</span>
              </div>
              <pre className="overflow-x-auto px-4 py-4 font-mono text-[11px] leading-[1.8] text-ink-2">
{`curl -s /api/guide \\
  -H 'content-type: application/json' \\
  -d '{
    "question": "${isZh ? "仁和礼是什么关系？" : "How are ren and li related?"}",
    "locale": "${locale}",
    "level": "study"
  }'`}
              </pre>
            </div>

            <div className="border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
                  <FileJson2 size={11} strokeWidth={1.6} />
                  {isZh ? "响应结构（节选）" : "Response shape (abridged)"}
                </span>
                <span className="font-mono text-[11px] text-ink-3">GuideAnswer</span>
              </div>
              <pre className="overflow-x-auto px-4 py-4 font-mono text-[11px] leading-[1.8] text-ink-2">
{`{
  "status": "answer",
  "question": "…",
  "sections": [
    { "heading": "…", "paragraphs": ["…"] }
  ],
  "citations": [
    {
      "key": "S1",
      "concept_id": "concept-ren",
      "source_id": "src-analects-6-30",
      "rights_status": "public_domain"
    }
  ],
  "trace": {
    "workflow": "ewc-guide/0.3.0",
    "model": "none (local retrieval + composition)",
    "matched": ["concept-ren", "concept-li"],
    "corpus_version": "${CORPUS_VERSION}"
  }
}`}
              </pre>
            </div>

            <p className="text-[11px] leading-relaxed text-ink-3">
              {isZh
                ? "接口不保存对话、不做用户画像，也不接受任意系统提示。级别（intro/study）只影响解释密度，不改变证据标准。"
                : "The endpoint stores no conversations, builds no user profiles and accepts no system prompt. Level (intro/study) changes explanatory density, not evidentiary standards."}
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper-deep/40">
        <div className="wrap py-10 md:py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{isZh ? "内部接地检查" : "Internal grounding checks"}</p>
              <h2 className="mt-2 font-serif text-2xl leading-snug">
                {report.passed} / {report.total} {isZh ? "通过" : "passing"}
                <span className="ml-3 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                  {abstentions} {isZh ? "例预期拒答" : "expected abstentions"}
                </span>
              </h2>
            </div>
            <Link
              href={localePath(locale, "/bridge")}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 hover:text-vermilion"
            >
              {ui.ask}
              <ArrowUpRight size={11} strokeWidth={1.6} />
            </Link>
          </div>

          <div className="mt-5 border border-line bg-surface">
            {preview.map((result) => {
              const kind = KIND_LABEL[result.case.kind];
              return (
                <div
                  key={result.case.id}
                  className="grid gap-2 border-b border-line px-4 py-3 last:border-0 sm:grid-cols-[64px_1fr_130px_auto] sm:items-center"
                >
                  <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    {result.case.id}
                  </span>
                  <p className="text-[12px] leading-relaxed text-ink-2">{result.case.question}</p>
                  <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                    {kind?.[locale] ?? result.case.kind}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.05em] ${
                      result.passed ? "text-celadon" : "text-vermilion"
                    }`}
                  >
                    {result.passed ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                    {result.passed ? "pass" : "fail"}
                  </span>
                </div>
              );
            })}
          </div>

          <details className="mt-3 border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2">
                {isZh ? `其余 ${rest.length} 条用例` : `The remaining ${rest.length} cases`}
              </span>
              <span className="font-mono text-[11px] text-ink-3">
                {isZh ? "含 7 例拒答情境" : "including 7 abstention scenarios"}
              </span>
            </summary>
            <div className="border-t border-line">
              {rest.map((result) => {
                const kind = KIND_LABEL[result.case.kind];
                return (
                  <div
                    key={result.case.id}
                    className="grid gap-2 border-b border-line px-4 py-3 last:border-0 sm:grid-cols-[64px_1fr_130px_auto] sm:items-center"
                  >
                    <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                      {result.case.id}
                    </span>
                    <p className="text-[12px] leading-relaxed text-ink-2">{result.case.question}</p>
                    <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                      {kind?.[locale] ?? result.case.kind}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.05em] ${
                        result.passed ? "text-celadon" : "text-vermilion"
                      }`}
                    >
                      {result.passed ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                      {result.passed ? "pass" : "fail"}
                    </span>
                  </div>
                );
              })}
            </div>
          </details>

          <p className="mt-3 max-w-3xl text-[11px] leading-[1.8] text-ink-3">
            {isZh
              ? `用例集版本随语料库 ${CORPUS_VERSION}（更新于 ${formatDate(locale, CORPUS_UPDATED)}）。它检查检索与引用完整性、预期拒答，不评估解释的学术质量，也不能替代领域专家审校。`
              : `The case set ships with corpus ${CORPUS_VERSION} (updated ${formatDate(locale, CORPUS_UPDATED)}). It checks retrieval, citation integrity and expected abstentions. It does not assess scholarly quality and does not replace specialist review.`}
          </p>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap grid gap-4 py-10 md:grid-cols-3 md:py-12">
          {[
            {
              icon: GitBranch,
              title: isZh ? "语料即代码" : "Corpus as code",
              body: isZh
                ? "记录随仓库版本化；每一次内容变更都留下 diff，可引用、可回滚。"
                : "Records are versioned with the repository. Every change leaves a diff that can be cited and reverted.",
            },
            {
              icon: ShieldAlert,
              title: isZh ? "它不是什么" : "What it is not",
              body: isZh
                ? "不是通用聊天机器人，不做语义搜索，不做跨文明评分，不生成未收录的引文。"
                : "Not a general chatbot, not semantic search, not a civilizational scoreboard, and it never invents a citation.",
            },
            {
              icon: Terminal,
              title: isZh ? "本地可复现" : "Reproducible locally",
              body: isZh
                ? "npm install && npm test 即可复现全部检查；无需 API 密钥或外部模型。"
                : "npm install && npm test reproduces every check. No API keys or external models required.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="border border-line p-5">
                <Icon size={16} className="text-vermilion" strokeWidth={1.4} />
                <p className="mt-4 font-serif text-lg">{item.title}</p>
                <p className="mt-2 text-[12px] leading-[1.85] text-ink-3">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
