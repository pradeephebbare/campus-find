"use client";

import { useState } from "react";

export function KindSwitch({ defaultKind }: { defaultKind: string }) {
  const [kind, setKind] = useState(defaultKind === "found" ? "found" : "lost");

  return (
    <div className="space-y-2">
      <span className="block text-[0.92rem] font-semibold text-[#173f2f]">
        What happened?
      </span>
      <input type="hidden" name="kind" value={kind} />
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setKind("lost")}
          aria-pressed={kind === "lost"}
          className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
            kind === "lost"
              ? "border-[#b84a32] bg-[#fbeae6]/60 shadow-[0_6px_18px_-6px_rgba(184,74,50,0.28)]"
              : "border-[#173f2f]/15 bg-[#fffdf8] hover:border-[#173f2f]/35"
          }`}
        >
          <span
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              kind === "lost"
                ? "bg-[#b84a32] text-white"
                : "bg-[#f2ead8] text-[#55665c]"
            }`}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <span>
            <span className="block text-sm font-bold text-[#173f2f]">
              I lost something
            </span>
            <span className="block text-xs text-[#55665c]">
              Ask finders to share where they spotted it
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setKind("found")}
          aria-pressed={kind === "found"}
          className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
            kind === "found"
              ? "border-[#173f2f] bg-[#e1efe6]/70 shadow-[0_6px_18px_-6px_rgba(23,63,47,0.25)]"
              : "border-[#173f2f]/15 bg-[#fffdf8] hover:border-[#173f2f]/35"
          }`}
        >
          <span
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
              kind === "found"
                ? "bg-[#173f2f] text-[#e6a227]"
                : "bg-[#f2ead8] text-[#55665c]"
            }`}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m9 12 2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
          <span>
            <span className="block text-sm font-bold text-[#173f2f]">
              I found something
            </span>
            <span className="block text-xs text-[#55665c]">
              Hold a secret detail to verify the real owner
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}

export function PhotoUpload() {
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string; preview: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileInfo(null);
      return;
    }
    const kb = Math.round(file.size / 1024);
    const size = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    const preview = URL.createObjectURL(file);
    setFileInfo({ name: file.name, size, preview });
  };

  return (
    <label className="group cursor-pointer">
      <span>Photo (public, under 4 MB)</span>
      <div className="relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#173f2f]/30 bg-[#faf6ec]/70 px-4 py-5 text-center transition-all duration-200 group-hover:border-[#173f2f] group-hover:bg-[#edf2e9]/45">
        <input
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="sr-only"
        />
        {fileInfo ? (
          <div className="flex w-full items-center gap-3 text-left">
            <img
              src={fileInfo.preview}
              alt="Selected upload preview"
              className="h-14 w-14 rounded-xl border border-[#173f2f]/15 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#173f2f]">
                {fileInfo.name}
              </p>
              <p className="text-xs text-[#55665c]">{fileInfo.size} • Click to change</p>
            </div>
          </div>
        ) : (
          <>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fffdf8] text-[#173f2f] shadow-sm transition-transform duration-200 group-hover:scale-105">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </span>
            <span className="text-sm font-semibold text-[#173f2f]">
              Choose JPG, PNG, or WebP
            </span>
            <span className="text-xs font-normal text-[#55665c]">
              Tip: Crop or hide serial numbers &amp; stickers you want to keep private
            </span>
          </>
        )}
      </div>
    </label>
  );
}
