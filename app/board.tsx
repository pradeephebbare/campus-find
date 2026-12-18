import Link from "next/link";
import { session } from "@/lib/db";
import { decide, reply, remove } from "./actions";
import { Note, StatusChip, type Item } from "./parts";
import { Submit } from "./ui";

export async function Board({ admin, msg }: { admin?: boolean; msg?: string }) {
  const { s, user } = await session();
  if (admin) {
    const { data } = await s
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (data?.role !== "admin") {
      return (
        <div role="alert" className="card mx-auto mt-8 max-w-md text-center">
          <h1 className="!text-2xl">Admin access only</h1>
          <p className="mt-2 text-sm text-[#55665c]">
            This page is reserved for campus administrators.
          </p>
        </div>
      );
    }
  }

  let q = s
    .from("items")
    .select("*, item_private(clue,contact)")
    .order("created_at", { ascending: false });
  if (!admin) q = q.eq("owner", user.id);

  const [items, claims] = await Promise.all([
    q,
    s
      .from("claims")
      .select("*, items(title,owner), claim_events(status,note,at)")
      .order("created_at", { ascending: false }),
  ]);

  if (items.error || claims.error) throw new Error("load");

  const mine = claims.data.filter(
    (c) => admin || c.claimant === user.id || c.items?.owner === user.id
  );
  const openClaims = mine.filter(
    (c) => !["rejected", "returned"].includes(c.status)
  ).length;
  const openReports = items.data.filter((i) => i.status === "open").length;

  return (
    <div className="space-y-10 pt-2">
      <div className="animate-fade-up flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#b87409] uppercase">
            {admin ? "Moderation workspace" : "Personal workspace"}
          </p>
          <h1 className="mt-1">{admin ? "Admin review" : "My items"}</h1>
        </div>
        <Link href="/report" className="btn btn-primary !text-sm">
          + Report an item
        </Link>
      </div>

      <Note msg={msg} />

      {/* Summary metric cards */}
      <div
        style={{ "--delay": "60ms" } as React.CSSProperties}
        className="animate-fade-up grid gap-4 sm:grid-cols-3"
      >
        <div className="card bg-[#fffdf8]/95">
          <p className="text-xs font-bold tracking-wider text-[#55665c] uppercase">
            Active claims
          </p>
          <p className="font-display mt-1 text-3xl font-semibold text-[#173f2f]">
            {openClaims}
          </p>
        </div>
        <div className="card bg-[#fffdf8]/95">
          <p className="text-xs font-bold tracking-wider text-[#55665c] uppercase">
            Total claims
          </p>
          <p className="font-display mt-1 text-3xl font-semibold text-[#173f2f]">
            {mine.length}
          </p>
        </div>
        <div className="card bg-[#fffdf8]/95">
          <p className="text-xs font-bold tracking-wider text-[#55665c] uppercase">
            Open reports
          </p>
          <p className="font-display mt-1 text-3xl font-semibold text-[#173f2f]">
            {openReports}
          </p>
        </div>
      </div>

      {/* Claims Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2>Claims</h2>
          <span className="chip">{mine.length}</span>
        </div>

        {!mine.length && (
          <div className="card text-sm text-[#55665c]">
            No claims yet. When someone responds to a listing, it will appear here for review.
          </div>
        )}

        <ul className="grid gap-5">
          {mine.map((c, idx) => (
            <li
              key={c.id}
              style={{ "--delay": `${Math.min(idx, 6) * 55}ms` } as React.CSSProperties}
              className="card animate-fade-up space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl">
                    <Link
                      href={`/items/${c.item_id}`}
                      className="no-underline hover:underline"
                    >
                      {c.items?.title ?? "Removed listing"}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-[#55665c]">
                    <span className="font-semibold text-[#173f2f]">{c.name}</span>{" "}
                    • {c.contact}
                  </p>
                </div>
                <StatusChip status={c.status} />
              </div>

              <div className="rounded-xl border border-[#173f2f]/10 bg-[#faf6ec]/75 p-3.5 text-sm">
                <p className="mb-1 text-xs font-bold tracking-wider text-[#55665c] uppercase">
                  Submitted proof
                </p>
                <p className="whitespace-pre-wrap text-[#1d2a23]">{c.proof}</p>
              </div>

              {c.note && (
                <p className="rounded-xl border-l-4 border-[#e6a227] bg-[#fdf2d6]/65 px-3.5 py-2 text-sm text-[#5b3b06]">
                  <strong>Reviewer note:</strong> {c.note}
                </p>
              )}

              {c.claim_events?.length > 0 && (
                <details className="group rounded-xl border border-[#173f2f]/10 bg-[#fffdf8] px-3.5 py-2.5 text-sm">
                  <summary className="flex items-center justify-between font-semibold text-[#173f2f]">
                    <span>Activity history ({c.claim_events.length})</span>
                    <span className="text-xs text-[#55665c] transition-transform duration-200 group-open:rotate-180">
                      ▾
                    </span>
                  </summary>
                  <div className="mt-3 space-y-2 border-t border-[#173f2f]/10 pt-3">
                    {c.claim_events.map(
                      (e: { at: string; status: string; note: string }) => (
                        <div
                          key={e.at}
                          className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#55665c]"
                        >
                          <span>
                            <strong className="text-[#173f2f] capitalize">
                              {e.status.replace("_", " ")}
                            </strong>
                            {e.note ? ` — ${e.note}` : ""}
                          </span>
                          <span>
                            {new Date(e.at).toLocaleString("en-IN", {
                              timeZone: "Asia/Kolkata",
                            })}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </details>
              )}

              {c.claimant === user.id && c.status === "more_info" && (
                <form
                  action={reply}
                  className="form rounded-2xl border border-[#e6a227]/45 bg-[#fdf2d6]/40 p-4 !max-w-none"
                >
                  <input type="hidden" name="id" value={c.id} />
                  <label>
                    Your answer
                    <textarea
                      name="extra"
                      required
                      maxLength={500}
                      rows={3}
                      placeholder="Add the requested verification detail…"
                    />
                  </label>
                  <Submit className="btn-primary w-fit">Send reply</Submit>
                </form>
              )}

              {(admin || c.items?.owner === user.id) &&
                !["rejected", "returned"].includes(c.status) && (
                  <form
                    action={decide}
                    className="form rounded-2xl border border-[#173f2f]/12 bg-[#edf2e9]/40 p-4 !max-w-none"
                  >
                    <input type="hidden" name="id" value={c.id} />
                    <label>
                      Note to claimant
                      <input
                        name="note"
                        placeholder="Optional pickup location or follow-up question…"
                      />
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      {(c.status === "approved"
                        ? [
                            ["returned", "Mark returned", "btn-primary"],
                            ["rejected", "Reject", "btn-danger-outline"],
                          ]
                        : [
                            ["approved", "Approve", "btn-primary"],
                            ["more_info", "Ask for more", "btn-secondary"],
                            ["rejected", "Reject", "btn-danger-outline"],
                          ]
                      ).map(([v, t, cls]) => (
                        <Submit
                          key={v}
                          name="status"
                          value={v}
                          className={cls}
                          confirm={
                            v === "more_info" ? undefined : `${t}: are you sure?`
                          }
                        >
                          {t}
                        </Submit>
                      ))}
                    </div>
                  </form>
                )}
            </li>
          ))}
        </ul>
      </section>

      {/* Reports Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2>Reports</h2>
          <span className="chip">{items.data.length}</span>
        </div>

        {!items.data.length && (
          <div className="card text-sm text-[#55665c]">
            No reports yet.{" "}
            <Link href="/report" className="font-semibold underline">
              Report an item
            </Link>
            .
          </div>
        )}

        <ul className="grid gap-5 md:grid-cols-2">
          {(
            items.data as (Item & {
              item_private: { clue: string; contact: string } | null;
            })[]
          ).map((i, idx) => (
            <li
              key={i.id}
              style={{ "--delay": `${Math.min(idx, 6) * 55}ms` } as React.CSSProperties}
              className={`card tag animate-fade-up flex flex-col justify-between gap-4 ${
                i.kind === "lost" ? "tag-lost" : "tag-found"
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 pr-7">
                  <span
                    className={`chip ${
                      i.kind === "lost" ? "chip-lost" : "chip-found"
                    }`}
                  >
                    {i.kind}
                  </span>
                  <StatusChip status={i.status} />
                </div>

                <h3 className="font-display text-xl">
                  <Link
                    href={`/items/${i.id}`}
                    className="no-underline hover:underline"
                  >
                    {i.title}
                  </Link>
                </h3>

                <div className="rounded-xl border border-[#e6a227]/35 bg-[#fdf2d6]/45 p-3 text-sm">
                  <p className="text-xs font-bold tracking-wider text-[#7c5106] uppercase">
                    Private vault details
                  </p>
                  <p className="mt-1 text-[#1d2a23]">
                    <strong>Clue:</strong> {i.item_private?.clue}
                  </p>
                  <p className="text-[#1d2a23]">
                    <strong>Contact:</strong> {i.item_private?.contact}
                  </p>
                </div>
              </div>

              {i.status !== "removed" && (admin || i.status === "open") && (
                <form action={remove}>
                  <input type="hidden" name="id" value={i.id} />
                  <Submit
                    className="btn-danger-outline !px-4 !py-2 !text-xs"
                    confirm="Remove this report from public listings?"
                  >
                    Remove report
                  </Submit>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
