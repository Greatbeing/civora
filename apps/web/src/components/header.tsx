"use client";

import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LocaleSwitch } from "./locale-switch";
import { SearchPalette } from "./search-palette";
import { ThemeToggle } from "./theme-toggle";
import { BrandMark } from "./brand-mark";
import type { SearchItem } from "@/lib/search";
import type { Locale } from "@/lib/site";
import { BRAND, NAV, UI, localePath } from "@/lib/site";

export function Header({
  locale,
  searchIndex,
}: {
  locale: Locale;
  searchIndex: SearchItem[];
}) {
  const ui = UI[locale];
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const isActive = (path: string) =>
    pathname === localePath(locale, path) ||
    pathname.startsWith(`${localePath(locale, path)}/`);

  const isHome =
    pathname === localePath(locale) || pathname === `${localePath(locale)}/`;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:border focus:border-ink focus:bg-paper focus:px-4 focus:py-2 focus:text-sm"
      >
        {ui.skip}
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-[70] transition-all duration-300 ${
          scrolled
            ? "border-b border-line bg-paper/90 backdrop-blur-md"
            : isHome
              ? "border-b border-transparent bg-transparent"
              : "border-b border-transparent bg-paper/60 backdrop-blur-sm"
        }`}
      >
        <div className="wrap flex h-[72px] items-center justify-between gap-4">
          <Link
            href={localePath(locale)}
            className="group flex items-center gap-3"
            aria-label={`${BRAND.zh} / ${BRAND.en}`}
          >
            <BrandMark size={40} />
            <span className="hidden flex-col leading-none sm:flex">
              <span className="font-serif text-[17px] tracking-[0.04em] text-ink">
                {BRAND.zh}
              </span>
              <span className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
                {BRAND.en}
              </span>
            </span>
          </Link>

          <nav aria-label={ui.menu} className="hidden items-center gap-5 xl:flex">
            {NAV.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.key}
                  href={localePath(locale, item.path)}
                  aria-current={active ? "page" : undefined}
                  className={`group relative py-2 font-sans text-[13px] tracking-[0.02em] transition ${
                    active ? "text-ink" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {item[locale]}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-px bg-vermilion transition-all duration-300 ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="mr-1 hidden items-center gap-2 border border-line px-2.5 py-1.5 text-ink-3 transition hover:border-line-strong hover:text-ink md:flex"
              aria-label={ui.search}
            >
              <Search size={13} strokeWidth={1.5} />
              <span className="font-sans text-[11px]">{ui.search}</span>
              <span className="font-mono text-[11px] text-ink-3">⌘K</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-9 items-center justify-center text-ink-2 transition hover:text-ink md:hidden"
              aria-label={ui.search}
            >
              <Search size={16} strokeWidth={1.5} />
            </button>
            <LocaleSwitch locale={locale} pathname={pathname} />
            <ThemeToggle locale={locale} />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="ml-1 flex h-9 w-9 items-center justify-center text-ink-2 transition hover:text-ink xl:hidden"
              aria-label={ui.menu}
              aria-expanded={menuOpen}
            >
              <Menu size={18} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-[80] flex flex-col bg-paper xl:hidden animate-fade">
          <div className="wrap flex h-[72px] items-center justify-between">
            <Link
              href={localePath(locale)}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3"
            >
              <BrandMark size={40} />
              <span className="font-serif text-[17px]">{BRAND.zh}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={ui.close}
              className="flex h-10 w-10 items-center justify-center border border-line text-ink-2"
            >
              <X size={18} strokeWidth={1.5} />
            </button>
          </div>

          <nav className="wrap flex flex-1 flex-col justify-center gap-1 pb-8">
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={localePath(locale, item.path)}
                onClick={() => setMenuOpen(false)}
                className="group flex items-baseline justify-between border-b border-line py-4"
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-mono text-[11px] text-vermilion">{item.num}</span>
                  <span className="font-serif text-[2rem] leading-none text-ink">
                    {item[locale]}
                  </span>
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-ink-3 transition group-hover:text-vermilion"
                  strokeWidth={1.5}
                />
              </Link>
            ))}
          </nav>

          <div className="wrap flex items-center justify-between border-t border-line py-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
              {BRAND.en}
            </p>
            <div className="flex items-center gap-2">
              <LocaleSwitch locale={locale} pathname={pathname} />
              <ThemeToggle locale={locale} />
            </div>
          </div>
        </div>
      ) : null}

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        locale={locale}
        items={searchIndex}
      />
    </>
  );
}
