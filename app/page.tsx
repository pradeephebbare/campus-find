import Link from "next/link";
import { db, categories } from "@/lib/db";
import { Grid } from "./parts";
import { HeroTagStack, Reveal } from "./motion";

const steps = [
  {
    num: "01",
    title: "Post with a hidden detail",
    body: "Describe what you lost or found publicly, then lock one identifying clue inside the private vault.",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2H6a2 2 0 0 0-2 2v6l8.5 8.5a2.12 2.12 0 0 0 3 0l4-4a2.12 2.12 0 0 0 0-3L12 2Z" />
        <circle cx="8.5" cy="6.5" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    num: "02",
    title: "Submit private proof",
    body: "The owner or finder sends a claim explaining the hidden mark, sticker, or contents—visible only to reviewers.",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    num: "03",
    title: "Verify & hand over safely",
    body: "Once the proof matches and the claim is approved, coordinate a safe campus pickup with confidence.",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="m16 11 2 2 4-4" />
      </svg>
    ),
  },
];

export default async function Home() {
  const { data, error } = await (await db())
    .from("items")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(6);
  if (error) throw new Error("load");

  return (
    <div className="space-y-16">
      {/* Hero section */}
      <section className="grid items-center gap-10 pt-4 pb-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:pt-8">
        <div>
          <div className="animate-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-[#173f2f]/15 bg-[#fffdf8]/90 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#173f2f] shadow-sm">
            <span className="pulse-dot" />
            <span>Private-Clue Campus Recovery</span>
          </div>

          <h1
            style={{ "--delay": "70ms" } as React.CSSProperties}
            className="animate-fade-up mb-5 text-[#173f2f]"
          >
            Lost it on campus?
            <br />
            <span className="italic font-normal text-[#22543f]">
              Let’s get it home.
            </span>
          </h1>

          <p
            style={{ "--delay": "130ms" } as React.CSSProperties}
            className="animate-fade-up mb-7 max-w-xl text-lg leading-relaxed text-[#55665c]"
          >
            Report what you’ve lost or picked up. Identifying details stay private,
            so only the real owner can prove it’s theirs.
          </p>

          {/* Elevated Search Bar */}
          <form
            action="/browse"
            style={{ "--delay": "190ms" } as React.CSSProperties}
            className="animate-fade-up group flex max-w-xl flex-col gap-2 rounded-2xl border border-[#173f2f]/15 bg-[#fffdf8] p-2 shadow-[0_14px_34px_-12px_rgba(23,63,47,0.14)] transition-shadow duration-300 focus-within:border-[#173f2f]/35 focus-within:shadow-[0_16px_40px_-10px_rgba(230,162,39,0.28)] sm:flex-row sm:items-center sm:rounded-full"
          >
            <div className="flex flex-1 items-center gap-2.5 pl-3">
              <svg
                className="h-5 w-5 shrink-0 text-[#55665c] transition-colors group-focus-within:text-[#173f2f]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                name="q"
                aria-label="Search listings"
                placeholder="Blue bottle, library, AirPods…"
                className="!border-0 !bg-transparent !px-1 !py-2 !shadow-none focus:!ring-0"
              />
            </div>
            <button className="btn btn-primary shrink-0 !px-6 !py-2.5">
              Search
            </button>
          </form>

          {/* Dual Primary CTAs */}
          <div
            style={{ "--delay": "250ms" } as React.CSSProperties}
            className="animate-fade-up mt-6 flex flex-wrap items-center gap-3.5"
          >
            <Link href="/report?kind=lost" className="btn btn-primary group">
              <span>I lost something</span>
              <svg
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link href="/report?kind=found" className="btn btn-secondary group">
              <span>I found something</span>
              <svg
                className="h-4 w-4 text-[#e6a227] transition-transform duration-200 group-hover:translate-x-1"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>

          {/* Quick Category Pills */}
          <div
            style={{ "--delay": "310ms" } as React.CSSProperties}
            className="animate-fade-up mt-6 flex flex-wrap items-center gap-2 text-xs"
          >
            <span className="font-semibold text-[#55665c]">Quick browse:</span>
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat}
                href={`/browse?category=${encodeURIComponent(cat)}`}
                className="rounded-full border border-[#173f2f]/12 bg-[#fffdf8]/80 px-3 py-1 font-semibold text-[#173f2f] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[#173f2f]/30 hover:bg-[#dbe5d5]/55"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>

        {/* Interactive Stacked Tag Showcase */}
        <div
          style={{ "--delay": "180ms" } as React.CSSProperties}
          className="animate-fade-up"
        >
          <HeroTagStack />
        </div>
      </section>

      {/* How it works */}
      <Reveal>
        <section aria-labelledby="how-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#b87409] uppercase">
                Trust by design
              </p>
              <h2 id="how-heading" className="mt-1">
                How it works
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#55665c]">
              Built to stop false claims while keeping campus handovers fast and neighborly.
            </p>
          </div>

          <ol className="relative grid gap-5 md:grid-cols-3">
            {steps.map((step, i) => (
              <li
                key={step.num}
                style={{ "--delay": `${i * 80}ms` } as React.CSSProperties}
                className="card card-interactive group relative flex flex-col justify-between gap-4 bg-[#fffdf8]/95"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf2e9] text-[#173f2f] transition-colors duration-300 group-hover:bg-[#173f2f] group-hover:text-[#e6a227]">
                    {step.icon}
                  </span>
                  <span className="font-display text-2xl font-semibold text-[#173f2f]/20 transition-colors duration-300 group-hover:text-[#e6a227]">
                    {step.num}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl text-[#173f2f]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#55665c]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Reveal>

      {/* Recent listings */}
      <Reveal delay={80}>
        <section aria-labelledby="recent-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#55665c] uppercase">
                Live campus board
              </p>
              <h2 id="recent-heading" className="mt-1">
                Recent listings
              </h2>
            </div>
            <Link
              href="/browse"
              className="btn btn-secondary !px-4 !py-2 !text-sm"
            >
              Browse all listings →
            </Link>
          </div>
          <Grid items={data} />
        </section>
      </Reveal>
    </div>
  );
}
