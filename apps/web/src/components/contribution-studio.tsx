"use client";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  MessageSquarePlus,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { Contribution } from "@ewc/content-schema";
import type { Locale } from "@/lib/site";
import {
  CONTRIBUTION_STATUS,
  CONTRIBUTION_TYPES,
  STATIC_EXPORT,
  TRADITIONS,
  UI,
  formatDate,
  localePath,
} from "@/lib/site";

interface ConceptOption {
  id: string;
  label: string;
  tradition: string;
}

const STATUS_TONE: Record<string, string> = {
  submitted: "border-vermilion/35 bg-vermilion/[0.06] text-vermilion",
  in_review: "border-gold/40 bg-gold/[0.07] text-gold",
  changes_requested: "border-gold/40 bg-gold/[0.07] text-gold",
  accepted: "border-celadon/35 bg-celadon/[0.08] text-celadon",
  declined: "border-line bg-surface-2 text-ink-3",
};

function StatusPill({
  status,
  locale,
}: {
  status: string;
  locale: Locale;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.06em] ${
        STATUS_TONE[status] ?? STATUS_TONE.submitted
      }`}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {CONTRIBUTION_STATUS[status]?.[locale] ?? status}
    </span>
  );
}

export function ContributionStudio({
  locale,
  conceptOptions,
  initialContributions,
  reviewWritesEnabled,
}: {
  locale: Locale;
  conceptOptions: ConceptOption[];
  initialContributions: Contribution[];
  reviewWritesEnabled: boolean;
}) {
  const ui = UI[locale];
  const isZh = locale === "zh";
  const [tab, setTab] = useState<"submit" | "queue">("submit");
  const [contributions, setContributions] =
    useState<Contribution[]>(initialContributions);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [queueError, setQueueError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<Contribution | null>(null);

  const [conceptId, setConceptId] = useState(conceptOptions[0]?.id ?? "");
  const [type, setType] = useState("correction");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [evidence, setEvidence] = useState("");
  const [contributor, setContributor] = useState("");
  const [language, setLanguage] = useState<"zh" | "en">(isZh ? "zh" : "en");
  const [consent, setConsent] = useState(false);

  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [operatorToken, setOperatorToken] = useState("");

  async function loadQueue() {
    if (STATIC_EXPORT) return;
    setLoadingQueue(true);
    setQueueError(false);
    try {
      const response = await fetch("/api/contributions", { cache: "no-store" });
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as { contributions: Contribution[] };
      setContributions(data.contributions);
    } catch {
      setQueueError(true);
    } finally {
      setLoadingQueue(false);
    }
  }

  const pending = useMemo(
    () =>
      contributions.filter((item) =>
        ["submitted", "in_review", "changes_requested"].includes(item.status),
      ).length,
    [contributions],
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (STATIC_EXPORT) {
      setFormError(
        isZh
          ? "这是 GitHub Pages 静态预览：表单不会提交。完整提交与审校流程需在本地运行应用。"
          : "This is the GitHub Pages static preview: the form does not submit. Run the app locally for the full submission and review flow.",
      );
      return;
    }
    if (!consent) {
      setFormError(isZh ? "请先确认许可条款。" : "Please confirm the licence terms.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/contributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          concept_id: conceptId,
          type,
          title,
          body,
          evidence,
          language,
          contributor,
          consent,
        }),
      });
      const data = (await response.json()) as {
        contribution?: Contribution;
        message?: string;
      };
      if (!response.ok || !data.contribution) {
        throw new Error(data.message ?? "submit_failed");
      }
      setSuccess(data.contribution);
      setContributions((current) => [data.contribution as Contribution, ...current]);
      setTitle("");
      setBody("");
      setEvidence("");
      setContributor("");
      setConsent(false);
    } catch (error) {
      setFormError(
        error instanceof Error && error.message !== "submit_failed"
          ? error.message
          : isZh
            ? "提交失败，请稍后重试。"
            : "Submission failed. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function review(id: string, decision: "approved" | "changes_requested" | "declined") {
    if (STATIC_EXPORT) {
      setReviewError(
        isZh
          ? "静态预览只展示示例决定记录，审校操作需在本地运行应用。"
          : "The static preview shows seed decision records only. Run the app locally for review actions.",
      );
      return;
    }
    if (!reviewWritesEnabled) {
      setReviewError(
        isZh
          ? "此服务器未配置审校写入。未配置可信操作员凭证时，审校接口会拒绝所有写操作。"
          : "Review writes are closed on this server. The endpoint fails closed until a trusted operator credential is configured.",
      );
      return;
    }
    if (!operatorToken.trim()) {
      setReviewError(
        isZh ? "请先输入操作员令牌。" : "Enter the operator token first.",
      );
      return;
    }
    setReviewing(id);
    setReviewError(null);
    try {
      const response = await fetch(`/api/contributions/${id}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${operatorToken.trim()}`,
        },
        body: JSON.stringify({
          decision,
          note: reviewNotes[id] ?? "",
        }),
      });
      const data = (await response.json()) as {
        contribution?: Contribution;
        message?: string;
      };
      if (!response.ok || !data.contribution) {
        throw new Error(data.message ?? "review_failed");
      }
      setContributions((current) =>
        current.map((item) => (item.id === id ? (data.contribution as Contribution) : item)),
      );
      setReviewNotes((current) => ({ ...current, [id]: "" }));
    } catch (error) {
      setReviewError(
        error instanceof Error && error.message !== "review_failed"
          ? error.message
          : isZh
            ? "审校操作失败。"
            : "The review action failed.",
      );
    } finally {
      setReviewing(null);
    }
  }

  return (
    <div>
      {STATIC_EXPORT ? (
        <div className="mb-6 flex items-start gap-3 border border-gold/40 bg-gold/[0.05] px-4 py-3">
          <ShieldCheck size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-gold" />
          <p className="text-[12px] leading-[1.8] text-ink-2">
            {isZh
              ? "当前是 GitHub Pages 静态预览。示例决定记录可以阅读，但提交与审校需要服务端存储；完整流程请在本机运行 npm run dev。"
              : "This is the GitHub Pages static preview. Seed decision records are readable, but submission and review need server-side storage; run npm run dev locally for the full flow."}
          </p>
        </div>
      ) : !reviewWritesEnabled ? (
        <div className="mb-6 flex items-start gap-3 border border-vermilion/30 bg-vermilion/[0.04] px-4 py-3">
          <ShieldCheck size={14} strokeWidth={1.6} className="mt-0.5 shrink-0 text-vermilion" />
          <p className="text-[12px] leading-[1.8] text-ink-2">
            {isZh
              ? "审校写入当前关闭。服务器未配置可信操作员凭证时，审校接口会拒绝所有写操作；贡献提交仍写入本地演示存储。"
              : "Review writes are closed. Without a trusted operator credential on the server, every review write is refused; contribution submissions still go to the local demo store."}
          </p>
        </div>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line">
        <div className="flex gap-6">
          <button
            type="button"
            onClick={() => setTab("submit")}
            aria-pressed={tab === "submit"}
            className={`relative pb-3 font-sans text-[13px] transition ${
              tab === "submit" ? "text-ink" : "text-ink-3 hover:text-ink-2"
            }`}
          >
            {ui.newContribution}
            {tab === "submit" ? (
              <span className="absolute inset-x-0 -bottom-px h-px bg-vermilion" />
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => setTab("queue")}
            aria-pressed={tab === "queue"}
            className={`relative flex items-center gap-2 pb-3 font-sans text-[13px] transition ${
              tab === "queue" ? "text-ink" : "text-ink-3 hover:text-ink-2"
            }`}
          >
            {ui.reviewQueue}
            <span className="inline-flex min-w-4 items-center justify-center border border-line px-1 font-mono text-[8.5px]">
              {pending}
            </span>
            {tab === "queue" ? (
              <span className="absolute inset-x-0 -bottom-px h-px bg-vermilion" />
            ) : null}
          </button>
        </div>
        <p className="pb-3 font-mono text-[8.5px] uppercase tracking-[0.06em] text-ink-3">
          {STATIC_EXPORT
            ? isZh
              ? "静态预览 · 审校只读"
              : "Static preview · review read-only"
            : reviewWritesEnabled
              ? isZh
                ? "本地演示 · 单一操作员凭证"
                : "Local demo · single operator credential"
              : isZh
                ? "本地演示 · 审校写入关闭"
                : "Local demo · review writes closed"}
        </p>
      </div>

      {tab === "submit" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <form onSubmit={submit} className="border border-line bg-surface p-5 md:p-6">
            {success ? (
              <div className="mb-5 border border-celadon/35 bg-celadon/[0.06] p-4">
                <p className="flex items-center gap-2 font-serif text-[15px] text-celadon">
                  <CheckCircle2 size={15} strokeWidth={1.6} />
                  {isZh ? "已进入审校队列" : "Submitted for review"}
                </p>
                <p className="mt-1 font-mono text-[9px] text-ink-3">{success.id}</p>
                <div className="mt-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setTab("queue");
                      setSuccess(null);
                    }}
                    className="font-mono text-[9px] uppercase tracking-[0.06em] text-ink-2 underline underline-offset-4 hover:text-vermilion"
                  >
                    {ui.reviewQueue}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSuccess(null)}
                    className="font-mono text-[9px] uppercase tracking-[0.06em] text-ink-3 hover:text-ink"
                  >
                    {isZh ? "继续提交" : "Submit another"}
                  </button>
                </div>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mono-label">{ui.concept}</span>
                <select
                  value={conceptId}
                  onChange={(event) => setConceptId(event.target.value)}
                  className="mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-[13px] outline-none focus:border-vermilion/70"
                >
                  {conceptOptions.map((concept) => (
                    <option key={concept.id} value={concept.id}>
                      {concept.label} · {TRADITIONS[concept.tradition]?.[locale] ?? ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mono-label">{ui.languageLabel}</span>
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value as "zh" | "en")}
                  className="mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-[13px] outline-none focus:border-vermilion/70"
                >
                  <option value="zh">中文</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>

            <fieldset className="mt-4">
              <legend className="mono-label">{ui.type}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {Object.entries(CONTRIBUTION_TYPES).map(([key, value]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setType(key)}
                    aria-pressed={type === key}
                    className={`chip ${type === key ? "chip-active" : ""}`}
                  >
                    {value[locale]}
                  </button>
                ))}
              </div>
            </fieldset>

            <label className="mt-4 block">
              <span className="mono-label">{ui.title}</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                required
                placeholder={
                  isZh ? "用一句话说明这条贡献要修正或补充什么" : "One sentence on what this changes"
                }
                className="mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-[13px] outline-none placeholder:text-ink-3 focus:border-vermilion/70"
              />
            </label>

            <label className="mt-4 block">
              <span className="mono-label">{ui.body}</span>
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={5}
                maxLength={2000}
                required
                minLength={20}
                placeholder={
                  isZh
                    ? "具体说明你的依据、推理与建议修改之处。请区分文本证据、学术解释与个人推论。"
                    : "Set out your evidence, reasoning and proposed change. Distinguish textual evidence, scholarship and your own inference."
                }
                className="mt-1.5 w-full resize-y border border-line bg-paper px-3 py-2.5 text-[13px] leading-relaxed outline-none placeholder:text-ink-3 focus:border-vermilion/70"
              />
              <span className="mt-1 block text-right font-mono text-[8px] text-ink-3">
                {body.length} / 2000
              </span>
            </label>

            <label className="mt-2 block">
              <span className="mono-label">{ui.evidence}</span>
              <textarea
                value={evidence}
                onChange={(event) => setEvidence(event.target.value)}
                rows={3}
                maxLength={1200}
                required
                minLength={3}
                placeholder={
                  isZh
                    ? "给出可核查的出处：章节、版本、页码或链接。"
                    : "Give a checkable reference: chapter, edition, page or link."
                }
                className="mt-1.5 w-full resize-y border border-line bg-paper px-3 py-2.5 text-[13px] leading-relaxed outline-none placeholder:text-ink-3 focus:border-vermilion/70"
              />
            </label>

            <label className="mt-4 block">
              <span className="mono-label">
                {ui.contributor} · <span className="normal-case">{ui.optional}</span>
              </span>
              <input
                value={contributor}
                onChange={(event) => setContributor(event.target.value)}
                maxLength={60}
                placeholder={ui.anonymous}
                className="mt-1.5 w-full border border-line bg-paper px-3 py-2.5 text-[13px] outline-none placeholder:text-ink-3 focus:border-vermilion/70"
              />
            </label>

            <label className="mt-5 flex cursor-pointer items-start gap-3 border-t border-line pt-4">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-1 h-3.5 w-3.5 accent-[var(--vermilion)]"
              />
              <span className="text-[11.5px] leading-relaxed text-ink-3">{ui.consent}</span>
            </label>

            {formError ? (
              <p className="mt-3 flex items-center gap-2 border border-vermilion/30 bg-vermilion/[0.04] px-3 py-2 text-[11.5px] text-vermilion">
                <AlertCircle size={12} strokeWidth={1.6} />
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={saving || STATIC_EXPORT}
              title={STATIC_EXPORT ? (isZh ? "静态预览不提交" : "Static preview does not submit") : undefined}
              className="btn btn-primary mt-5 w-full disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  {ui.submitting}
                </>
              ) : (
                <>
                  <MessageSquarePlus size={14} strokeWidth={1.5} />
                  {ui.submitContribution}
                </>
              )}
            </button>
          </form>

          <aside className="space-y-4">
            <div className="border border-line bg-surface p-5">
              <p className="eyebrow">{isZh ? "审校规则" : "Review rules"}</p>
              <ol className="mt-3 space-y-3">
                {[
                  isZh ? "提交不会自动发布。" : "Nothing is auto-published.",
                  isZh ? "审校者必须给出理由，无论采纳与否。" : "Reviewers must give reasons, whether accepting or not.",
                  isZh ? "决定历史保留在记录中，包含时间与服务端认定的操作员。" : "Decision history is kept with time and a server-attributed operator.",
                  isZh ? "AI 不参与采纳决定，也不改写你的原文。" : "AI does not decide acceptance and does not rewrite your text.",
                ].map((item, index) => (
                  <li key={item} className="grid grid-cols-[18px_1fr] gap-2 text-[12px] leading-relaxed text-ink-2">
                    <span className="font-mono text-[9px] text-vermilion">0{index + 1}</span>
                    {item}
                  </li>
                ))}
              </ol>
            </div>

            <div className="border border-line bg-paper-deep p-5">
              <p className="eyebrow">{isZh ? "演示边界" : "Demo boundary"}</p>
              <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-3">
                {isZh
                  ? "这条流程把贡献写入当前实例的本地 JSON 文件，用于展示「提交 → 审校 → 决定历史」的状态机。贡献提交没有身份认证或反滥用；审校写入默认关闭，只有服务器配置了单一操作员凭证时才可执行。它不是用户账户、角色系统或生产审校，不能直接用于真实社区。"
                  : "This workflow writes to a local JSON file in the running instance to demonstrate the submit → review → decision-history state machine. Contribution submissions have no authentication or abuse protection. Review writes are closed by default and work only when the server is configured with a single operator credential. This is not a user account, role system or production moderation, and must not be used for a real community as-is."}
              </p>
              <ShieldCheck size={15} className="mt-4 text-celadon" strokeWidth={1.5} />
            </div>

            <div className="border border-line bg-surface p-5">
              <p className="eyebrow">{isZh ? "可以提交什么" : "What to contribute"}</p>
              <p className="mt-2 text-[11.5px] leading-[1.85] text-ink-3">
                {isZh
                  ? "可核查的纠错、译注、另一种有依据的解读，或一个明确的问题。请勿提交受版权保护的长篇译文、个人数据或未经同意的他人观点。"
                  : "Checkable corrections, translation notes, defensible alternative readings, or a precise question. Do not submit long copyrighted translations, personal data, or others' views without consent."}
              </p>
              <a
                href="https://github.com/Greatbeing/civora/blob/main/CONTRIBUTING.md"
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.06em] text-ink-2 underline-offset-4 hover:text-vermilion hover:underline"
              >
                {isZh ? "完整贡献指南" : "Full contribution guide"}
                <ChevronDown size={10} className="-rotate-90" />
              </a>
            </div>
          </aside>
        </div>
      ) : (
        <div className="mt-6">
          {reviewWritesEnabled && !STATIC_EXPORT ? (
            <div className="mb-4 border border-line bg-surface p-4">
              <label className="block">
                <span className="mono-label">
                  {isZh ? "操作员令牌" : "Operator token"}
                </span>
                <input
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  value={operatorToken}
                  onChange={(event) => setOperatorToken(event.target.value)}
                  placeholder={isZh ? "输入服务器配置的 EWC_REVIEW_TOKEN" : "Enter the server's EWC_REVIEW_TOKEN"}
                  className="mt-1.5 w-full border border-line bg-paper px-3 py-2.5 font-mono text-[11px] outline-none placeholder:text-ink-3 focus:border-vermilion/70"
                />
              </label>
              <p className="mt-2 text-[10.5px] leading-relaxed text-ink-3">
                {isZh
                  ? "仅用于本地演示的单一操作员写入；不是用户登录，也不会保存到浏览器存储。"
                  : "For local single-operator writes only. This is not a user login and is not saved to browser storage."}
              </p>
            </div>
          ) : null}
          {queueError ? (
            <div className="flex items-center justify-between gap-4 border border-vermilion/30 bg-vermilion/[0.04] px-4 py-3">
              <p className="text-[12px] text-ink-2">
                {isZh ? "无法加载审校队列。" : "Could not load the review queue."}
              </p>
              <button
                type="button"
                onClick={() => void loadQueue()}
                className="font-mono text-[9px] uppercase tracking-[0.06em] text-vermilion underline"
              >
                {ui.retry}
              </button>
            </div>
          ) : loadingQueue ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="border border-line bg-surface p-5">
                  <div className="skeleton-line h-3 w-40" />
                  <div className="skeleton-line mt-3 h-2.5 w-full" />
                  <div className="skeleton-line mt-2 h-2.5 w-3/4" />
                </div>
              ))}
            </div>
          ) : contributions.length === 0 ? (
            <p className="border border-dashed border-line px-4 py-12 text-center text-[13px] text-ink-3">
              {ui.noQueue}
            </p>
          ) : (
            <div className="space-y-3">
              {reviewError ? (
                <p className="border border-vermilion/30 bg-vermilion/[0.04] px-3 py-2 text-[11.5px] text-vermilion">
                  {reviewError}
                </p>
              ) : null}
              {contributions.map((contribution) => {
                const concept = conceptOptions.find(
                  (option) => option.id === contribution.concept_id,
                );
                const canReview =
                  reviewWritesEnabled &&
                  !STATIC_EXPORT &&
                  !contribution.seed &&
                  ["submitted", "in_review", "changes_requested"].includes(
                    contribution.status,
                  );
                return (
                  <article key={contribution.id} className="border border-line bg-surface">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusPill status={contribution.status} locale={locale} />
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.06em] text-ink-3">
                          {CONTRIBUTION_TYPES[contribution.type]?.[locale] ?? contribution.type}
                        </span>
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.06em] text-ink-3">
                          {concept?.label ?? contribution.concept_id}
                        </span>
                        {contribution.seed ? (
                          <span className="border border-line px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.05em] text-ink-3">
                            {ui.readOnlySeed}
                          </span>
                        ) : null}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[8px] text-ink-3">
                        <Clock size={9} strokeWidth={1.5} />
                        {formatDate(locale, contribution.created_at)}
                      </span>
                    </div>

                    <div className="px-4 py-4 md:px-5">
                      <h3 className="font-serif text-[16px] leading-snug text-ink">
                        {contribution.title}
                      </h3>
                      <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-2">
                        {contribution.body}
                      </p>
                      <div className="mt-3 border-l-2 border-line pl-3">
                        <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-ink-3">
                          {ui.evidence}
                        </p>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-ink-2">
                          {contribution.evidence}
                        </p>
                      </div>

                      <details className="mt-3 border-t border-line pt-2.5">
                        <summary className="cursor-pointer list-none font-mono text-[8.5px] uppercase tracking-[0.06em] text-ink-3 hover:text-ink">
                          {ui.reviewHistory} · {contribution.history.length}
                        </summary>
                        <ol className="mt-2 space-y-2">
                          {contribution.history.map((entry, index) => (
                            <li key={`${entry.at}-${index}`} className="flex gap-3 text-[10.5px] leading-relaxed">
                              <span className="w-20 shrink-0 font-mono text-[8px] text-ink-3">
                                {formatDate(locale, entry.at)}
                              </span>
                              <span>
                                <span className="font-medium text-ink-2">{entry.actor}</span>
                                <span className="text-ink-3"> · {entry.action}</span>
                                {entry.note_zh ? (
                                  <span className="block text-ink-3">
                                    {isZh ? entry.note_zh : entry.note_en ?? entry.note_zh}
                                  </span>
                                ) : null}
                              </span>
                            </li>
                          ))}
                        </ol>
                      </details>

                      {canReview ? (
                        <div className="mt-3 border-t border-line pt-3">
                          <input
                            value={reviewNotes[contribution.id] ?? ""}
                            onChange={(event) =>
                              setReviewNotes((current) => ({
                                ...current,
                                [contribution.id]: event.target.value,
                              }))
                            }
                            placeholder={ui.reviewerNote}
                            className="w-full border border-line bg-paper px-2.5 py-2 text-[11.5px] outline-none placeholder:text-ink-3 focus:border-vermilion/70"
                          />
                          <div className="mt-2 flex flex-wrap gap-2">
                            {(
                              [
                                ["approved", ui.approve, "celadon"],
                                ["changes_requested", ui.requestChanges, "gold"],
                                ["declined", ui.decline, "neutral"],
                              ] as const
                            ).map(([decision, label, tone]) => (
                              <button
                                key={decision}
                                type="button"
                                disabled={
                                  reviewing === contribution.id ||
                                  !reviewWritesEnabled ||
                                  !operatorToken.trim()
                                }
                                title={
                                  !reviewWritesEnabled
                                    ? isZh
                                      ? "服务器未配置审校写入"
                                      : "Review writes are closed on this server"
                                    : !operatorToken.trim()
                                      ? isZh
                                        ? "请先输入操作员令牌"
                                        : "Enter the operator token first"
                                      : undefined
                                }
                                onClick={() => void review(contribution.id, decision)}
                                className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[8.5px] uppercase tracking-[0.06em] transition disabled:opacity-40 ${
                                  tone === "celadon"
                                    ? "border-celadon/40 text-celadon hover:bg-celadon/[0.08]"
                                    : tone === "gold"
                                      ? "border-gold/40 text-gold hover:bg-gold/[0.08]"
                                      : "border-line text-ink-3 hover:border-line-strong hover:text-ink"
                                }`}
                              >
                                {reviewing === contribution.id ? (
                                  <Loader2 size={10} className="animate-spin" />
                                ) : decision === "approved" ? (
                                  <Check size={10} strokeWidth={2} />
                                ) : null}
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
