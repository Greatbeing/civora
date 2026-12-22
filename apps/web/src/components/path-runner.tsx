"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/site";
import { UI } from "@/lib/site";

export interface RunnerStep {
  id: string;
  conceptId: string;
  conceptLabel: string;
  title: string;
  prompt: string;
  href: string;
}

export interface RunnerQuestion {
  prompt: string;
  options: { id: string; text: string }[];
  answerId: string;
  explanation: string;
}

interface PathState {
  done: string[];
  before?: string;
  after?: string;
}

function QuestionCard({
  label,
  hint,
  question,
  chosen,
  onChoose,
  retryLabel,
  isZh,
}: {
  label: string;
  hint: string;
  question: RunnerQuestion;
  chosen?: string;
  onChoose: (id: string) => void;
  retryLabel: string;
  isZh: boolean;
}) {
  const answered = Boolean(chosen);
  const correct = chosen === question.answerId;

  return (
    <div className="border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-2.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-vermilion">
          {label}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
          {hint}
        </span>
      </div>
      <div className="px-5 py-5">
        <p className="font-serif text-[17px] leading-snug text-ink">{question.prompt}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {question.options.map((option) => {
            const isChosen = chosen === option.id;
            const isAnswer = option.id === question.answerId;
            const showAnswer = answered && isAnswer;
            return (
              <button
                key={option.id}
                type="button"
                disabled={answered}
                onClick={() => onChoose(option.id)}
                className={`flex items-start gap-2.5 border px-3 py-2.5 text-left text-[12px] leading-relaxed transition disabled:cursor-default ${
                  showAnswer
                    ? "border-celadon/45 bg-celadon/[0.07] text-ink"
                    : isChosen
                      ? "border-vermilion/40 bg-vermilion/[0.05] text-ink"
                      : "border-line text-ink-2 enabled:hover:border-line-strong enabled:hover:bg-paper"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border font-mono text-[11px] uppercase ${
                    showAnswer
                      ? "border-celadon text-celadon"
                      : isChosen
                        ? "border-vermilion text-vermilion"
                        : "border-line text-ink-3"
                  }`}
                >
                  {option.id}
                </span>
                <span>{option.text}</span>
              </button>
            );
          })}
        </div>

        {answered ? (
          <div className="mt-4 border-t border-line pt-3">
            <p
              className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] ${
                correct ? "text-celadon" : "text-vermilion"
              }`}
            >
              {correct ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
              {correct
                ? isZh
                  ? "判断成立"
                  : "That holds"
                : isZh
                  ? "再想一步"
                  : "Consider again"}
            </p>
            <p className="mt-2 text-[12.5px] leading-[1.85] text-ink-2">{question.explanation}</p>
            <button
              type="button"
              onClick={() => onChoose("")}
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-ink"
            >
              <RotateCcw size={10} strokeWidth={1.6} />
              {retryLabel}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function PathRunner({
  locale,
  pathId,
  steps,
  before,
  after,
  nextPath,
}: {
  locale: Locale;
  pathId: string;
  steps: RunnerStep[];
  before: RunnerQuestion;
  after: RunnerQuestion;
  nextPath?: { title: string; href: string };
}) {
  const isZh = locale === "zh";
  const ui = UI[locale];
  const storageKey = `ewc-path:${pathId}`;
  const [state, setState] = useState<PathState>({ done: [] });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PathState>;
        setState({
          done: Array.isArray(parsed.done) ? parsed.done : [],
          before: typeof parsed.before === "string" ? parsed.before : undefined,
          after: typeof parsed.after === "string" ? parsed.after : undefined,
        });
      }
    } catch {
      /* ignore malformed progress */
    }
    setHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      /* storage may be unavailable */
    }
  }, [hydrated, state, storageKey]);

  const doneCount = useMemo(
    () => steps.filter((step) => state.done.includes(step.id)).length,
    [steps, state.done],
  );
  const complete = doneCount === steps.length && Boolean(state.after);

  function toggleStep(id: string) {
    setState((current) => ({
      ...current,
      done: current.done.includes(id)
        ? current.done.filter((item) => item !== id)
        : [...current.done, id],
    }));
  }

  function reset() {
    setState({ done: [] });
  }

  return (
    <div className="space-y-8">
      <QuestionCard
        label={isZh ? "入场问题 · 先凭直觉" : "Before you start · answer intuitively"}
        hint={isZh ? "不计分 · 可重置" : "Not scored · resettable"}
        question={before}
        chosen={state.before}
        onChoose={(id) => setState((current) => ({ ...current, before: id || undefined }))}
        retryLabel={ui.resetProgress}
        isZh={isZh}
      />

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
          <div>
            <p className="eyebrow">{isZh ? "四站路径" : "Four stops"}</p>
            <p className="mt-1.5 font-serif text-xl text-ink">
              {isZh ? "按顺序读，或直接跳到你在意的一站。" : "Read in order, or jump to the stop you care about."}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3">
              {doneCount} / {steps.length} {isZh ? "完成" : "done"}
            </p>
            <div className="mt-1.5 h-[2px] w-28 bg-line">
              <div
                className="h-full bg-vermilion transition-all duration-500"
                style={{ width: `${(doneCount / steps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <ol className="mt-1">
          {steps.map((step, index) => {
            const done = state.done.includes(step.id);
            return (
              <li key={step.id} className="relative grid gap-4 border-b border-line py-5 md:grid-cols-[auto_1fr_auto] md:items-start md:gap-6">
                <div className="flex items-center gap-3 md:block">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center border font-mono text-[11px] transition ${
                      done
                        ? "border-celadon bg-celadon text-paper"
                        : "border-line-strong bg-surface text-ink-2"
                    }`}
                  >
                    {done ? <Check size={13} strokeWidth={2} /> : String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={step.href}
                      className="font-serif text-[17px] leading-snug text-ink underline-offset-4 transition hover:text-vermilion hover:underline"
                    >
                      {step.title}
                    </Link>
                    <span className="border border-line px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.05em] text-ink-3">
                      {step.conceptLabel}
                    </span>
                  </div>
                  <p className="mt-2 max-w-2xl text-[12.5px] leading-[1.85] text-ink-2">
                    {step.prompt}
                  </p>
                  <Link
                    href={step.href}
                    className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
                  >
                    {ui.readRecord}
                    <ArrowUpRight size={10} strokeWidth={1.6} />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-pressed={done}
                  className={`justify-self-start border px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition md:justify-self-end ${
                    done
                      ? "border-celadon/40 text-celadon"
                      : "border-line text-ink-3 hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {done ? ui.markDone : ui.markRead}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-3 transition hover:text-vermilion"
          >
            <RotateCcw size={9} strokeWidth={1.6} />
            {ui.resetProgress}
          </button>
        </div>
      </section>

      <QuestionCard
        label={isZh ? "离场问题 · 再判断一次" : "At the end · judge again"}
        hint={isZh ? "与入场问题对照" : "Compare with your first answer"}
        question={after}
        chosen={state.after}
        onChoose={(id) => setState((current) => ({ ...current, after: id || undefined }))}
        retryLabel={ui.resetProgress}
        isZh={isZh}
      />

      {complete ? (
        <div className="border border-celadon/35 bg-celadon/[0.06] p-5 md:p-6">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-celadon">
            <CheckCircle2 size={13} strokeWidth={1.8} />
            {isZh ? "路径已完成" : "Path complete"}
          </p>
          <p className="mt-3 max-w-2xl font-serif text-xl leading-snug text-ink">
            {isZh
              ? "现在试着把它讲给一个不同意你的人听。"
              : "Now try explaining it to someone who disagrees."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href={`/${locale}/bridge`}
              className="btn btn-primary"
            >
              {isZh ? "带着问题去向导" : "Take a question to the guide"}
              <ArrowRight size={13} strokeWidth={1.6} />
            </Link>
            {nextPath ? (
              <Link
                href={nextPath.href}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-ink-2 transition hover:text-vermilion"
              >
                {isZh ? "下一条路径" : "Next path"} · {nextPath.title}
                <ArrowUpRight size={11} strokeWidth={1.5} />
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
