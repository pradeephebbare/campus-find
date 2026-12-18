import { session, categories } from "@/lib/db";
import { report } from "../actions";
import { Note } from "../parts";
import { Submit } from "../ui";
import { KindSwitch, PhotoUpload } from "./controls";

export default async function Report({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string; kind?: string }>;
}) {
  await session();
  const p = await searchParams;

  return (
    <div className="space-y-6 pt-2">
      <div className="animate-fade-up">
        <p className="text-xs font-bold tracking-widest text-[#b87409] uppercase">
          New report
        </p>
        <h1 className="mt-1">Report an item</h1>
        <p className="mt-2 max-w-xl text-[#55665c]">
          Share enough public context to recognize the item, while keeping one verification clue locked in private.
        </p>
      </div>

      <Note msg={p.msg} />

      <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <form
          action={report}
          style={{ "--delay": "70ms" } as React.CSSProperties}
          className="form card animate-fade-up !max-w-none"
        >
          <KindSwitch defaultKind={p.kind ?? "lost"} />

          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Title
              <input
                name="title"
                required
                minLength={3}
                maxLength={80}
                placeholder="Navy insulated bottle"
              />
            </label>

            <label>
              Category
              <select name="category">
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Public description (leave out identifying details)
            <textarea
              name="description"
              required
              minLength={10}
              maxLength={600}
              rows={3}
              placeholder="Left on the study table near the west window. Has a dented base…"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Where
              <input
                name="location"
                required
                maxLength={100}
                placeholder="Main Library, 2nd floor"
              />
            </label>

            <label>
              When
              <input
                type="date"
                name="date"
                required
                max={new Date().toISOString().slice(0, 10)}
              />
            </label>
          </div>

          <PhotoUpload />

          <div className="space-y-4 rounded-2xl border border-[#e6a227]/45 bg-[#fdf2d6]/45 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#7c5106]">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>Private Vault (hidden from public listings)</span>
            </div>

            <label>
              Private verification clue
              <textarea
                name="clue"
                required
                minLength={5}
                rows={2}
                placeholder="What sticker is on the back, or what item is zipped inside the front pocket?"
              />
            </label>

            <label>
              Preferred contact (private)
              <input
                name="contact"
                required
                placeholder="Email me at name@campus.edu or call…"
              />
            </label>
          </div>

          <Submit className="btn-primary w-full sm:w-auto">Publish report</Submit>
        </form>

        <aside
          style={{ "--delay": "140ms" } as React.CSSProperties}
          className="card animate-fade-up space-y-4 bg-[#edf2e9]/65 lg:sticky lg:top-24"
        >
          <h2 className="!text-xl">What makes a great clue?</h2>
          <ul className="space-y-3 text-sm text-[#1d2a23]">
            <li className="flex gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#173f2f]" />
              <span>
                <strong>Keep one detail secret:</strong> initials under a cap, sticker design, wallpaper image, or inside pocket contents.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#e6a227]" />
              <span>
                <strong>Stay safe on handovers:</strong> meet in well-lit campus hubs like the Student Union or Library desk.
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#22543f]" />
              <span>
                <strong>Your contact stays private:</strong> never displayed publicly on the campus board.
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
