import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "./brand-mark";
import type { Locale } from "@/lib/site";
import { BRAND, NAV, STATIC_EXPORT, localePath } from "@/lib/site";

const REPO = "https://github.com/Greatbeing/civora";

export function Footer({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";

  const columns = [
    {
      title: isZh ? "探索" : "Explore",
      links: NAV.filter((item) =>
        ["questions", "atlas", "compare", "bridge", "paths"].includes(item.key),
      ).map(
        (item) => ({ label: item[locale], href: localePath(locale, item.path) }),
      ),
    },
    {
      title: isZh ? "共建" : "Build with us",
      links: [
        { label: isZh ? "对话公地" : "Dialogue Commons", href: localePath(locale, "/dialogue") },
        { label: isZh ? "开发者平台" : "Developers", href: localePath(locale, "/developers") },
        { label: "GitHub", href: REPO, external: true },
        {
          label: isZh ? "贡献指南" : "Contributing",
          href: `${REPO}/blob/main/CONTRIBUTING.md`,
          external: true,
        },
      ],
    },
    {
      title: isZh ? "项目" : "Project",
      links: [
        { label: isZh ? "愿景与方法" : "Vision & method", href: localePath(locale, "/about") },
        {
          label: isZh ? "项目状态" : "Project status",
          href: `${REPO}/blob/main/docs/PROJECT_STATUS.md`,
          external: true,
        },
        {
          label: isZh ? "许可说明" : "Licence map",
          href: `${REPO}/blob/main/LICENSES.md`,
          external: true,
        },
        {
          label: isZh ? "决策日志" : "Decision log",
          href: `${REPO}/blob/main/docs/DECISION_LOG.md`,
          external: true,
        },
      ],
    },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-line bg-paper-deep">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -top-16 select-none font-serif text-[13rem] leading-none text-ink/[0.035] md:text-[20rem]"
      >
        {BRAND.watermark}
      </div>

      <div className="wrap relative py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_repeat(3,minmax(0,0.8fr))]">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark size={36} />
              <div>
                <p className="font-serif text-lg tracking-[0.04em]">{BRAND.zh}</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-2">
                  {BRAND.en}
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-sm font-serif text-[1.35rem] leading-[1.5] text-ink text-pretty">
              {isZh ? BRAND.zhTagline : BRAND.enTagline}
            </p>
            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-ink-2">
              {isZh ? BRAND.missionZh : BRAND.missionEn}
            </p>
            <div className="mt-6 flex w-fit overflow-hidden border border-line">
              <a
                href={`${REPO}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 bg-surface px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2 transition hover:text-vermilion"
              >
                GitHub · Apache-2.0
                <ArrowUpRight size={11} strokeWidth={1.5} />
              </a>
              <span className="bg-[#a3342b] px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-[#f8f2e6]">
                CC BY 4.0
              </span>
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="eyebrow mb-4 text-ink-2">{column.title}</p>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-1 text-[13px] text-ink-2 transition hover:text-ink"
                      >
                        {link.label}
                        <ArrowUpRight
                          size={10}
                          className="text-ink-3 transition group-hover:text-vermilion"
                        />
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-[13px] text-ink-2 transition hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-2">
            © 2026 East-West Commons ·{" "}
            {STATIC_EXPORT
              ? isZh
                ? "研究预览 · GitHub Pages 静态版"
                : "Research preview · GitHub Pages static edition"
              : isZh
                ? "研究预览 · 尚未公开发布"
                : "Research preview · not publicly launched"}
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-2">
            {isZh
              ? "以开放方式构建 · 以严谨方式呈现"
              : "Built in the open · presented with care"}
          </p>
        </div>
      </div>
    </footer>
  );
}
