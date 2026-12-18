import Link from "next/link";
import { db, categories } from "@/lib/db";
import { Grid } from "../parts";

export default async function Browse({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const p = await searchParams;
  let q = (await db()).from("items").select("*").neq("status", "removed");
  if (p.q) q = q.ilike("title", `%${p.q}%`);
  if (p.location) q = q.ilike("location", `%${p.location}%`);
  for (const k of ["kind", "category", "status"]) {
    if (p[k]) q = q.eq(k, p[k]);
  }
  if (p.from) q = q.gte("event_date", p.from);
  const { data, error } = await q
    .order("event_date", { ascending: p.sort === "old" })
    .limit(60);

  const hasFilters = Boolean(
    p.q || p.location || p.kind || p.category || p.status || p.from || p.sort
  );

  const select = (name: string, label: string, opts: string[][]) => (
    <label>
      {label}
      <select name={name} defaultValue={p[name] ?? ""}>
        {opts.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-8">
      <div className="animate-fade-up flex flex-wrap items-end justify-between gap-4 pt-2">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#b87409] uppercase">
            Campus archive
          </p>
          <h1 className="mt-1">Browse listings</h1>
          <p className="mt-2 max-w-xl text-[#55665c]">
            Filter lost and found reports by category, campus location, or date.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!error && (
            <span className="chip chip-amber !px-3.5 !py-1.5 !text-xs">
              {data?.length ?? 0} {data?.length === 1 ? "listing" : "listings"}
            </span>
          )}
          <Link href="/report" className="btn btn-primary !text-sm">
            + Report item
          </Link>
        </div>
      </div>

      <form
        style={{ "--delay": "70ms" } as React.CSSProperties}
        className="card animate-fade-up grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label>
          Search titles
          <input
            name="q"
            defaultValue={p.q}
            placeholder="Bottle, keys, wallet…"
          />
        </label>
        {select("kind", "Type", [
          ["", "All types"],
          ["lost", "Lost"],
          ["found", "Found"],
        ])}
        {select("category", "Category", [
          ["", "All categories"],
          ...categories.map((c) => [c, c]),
        ])}
        {select("status", "Status", [
          ["", "All statuses"],
          ["open", "Open"],
          ["returned", "Returned"],
        ])}
        <label>
          Location
          <input
            name="location"
            defaultValue={p.location}
            placeholder="Library, Quad…"
          />
        </label>
        <label>
          On or after
          <input type="date" name="from" defaultValue={p.from} />
        </label>
        {select("sort", "Sort order", [
          ["", "Newest first"],
          ["old", "Oldest first"],
        ])}
        <div className="flex items-end gap-2">
          <button className="btn btn-primary w-full">Apply filters</button>
          {hasFilters && (
            <Link
              href="/browse"
              className="btn btn-secondary shrink-0 !px-3.5"
              title="Reset all filters"
            >
              Reset
            </Link>
          )}
        </div>
      </form>

      {error ? (
        <div role="alert" className="note">
          Listings didn’t load. Check your filters and retry.
        </div>
      ) : (
        <Grid items={data} />
      )}
    </div>
  );
}
