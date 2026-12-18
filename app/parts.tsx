import Link from "next/link";

export type Item = {
  id: string;
  owner: string;
  kind: string;
  title: string;
  category: string;
  location: string;
  event_date: string;
  status: string;
  description: string;
  image_path: string | null;
};

export const Note = ({ msg }: { msg?: string }) =>
  msg ? (
    <div role="status" className="note mb-6">
      <svg
        className="mt-0.5 h-5 w-5 shrink-0 text-[#b87409]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </svg>
      <span>{msg}</span>
    </div>
  ) : null;

export function StatusChip({ status }: { status: string }) {
  const label = status.replace("_", " ");
  const style =
    status === "approved" || status === "returned"
      ? "chip-found"
      : status === "rejected" || status === "removed"
      ? "chip-lost"
      : status === "more_info" || status === "pending"
      ? "chip-amber"
      : "";
  return <span className={`chip ${style}`}>{label}</span>;
}

export const Grid = ({ items }: { items: Item[] | null }) => {
  if (!items?.length) {
    return (
      <div className="card animate-fade-up flex flex-col items-center justify-center gap-4 py-14 text-center">
        <div className="animate-float-gentle flex h-16 w-16 items-center justify-center rounded-2xl border border-[#173f2f]/12 bg-[#edf2e9] text-[#173f2f] shadow-sm">
          <svg
            className="h-8 w-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M12 2H6a2 2 0 0 0-2 2v6l8.5 8.5a2.12 2.12 0 0 0 3 0l4-4a2.12 2.12 0 0 0 0-3L12 2Z" />
            <circle cx="8.5" cy="6.5" r="1.3" fill="#e6a227" stroke="#e6a227" />
          </svg>
        </div>
        <div className="max-w-md space-y-1.5">
          <h3 className="font-display text-2xl text-[#173f2f]">
            No listings match right now
          </h3>
          <p className="text-sm text-[#55665c]">
            Campus listings appear here as soon as someone reports a lost or found item.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link href="/report?kind=lost" className="btn btn-primary !text-sm">
            I lost something
          </Link>
          <Link href="/report?kind=found" className="btn btn-secondary !text-sm">
            I found something
          </Link>
        </div>
      </div>
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((i, idx) => {
        const lost = i.kind === "lost";
        const imageUrl =
          i.image_path && supabaseUrl
            ? `${supabaseUrl}/storage/v1/object/public/item-photos/${i.image_path}`
            : null;

        return (
          <li
            key={i.id}
            style={{ "--delay": `${Math.min(idx, 8) * 65}ms` } as React.CSSProperties}
            className={`card card-interactive tag animate-fade-up group flex flex-col justify-between ${
              lost ? "tag-lost" : "tag-found"
            }`}
          >
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2 pr-7">
                <span className={`chip ${lost ? "chip-lost" : "chip-found"}`}>
                  {lost ? "Lost" : "Found"}
                </span>
                <span className="chip">{i.category}</span>
                {i.status !== "open" && <StatusChip status={i.status} />}
              </div>

              {imageUrl && (
                <div className="mb-3.5 overflow-hidden rounded-xl border border-[#173f2f]/10 bg-[#f2ead8]">
                  <img
                    src={imageUrl}
                    alt={`Photo of ${i.title}`}
                    className="h-40 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
              )}

              <h3 className="font-display text-xl leading-snug text-[#173f2f]">
                <Link
                  href={`/items/${i.id}`}
                  className="no-underline transition-colors group-hover:text-[#22543f] after:absolute after:inset-0"
                >
                  {i.title}
                </Link>
              </h3>

              {i.description && (
                <p className="mt-1.5 line-clamp-2 text-sm text-[#55665c]">
                  {i.description}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#173f2f]/10 pt-3 text-xs font-semibold text-[#55665c]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <svg className="h-3.5 w-3.5 text-[#173f2f]/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {i.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <svg className="h-3.5 w-3.5 text-[#173f2f]/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                  {i.event_date}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[#173f2f] transition-transform duration-300 group-hover:translate-x-1">
                Details
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
};
