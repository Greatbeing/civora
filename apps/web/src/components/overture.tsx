"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { BrandMark } from "./brand-mark";
import { LocaleSwitch } from "./locale-switch";
import type { Locale } from "@/lib/site";
import { BRAND, localePath } from "@/lib/site";

const MARK_PATH = "M84 12 H12 V84 H84 V28 H28 V68 H68 V48 H48";

/** One module-level flag per page load: entering is a threshold, not a loop. */
let enteredThisLoad = false;

const STORAGE_KEY = "ewc-overture-entered";

function hasEnteredSession() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function Plan() {
  return (
    <svg
      viewBox="4 4 88 88"
      className="overture__plan"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 18 V4 H18 M86 4 H92 V18 M92 86 V92 H86 M18 92 H4 V86"
        className="overture__plan-frame"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.3}
      />
      <path
        d={MARK_PATH}
        className="overture__plan-halo"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="square"
      />
      <path
        d={MARK_PATH}
        className="overture__plan-line"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.42}
        strokeLinecap="square"
        pathLength={1}
      />
      <rect
        x="40"
        y="40"
        width="16"
        height="16"
        className="overture__plan-node"
        fill="var(--vermilion)"
      />
    </svg>
  );
}

const COPY = {
  zh: {
    label: "入场：回廊",
    skip: "跳过",
    enter: "推门，进入东西会客厅",
    cue: "按门 · 进入",
    cueEn: "PUSH THE GATE · ENTER",
    line: "一条线，回到源头。",
  },
  en: {
    label: "Overture: The Cloister Walk",
    skip: "Skip",
    enter: "Push the gate and enter East-West Commons",
    cue: "PUSH · ENTER",
    cueEn: "THE GATE IS THE DOOR",
    line: "One line, returning to the source.",
  },
} as const;

export function Overture({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const [active, setActive] = useState(() => !enteredThisLoad);
  const [opening, setOpening] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const gateRef = useRef<HTMLButtonElement>(null);
  const enterRef = useRef<() => void>(() => {});
  const timerRef = useRef<number | null>(null);

  const finish = useCallback(() => {
    enteredThisLoad = true;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setOpening(false);
    document.documentElement.dataset.overture = "done";
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* storage unavailable */
    }
    setActive(false);
  }, []);

  useEffect(() => {
    if (hasEnteredSession()) {
      enteredThisLoad = true;
      document.documentElement.dataset.overture = "done";
      if (active) setActive(false);
      return;
    }

    if (!active) {
      document.documentElement.dataset.overture = "done";
      return;
    }

    const root = document.documentElement;
    root.dataset.overture = "active";
    window.scrollTo(0, 0);

    const dialog = dialogRef.current;
    const main = dialog?.closest("main");
    const page = main
      ? Array.from(main.children).filter((node) => node !== dialog)
      : [];
    const header = document.querySelector("header");
    const footer = document.querySelector("footer");
    const locked = [...page, header, footer].filter(
      (node): node is HTMLElement => node instanceof HTMLElement,
    );
    locked.forEach((node) => node.setAttribute("inert", ""));

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    dialogRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish();
      }
      if (event.key === "Enter") {
        const focused = document.activeElement;
        if (focused === dialogRef.current || focused === document.body) {
          event.preventDefault();
          enterRef.current();
        }
      }
      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        const focusables = dialog
          ? Array.from(
              dialog.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled])',
              ),
            )
          : [];
        if (!dialog || focusables.length === 0) return;

        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const focused = document.activeElement;

        if (
          !event.shiftKey &&
          (focused === last || !dialog.contains(focused))
        ) {
          event.preventDefault();
          first.focus();
        } else if (
          event.shiftKey &&
          (focused === first || focused === dialog || !dialog.contains(focused))
        ) {
          event.preventDefault();
          last.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      window.removeEventListener("keydown", onKeyDown);
      locked.forEach((node) => node.removeAttribute("inert"));
      document.body.style.overflow = previousOverflow;
    };
  }, [active, finish]);

  const enter = () => {
    if (opening) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    setOpening(true);
    document.documentElement.dataset.overture = "opening";
    timerRef.current = window.setTimeout(finish, 1180);
  };
  enterRef.current = enter;

  if (!active) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={copy.label}
      tabIndex={-1}
      className="overture"
      data-opening={opening ? "true" : "false"}
    >
      <div className="overture__panel overture__panel--left" aria-hidden="true">
        <span className="overture__wash" />
        <Plan />
        <span className="overture__gutter" />
      </div>
      <div className="overture__panel overture__panel--right" aria-hidden="true">
        <span className="overture__wash" />
        <Plan />
        <span className="overture__gutter" />
      </div>

      <span className="overture__seam" aria-hidden="true" />

      <div className="overture__bar">
        <div className="wrap overture__bar-inner">
          <div className="overture__brand">
            <BrandMark size={40} />
            <div className="overture__brand-text">
              <p>{BRAND.zh}</p>
              <p>{BRAND.en}</p>
            </div>
          </div>
          <div className="overture__tools">
            <LocaleSwitch locale={locale} pathname={localePath(locale)} />
            <button type="button" className="overture__skip" onClick={finish}>
              {copy.skip}
            </button>
          </div>
        </div>
      </div>

      <button
        ref={gateRef}
        type="button"
        className="overture__gate"
        onClick={enter}
        aria-label={copy.enter}
        aria-describedby="overture-cue"
      >
        <span className="overture__gate-slit" aria-hidden="true" />
      </button>

      <p className="overture__cue" id="overture-cue">
        <span>{copy.cue}</span>
        <span className="overture__cue-en">{copy.cueEn}</span>
      </p>

      <div className="overture__foot">
        <div className="wrap overture__foot-inner">
          <p className="overture__line">{copy.line}</p>
        </div>
      </div>
    </div>
  );
}
