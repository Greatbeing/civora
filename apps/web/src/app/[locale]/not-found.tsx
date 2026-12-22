import Link from "next/link";

/**
 * Locale-scoped 404. It cannot receive route params, but the locale layout sets
 * `<html lang>`, so CSS selects the matching language block.
 */
export default function LocaleNotFound() {
  return (
    <section className="wrap flex min-h-[70vh] flex-col justify-center py-16">
      <div className="locale-zh">
        <p className="eyebrow">404 — 未收录</p>
        <h1 className="display mt-5 max-w-2xl text-[clamp(2.4rem,5vw,4rem)]">
          这条记录还没有被写下来。
        </h1>
        <p className="mt-5 max-w-lg text-[14px] leading-[1.9] text-ink-2">
          可能是一次误拼，也可能是一个我们尚未覆盖的概念。后者不是失败——它提醒我们这条路径还没有走到那里。你可以从目录重新开始，或直接向向导提出这个问题，看现有材料能回答到哪里。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/zh/atlas" className="btn btn-primary">
            浏览概念目录
          </Link>
          <Link href="/zh/bridge" className="btn btn-ghost">
            向向导提问
          </Link>
          <Link href="/en/atlas" className="btn btn-ghost">
            English index
          </Link>
        </div>
      </div>

      <div className="locale-en">
        <p className="eyebrow">404 — Not in the corpus</p>
        <h1 className="display mt-5 max-w-2xl text-[clamp(2.4rem,5vw,4rem)]">
          This record has not been written yet.
        </h1>
        <p className="mt-5 max-w-lg text-[14px] leading-[1.9] text-ink-2">
          It may be a typo, or a concept we have not covered. The latter is not a failure — it
          shows where this path has not yet reached. Start again from the index, or put the
          question to the guide and see how far the current material goes.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/en/atlas" className="btn btn-primary">
            Browse the atlas
          </Link>
          <Link href="/en/bridge" className="btn btn-ghost">
            Ask the guide
          </Link>
          <Link href="/zh/atlas" className="btn btn-ghost">
            中文目录
          </Link>
        </div>
      </div>

      <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3">
        Research preview · 12 records · L1 editorial review
      </p>
    </section>
  );
}
