import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/noto-sans-sc";
import "@fontsource/noto-serif-sc/400.css";
import "@fontsource/noto-serif-sc/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "../globals.css";

import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { buildSearchIndex } from "@/lib/search";
import { BRAND, DEFAULT_LOCALE, LOCALES, isLocale } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4efe3" },
    { media: "(prefers-color-scheme: dark)", color: "#121310" },
  ],
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://eastwestcommons.org",
  ),
  title: {
    default: `${BRAND.zh} · ${BRAND.en}`,
    template: `%s · ${BRAND.zh}`,
  },
  description:
    "东西会客厅（East-West Commons）是一个以可追溯来源为基础、双语、开放的跨文明理解与对话平台。An open, source-grounded commons for cross-civilizational understanding.",
  applicationName: "East-West Commons",
  authors: [{ name: "East-West Commons contributors" }],
  keywords: [
    "civilization",
    "Confucianism",
    "Daoism",
    "Buddhism",
    "cross-cultural",
    "humanities",
    "open source",
    "文明",
    "儒家",
    "道家",
    "佛教",
  ],
  openGraph: {
    title: `${BRAND.zh} · ${BRAND.en}`,
    description: BRAND.missionZh,
    type: "website",
    images: [{ url: "/art/hero-ink.jpg", width: 1536, height: 864, alt: "" }],
  },
  alternates: {
    canonical: `/${DEFAULT_LOCALE}`,
    languages: { "zh-Hans": "/zh", en: "/en" },
  },
  robots: { index: true, follow: true },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const searchIndex = buildSearchIndex(locale);

  return (
    <html lang={locale === "zh" ? "zh-Hans" : "en"} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('ewc-theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}try{if(sessionStorage.getItem('ewc-overture-entered')==='1'){document.documentElement.dataset.overture='done';}}catch(e){}`,
          }}
        />
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<style>.overture{display:none!important}</style>`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[100] opacity-[0.028] mix-blend-multiply dark:opacity-[0.05] dark:mix-blend-screen"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            backgroundRepeat: "repeat",
            backgroundSize: "220px 220px",
          }}
        />
        <Header locale={locale} searchIndex={searchIndex} />
        <main id="main" className="pt-[72px]">
          {children}
        </main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
