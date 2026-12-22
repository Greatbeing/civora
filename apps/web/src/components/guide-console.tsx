"use client";

import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  CornerDownLeft,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { answerQuestion, type GuideAnswer, type GuideLevel } from "@ewc/ai-core";
import { CORPUS_UPDATED, CORPUS_VERSION, concepts } from "@ewc/content";
import type { Locale } from "@/lib/site";
import { STATIC_EXPORT, UI, localePath } from "@/lib/site";
import { RightsBadge } from "./ui";

interface Message {
  id: string;
  role: "user" | "assistant";
  question?: string;
  answer?: GuideAnswer;
  error?: boolean;
}

function CitationChip({
  keys,
  answer,
}: {
  keys?: string[];
  answer: GuideAnswer;
}) {
  if (!keys?.length) return null;
  return (
    <sup className="ml-1 inline-flex gap-1 align-super">
      {keys.map((key) => {
        const citation = answer.citations.find((item) => item.key === key);
        return (
          <a
            key={key}
            href={`#citation-${answer.trace.workflow.replace(/[^a-zA-Z0-9]+/g, "-")}-${key}`}
            title={citation?.title}
            className="font-mono text-[11px] text-vermilion underline decoration-vermilion/30 underline-offset-2 hover:decoration-vermilion"
          >
            {key}
          </a>
        );
      })}
    </sup>
  );
}

