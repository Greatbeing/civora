"use client";

import Link from "next/link";
import type { Locale } from "@/lib/site";
import { UI } from "@/lib/site";

export function LocaleSwitch({
  locale,
  pathname,
}: {
  locale: Locale;
  pathname: string;
}) {
  const target: Locale = locale === "zh" ? "en" : "zh";
  const swapped = pathname.replace(/^\/(zh|en)(?=\/|$)/, `/${target}`);
  const href = swapped.startsWith(`/${target}`) ? swapped : `/${target}`;

  return (
    <Link
      href={href}
      hrefLang={target === "zh" ? "zh-Hans" : "en"}
      onClick={() => {
        try {
          document.cookie = `ewc-locale=${target}; path=/; max-age=31536000; samesite=lax`;
        } catch {
          /* cookies may be unavailable */
        }
      }}
      aria-label={UI[locale].language}
      className="flex h-9 items-center gap-1.5 px-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3 transition hover:text-ink"
    >
      <span className={locale === "zh" ? "text-ink" : "text-ink-3"}>中</span>
      <span aria-hidden="true" className="text-line-strong">/</span>
      <span className={locale === "en" ? "text-ink" : "text-ink-3"}>EN</span>
    </Link>
  );
}
