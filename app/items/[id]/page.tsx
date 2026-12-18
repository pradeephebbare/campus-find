import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { claim } from "../../actions";
import { Note, StatusChip } from "../../parts";
import { Submit } from "../../ui";

export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ msg?: string }>;
}) {
  const s = await db();
  const { data: i } = await s
    .from("items")
    .select("*")
    .eq("id", (await params).id)
    .maybeSingle();
  if (!i) notFound();

  const {
    data: { user },
  } = await s.auth.getUser();
  const lost = i.kind === "lost";
  const imgUrl = i.image_path
    ? s.storage.from("item-photos").getPublicUrl(i.image_path).data.publicUrl
    : null;

  return (
    <div className="space-y-6 pt-2">
      <Link
        href="/browse"
        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#173f2f] no-underline hover:text-[#22543f]"
      >
        <svg
          className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
        Back to browse
      </Link>

      <Note msg={(await searchParams).msg} />

      <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Item details card */}
        <article
          className={`card tag animate-fade-up space-y-5 ${
            lost ? "tag-lost" : "tag-found"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className={`chip ${lost ? "chip-lost" : "chip-found"}`}>
              {lost ? "Lost" : "Found"}
            </span>
            <span className="chip">{i.category}</span>
            <StatusChip status={i.status} />
          </div>

          <h1 className="font-display !text-3xl sm:!text-4xl">{i.title}</h1>

          <div className="grid gap-3 rounded-2xl border border-[#173f2f]/10 bg-[#faf6ec]/75 p-4 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#edf2e9] text-[#173f2f]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <div>
                <p className="text-xs font-semibold text-[#55665c]">Location</p>
                <p className="font-semibold text-[#173f2f]">{i.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#edf2e9] text-[#173f2f]">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </span>
              <div>
                <p className="text-xs font-semibold text-[#55665c]">Date</p>
                <p className="font-semibold text-[#173f2f]">{i.event_date}</p>
              </div>
            </div>
          </div>

          {imgUrl && (
            <div className="overflow-hidden rounded-2xl border border-[#173f2f]/12 bg-[#f2ead8]">
              <img
                className="max-h-[420px] w-full object-cover"
                alt={`Photo of ${i.title}`}
                src={imgUrl}
              />
            </div>
          )}

          <div>
            <h2 className="!mb-2 !text-lg">Public description</h2>
            <p className="whitespace-pre-wrap leading-relaxed text-[#1d2a23]">
              {i.description}
            </p>
          </div>
        </article>

        {/* Claim / Response panel */}
        <aside
          style={{ "--delay": "90ms" } as React.CSSProperties}
          className="animate-fade-up lg:sticky lg:top-24"
        >
          {i.status !== "open" ? (
            <div className="card space-y-2 border-[#173f2f]/15 bg-[#edf2e9]/60">
              <span className="chip chip-found">Status: {i.status}</span>
              <h2 className="!mt-2 !text-2xl">Listing closed</h2>
              <p className="text-sm text-[#55665c]">
                This item is no longer open for new claims.
              </p>
            </div>
          ) : user?.id === i.owner ? (
            <div className="card space-y-3 border-[#e6a227]/40 bg-[#fdf2d6]/50">
              <h2 className="!text-2xl">You posted this listing</h2>
              <p className="text-sm text-[#55665c]">
                Review incoming claims, ask for more proof, or update the status from your dashboard.
              </p>
              <Link href="/dashboard" className="btn btn-primary">
                Manage in My items →
              </Link>
            </div>
          ) : !user ? (
            <div className="card space-y-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#edf2e9] text-[#173f2f]">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <h2 className="!text-2xl">
                {lost ? "Think you found this?" : "Is this yours?"}
              </h2>
              <p className="text-sm text-[#55665c]">
                Sign in with your campus account to submit private verification proof directly to the reporter.
              </p>
              <Link href="/login" className="btn btn-primary w-full">
                Sign in to respond
              </Link>
            </div>
          ) : (
            <form action={claim} className="form card !max-w-none">
              <div className="space-y-1">
                <span className="chip chip-amber">Private Verification</span>
                <h2 className="!pt-1 !text-2xl">
                  {lost ? "I think I found this" : "This is mine"}
                </h2>
                <p className="text-sm text-[#55665c]">
                  Your details are shared only with the reporter and campus reviewers.
                </p>
              </div>

              <input type="hidden" name="item" value={i.id} />

              <label>
                Your name
                <input name="name" required maxLength={80} placeholder="Alex Rivera" />
              </label>

              <label>
                Email or phone (private)
                <input
                  name="contact"
                  required
                  maxLength={100}
                  placeholder="alex@campus.edu"
                />
              </label>

              <label>
                {lost
                  ? "Describe what you found"
                  : "Proof only the owner would know"}
                <textarea
                  name="proof"
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={4}
                  placeholder={
                    lost
                      ? "Where you found it and a detail not shown in the public listing…"
                      : "Stickers, engraving, contents inside, or lock-screen photo…"
                  }
                />
              </label>

              <Submit className="btn-primary w-full">Send for review</Submit>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