function AnswerCard({
  message,
  locale,
  feedback,
  onFeedback,
}: {
  message: Message;
  locale: Locale;
  feedback: Record<string, "up" | "down" | undefined>;
  onFeedback: (id: string, value: "up" | "down") => void;
}) {
  const answer = message.answer;
  if (!answer) return null;
  const isZh = locale === "zh";
  const ui = UI[locale];
  const abstained = answer.status === "abstain";
  const [traceOpen, setTraceOpen] = useState(false);
  const maxScore = Math.max(
    0.001,
    ...answer.trace.retrieved.map((item) => item.score),
  );

  return (
    <article
      className={`border ${
        abstained
          ? "border-dashed border-vermilion/40 bg-vermilion/[0.025]"
          : "border-line bg-surface"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-2.5">
        <span
          className={`inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] ${
            abstained ? "text-vermilion" : "text-celadon"
          }`}
        >
          {abstained ? (
            <ShieldAlert size={11} strokeWidth={1.6} />
          ) : (
            <CheckCircle2 size={11} strokeWidth={1.6} />
          )}
          {abstained ? ui.abstained : ui.grounded}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
          {answer.trace.workflow} · {answer.trace.duration_ms}ms
        </span>
      </div>

      <div className="px-5 py-5 md:px-6">
        <p className="font-serif text-[17px] leading-[1.85] text-ink text-pretty md:text-[18px]">
          {answer.summary}
        </p>

        {answer.concepts.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {answer.concepts.map((concept) => (
              <Link
                key={concept.id}
                href={localePath(locale, `/atlas/${concept.id}`)}
                className="inline-flex items-center gap-1.5 border border-line bg-paper px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition hover:border-line-strong hover:text-vermilion"
              >
                <span className="font-serif text-[11px]">{concept.glyph}</span>
                {isZh ? concept.zh : concept.en}
                <ArrowUpRight size={9} strokeWidth={1.5} />
              </Link>
            ))}
          </div>
        ) : null}

        <div className="mt-6 space-y-6">
          {answer.sections.map((section, sectionIndex) => (
            <section key={section.id}>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.08em] text-vermilion">
                  {String(sectionIndex + 1).padStart(2, "0")}
                </span>
                <h4 className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-2">
                  {section.heading}
                </h4>
                <span className="h-px flex-1 bg-line" />
              </div>

              <div className="mt-3 space-y-3">
                {section.blocks.map((block, blockIndex) => {
                  if (block.type === "para") {
                    return (
                      <p
                        key={blockIndex}
                        className="text-[13.5px] leading-[1.9] text-ink-2"
                      >
                        {block.text}
                        <CitationChip keys={block.citations} answer={answer} />
                      </p>
                    );
                  }
                  if (block.type === "note") {
                    return (
                      <p
                        key={blockIndex}
                        className="border-l border-line pl-3 text-[12px] leading-[1.8] text-ink-3"
                      >
                        {block.text}
                      </p>
                    );
                  }
                  if (block.type === "quote") {
                    return (
                      <blockquote
                        key={blockIndex}
                        className="border-l-2 border-vermilion/50 bg-paper/60 py-3 pl-4 pr-3"
                      >
                        <p className="quote-cn text-[1.15rem] leading-[1.9]">
                          {block.text}
                          <CitationChip keys={block.citations} answer={answer} />
                        </p>
                        {block.translation ? (
                          <p className="mt-2 text-[12px] leading-[1.8] text-ink-3">
                            {block.translation}
                          </p>
                        ) : null}
                        {block.attribution ? (
                          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
                            {block.attribution}
                          </p>
                        ) : null}
                      </blockquote>
                    );
                  }
                  if (block.type === "list") {
                    const hasHeading =
                      block.items[0] && !block.items[0].startsWith("—");
                    const heading = hasHeading ? block.items[0] : null;
                    const items = hasHeading ? block.items.slice(1) : block.items;
                    return (
                      <div key={blockIndex} className="space-y-1.5">
                        {heading ? (
                          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                            {heading}
                          </p>
                        ) : null}
                        <ul className="space-y-1.5">
                          {items.map((item, itemIndex) => (
                            <li
                              key={itemIndex}
                              className="flex gap-2 text-[12.5px] leading-[1.8] text-ink-2"
                            >
                              <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-line-strong" />
                              <span>
                                {item.replace(/^—\s*/, "")}
                                {itemIndex === items.length - 1 ? (
                                  <CitationChip keys={block.citations} answer={answer} />
                                ) : null}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </section>
          ))}
        </div>

        {answer.citations.length > 0 ? (
          <div className="mt-7 border-t border-line pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
              {ui.citations} · {answer.citations.length}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {answer.citations.map((citation) => (
                <div
                  key={`${answer.trace.workflow}-${citation.key}`}
                  id={`citation-${answer.trace.workflow.replace(/[^a-zA-Z0-9]+/g, "-")}-${citation.key}`}
                  className="scroll-mt-28 border border-line bg-paper px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-vermilion">
                      {citation.key}
                    </span>
                    <RightsBadge rights={citation.rights_status} locale={locale} />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] font-medium leading-snug text-ink">
                    {citation.title}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-ink-3">
                    {citation.concept_label}
                    {citation.locator ? ` · ${citation.locator}` : ""}
                  </p>
                  {citation.url ? (
                    <a
                      href={citation.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
                    >
                      {ui.openSource}
                      <ArrowUpRight size={9} strokeWidth={1.5} />
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {answer.follow_ups.length > 0 ? (
          <div className="mt-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
              {ui.tryThis}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {answer.follow_ups.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => {
                    const input = document.getElementById(
                      "guide-input",
                    ) as HTMLTextAreaElement | null;
                    if (input) {
                      input.value = question;
                      input.focus();
                    }
                  }}
                  className="border border-line bg-paper px-2.5 py-1.5 text-left text-[12px] text-ink-2 transition hover:border-line-strong hover:text-ink"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
              {ui.feedback}
            </span>
            {(
              [
                ["up", ThumbsUp],
                ["down", ThumbsDown],
              ] as const
            ).map(([value, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => onFeedback(message.id, value)}
                aria-pressed={feedback[message.id] === value}
                aria-label={value === "up" ? ui.helpful : ui.notHelpful}
                className={`flex h-7 w-7 items-center justify-center border transition ${
                  feedback[message.id] === value
                    ? "border-celadon bg-celadon/10 text-celadon"
                    : "border-line text-ink-3 hover:border-line-strong hover:text-ink"
                }`}
              >
                <Icon size={12} strokeWidth={1.6} />
              </button>
            ))}
            {feedback[message.id] ? (
              <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-celadon">
                {ui.thanks}
              </span>
            ) : (
              <Link
                href={localePath(locale, "/dialogue")}
                className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 underline-offset-2 hover:text-vermilion hover:underline"
              >
                {ui.reportIssue}
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setTraceOpen((value) => !value)}
            className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-ink"
            aria-expanded={traceOpen}
          >
            {ui.showTrace}
            <ChevronDown
              size={11}
              className={`transition ${traceOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {traceOpen ? (
          <div className="mt-2 border border-line bg-paper p-3">
            <div className="grid gap-2">
              {answer.trace.retrieved.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 truncate font-mono text-[11px] text-ink-3">
                    {item.label}
                  </span>
                  <span className="h-1 flex-1 bg-line">
                    <span
                      className={`block h-1 ${item.direct ? "bg-vermilion" : "bg-line-strong"}`}
                      style={{ width: `${(item.score / maxScore) * 100}%` }}
                    />
                  </span>
                  <span className="w-9 shrink-0 text-right font-mono text-[11px] text-ink-3">
                    {item.score}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 border-t border-line pt-2 font-mono text-[11px] leading-relaxed text-ink-3">
              {answer.trace.method}
              <br />
              model: {answer.trace.model} · corpus: {answer.trace.corpus_version}
            </p>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function GuideConsole({
  locale,
  suggestions,
  initialQuery,
  corpusStats,
}: {
  locale: Locale;
  suggestions: string[];
  initialQuery?: string;
  corpusStats: { concepts: number; sources: number; checks: number };
}) {
  const isZh = locale === "zh";
  const ui = UI[locale];
  const [messages, setMessages] = useState<Message[]>([]);
  const [level, setLevel] = useState<GuideLevel>("intro");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<Record<string, "up" | "down" | undefined>>({});
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastAnswerRef = useRef<HTMLDivElement>(null);
  const autoAskedRef = useRef(false);

  useEffect(() => {
    if (autoAskedRef.current) return;
    const query =
      initialQuery ??
      (typeof window === "undefined"
        ? null
        : new URLSearchParams(window.location.search).get("q"));
    if (query) {
      autoAskedRef.current = true;
      void ask(query);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  useEffect(() => {
    if (loading) {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
      return;
    }
    const answer = lastAnswerRef.current;
    const container = scrollRef.current;
    if (answer && container) {
      const offset =
        answer.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop;
      container.scrollTo({ top: Math.max(0, offset - 16), behavior: "smooth" });
    }
  }, [messages, loading]);

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    const userMessage: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      question: trimmed,
    };
    setMessages((current) => [...current, userMessage]);
    setLoading(true);
    if (inputRef.current) inputRef.current.value = "";

    try {
      let answer: GuideAnswer;
      if (STATIC_EXPORT) {
        answer = answerQuestion(trimmed, concepts, {
          locale,
          level,
          corpusVersion: CORPUS_VERSION,
          corpusUpdated: CORPUS_UPDATED,
        });
      } else {
        const response = await fetch("/api/guide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: trimmed, locale, level }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        answer = (await response.json()) as GuideAnswer;
      }
      setMessages((current) => [
        ...current,
        { id: `a-${Date.now()}`, role: "assistant", answer },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        { id: `e-${Date.now()}`, role: "assistant", error: true, question: trimmed },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
      <div className="flex min-h-[620px] flex-col border border-line bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center border border-line bg-surface">
              <Sparkles size={14} className="text-vermilion" strokeWidth={1.5} />
            </span>
            <div>
              <p className="font-serif text-[15px] leading-none">{ui.guide}</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                {STATIC_EXPORT
                  ? isZh
                    ? "浏览器内组合 · 无外部模型"
                    : "composed in your browser · no external model"
                  : ui.modelNone}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 border border-line bg-surface p-0.5">
            {(
              [
                ["intro", ui.intro],
                ["study", ui.deepen],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setLevel(value)}
                aria-pressed={level === value}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition ${
                  level === value
                    ? "bg-ink text-paper"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-6 md:px-6"
          style={{ maxHeight: "min(70vh, 760px)" }}
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-center py-6">
              <span
                aria-hidden="true"
                className="font-serif text-[5rem] leading-none text-ink/10"
              >
                问
              </span>
              <h2 className="mt-4 font-serif text-[1.8rem] leading-tight">
                {ui.emptyChat}
              </h2>
              <p className="mt-3 max-w-md text-[13px] leading-[1.9] text-ink-3">
                {ui.emptyChatHint}
              </p>
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                {ui.tryThis}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void ask(suggestion)}
                    className="group flex items-center gap-2 border border-line bg-surface px-3 py-2 text-left text-[12px] text-ink-2 transition hover:border-vermilion/50 hover:text-ink"
                  >
                    {suggestion}
                    <CornerDownLeft
                      size={10}
                      className="text-ink-3 transition group-hover:text-vermilion"
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {messages.map((message, index) =>
                message.role === "user" ? (
                  <div key={message.id} className="flex flex-col items-end">
                    <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
                      {ui.asked}
                    </p>
                    <p className="mt-2 max-w-[85%] border-r-2 border-vermilion/50 pr-3 text-right font-serif text-[16px] leading-relaxed text-ink">
                      {message.question}
                    </p>
                  </div>
                ) : message.error ? (
                  <div
                    key={message.id}
                    className="border border-dashed border-vermilion/40 px-4 py-3 text-[12px] text-ink-2"
                  >
                    {ui.error}{" "}
                    <button
                      type="button"
                      onClick={() => void ask(message.question ?? "")}
                      className="ml-2 font-mono text-[11px] uppercase tracking-[0.06em] text-vermilion underline"
                    >
                      {ui.retry}
                    </button>
                  </div>
                ) : (
                  <div
                    key={message.id}
                    ref={index === messages.length - 1 ? lastAnswerRef : undefined}
                  >
                    <AnswerCard
                      message={message}
                      locale={locale}
                      feedback={feedback}
                      onFeedback={(id, value) =>
                        setFeedback((current) => ({
                          ...current,
                          [id]: current[id] === value ? undefined : value,
                        }))
                      }
                    />
                  </div>
                ),
              )}

              {loading ? (
                <div className="border border-line bg-surface p-5">
                  <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
                    <Loader2 size={11} className="animate-spin" />
                    {ui.loading}
                  </p>
                  <div className="mt-4 space-y-2">
                    {[92, 78, 84, 60].map((width) => (
                      <div
                        key={width}
                        className="skeleton-line h-2.5"
                        style={{ width: `${width}%` }}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void ask(inputRef.current?.value ?? "");
          }}
          className="border-t border-line p-3 md:p-4"
        >
          <div className="flex items-end gap-2 border border-line bg-surface p-2 transition focus-within:border-vermilion/70">
            <textarea
              id="guide-input"
              ref={inputRef}
              rows={2}
              defaultValue={initialQuery ?? ""}
              placeholder={ui.askPlaceholder}
              aria-label={ui.askPlaceholder}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void ask(event.currentTarget.value);
                }
              }}
              className="max-h-32 flex-1 resize-none bg-transparent px-1 py-1 font-serif text-[14px] leading-relaxed outline-none placeholder:text-ink-3"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label={ui.send}
              className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink text-paper transition hover:bg-vermilion disabled:opacity-40"
            >
              {loading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Send size={14} strokeWidth={1.5} />
              )}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
              Enter ↵ · Shift + Enter · {ui.intro}/{ui.deepen}
            </p>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
              {ui.citations} → {ui.sourceLedger}
            </p>
          </div>
        </form>
      </div>

      <aside className="space-y-4">
        <div className="border border-line bg-surface p-4">
          <p className="eyebrow">{ui.corpus}</p>
          <dl className="mt-3 space-y-2.5 text-[12px]">
            {[
              [ui.concepts, String(corpusStats.concepts)],
              [ui.sources, String(corpusStats.sources)],
              [isZh ? "内部接地检查" : "Grounding checks", `${corpusStats.checks}/30`],
              [isZh ? "外部生成模型" : "External model", isZh ? "未使用" : "None"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-2 border-b border-line pb-2 last:border-0 last:pb-0">
                <dt className="text-ink-3">{label}</dt>
                <dd className="font-mono text-[11px] text-ink-2">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 border-t border-line pt-2 font-mono text-[11px] uppercase leading-relaxed tracking-[0.06em] text-ink-3">
            {isZh
              ? "语料库 v0.1 · 全部 L1 草稿"
              : "Corpus v0.1 · all L1 drafts"}
          </p>
        </div>

        <div className="border border-line bg-surface p-4">
          <p className="eyebrow">{isZh ? "它不会做什么" : "What it will not do"}</p>
          <ul className="mt-3 space-y-2.5">
            {[
              isZh ? "连接开放互联网自由作答" : "Answer freely from the open internet",
              isZh ? "发明引文或伪造页码" : "Invent citations or page numbers",
              isZh ? "评价文明或传统的优劣" : "Rank civilisations or traditions",
              isZh ? "自动发布 AI 生成的内容" : "Auto-publish AI-generated content",
            ].map((item) => (
              <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-ink-2">
                <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-vermilion" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-line bg-paper-deep p-4">
          <BookOpen size={15} className="text-ink-3" strokeWidth={1.5} />
          <p className="mt-2 font-serif text-[12.5px] leading-[1.8] text-ink-2">
            {isZh
              ? "向导的回答是阅读的起点，不是终点。请沿引文回到原文，再决定你是否同意。"
              : "A guide answer is a starting point, not a conclusion. Follow the citations back to the text before deciding whether you agree."}
          </p>
          <Link
            href={localePath(locale, "/developers")}
            className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
          >
            {isZh ? "查看评测报告" : "See the evaluation report"}
            <ArrowUpRight size={9} strokeWidth={1.5} />
          </Link>
        </div>
      </aside>
    </div>
  );
}
