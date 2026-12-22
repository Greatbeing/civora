import type { Metadata } from "next";
import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";

import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/noto-sans-sc";
import "@fontsource/noto-serif-sc/400.css";
import "@fontsource/noto-serif-sc/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 — 未收录 · Not in the corpus",
  robots: { index: false, follow: false },
};

/**
 * Global 404 for a root layout that lives at `app/[locale]`.
 * It bypasses the locale layout, so it imports the type system itself and
 * stays deliberately bilingual: we cannot know the visitor's language here.
 */
export default function GlobalNotFound() {
  return (
    <html lang="zh-Hans">
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(location.pathname.indexOf("/en")===0){document.documentElement.lang="en"}}catch(e){}',
          }}
        />
        <main className="wrap flex min-h-screen flex-col justify-center py-16">
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <div>
              <p className="font-serif text-[15px] leading-none">东西会客厅</p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
                East-West Commons
              </p>
            </div>
          </div>

          <p className="eyebrow mt-12">404 — 未收录 / Not in the corpus</p>
          <h1 className="display mt-5 max-w-3xl text-[clamp(2.4rem,5vw,4rem)]">
            这条记录还没有被写下来。
            <span className="mt-2 block text-ink-3">
              This record has not been written yet.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-[14px] leading-[1.9] text-ink-2">
            可能是一次误拼，也可能是一个我们尚未覆盖的概念。后者不是失败——它提醒我们这条路径还没有走到那里。
          </p>
          <p className="mt-2 max-w-xl text-[13px] leading-[1.9] text-ink-3">
            It may be a typo, or a concept we have not covered yet. The latter is not a
            failure; it marks where this path has not reached.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/zh/atlas" className="btn btn-primary">
              浏览中文目录
            </Link>
            <Link href="/en/atlas" className="btn btn-ghost">
              Browse the English atlas
            </Link>
            <Link href="/zh/bridge" className="btn btn-ghost">
              向向导提问 / Ask the guide
            </Link>
          </div>

          <p className="mt-12 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">
            Research preview · 12 records · L1 editorial review · 2026
          </p>
        </main>
      </body>
    </html>
  );
}
