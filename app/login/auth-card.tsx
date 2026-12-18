"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { auth, signOut } from "../actions";
import { startFreshTabSlot } from "../tab-session";
import { Submit } from "../ui";

export function AuthCard({ currentEmail }: { currentEmail: string | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [showPw, setShowPw] = useState(false);

  const handleFreshSlot = () => {
    startFreshTabSlot();
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {currentEmail && (
        <div className="card animate-fade-up flex flex-col gap-3 border-[#173f2f]/20 bg-[#e1efe6]/65">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold tracking-wider text-[#164e36] uppercase">
                Signed in on this tab
              </p>
              <p className="truncate font-semibold text-[#173f2f]">
                {currentEmail}
              </p>
            </div>
            <span className="pulse-dot shrink-0" />
          </div>
          <div className="flex flex-wrap gap-2">
            <form action={signOut}>
              <Submit className="btn-secondary !px-3.5 !py-1.5 !text-xs">
                Sign out this tab
              </Submit>
            </form>
            <button
              type="button"
              onClick={handleFreshSlot}
              className="btn btn-primary !px-3.5 !py-1.5 !text-xs"
            >
              Switch / fresh tab session
            </button>
          </div>
        </div>
      )}

      <form action={auth} className="form card animate-fade-up !max-w-none space-y-5">
        <input type="hidden" name="mode" value={mode} />

        {/* Segmented tab switcher */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 gap-1.5 rounded-full border border-[#173f2f]/12 bg-[#faf6ec] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "in"}
            onClick={() => setMode("in")}
            className={`rounded-full py-2 text-sm font-bold transition-all duration-200 ${
              mode === "in"
                ? "bg-[#173f2f] text-white shadow-sm"
                : "text-[#55665c] hover:text-[#173f2f]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "up"}
            onClick={() => setMode("up")}
            className={`rounded-full py-2 text-sm font-bold transition-all duration-200 ${
              mode === "up"
                ? "bg-[#173f2f] text-white shadow-sm"
                : "text-[#55665c] hover:text-[#173f2f]"
            }`}
          >
            Create account
          </button>
        </div>

        <div className="space-y-4">
          <label>
            Campus email
            <input
              type="email"
              name="email"
              required
              placeholder="you@college.edu"
              autoComplete="email"
            />
            {mode === "up" && (
              <span className="text-xs font-normal text-[#55665c]">
                Must match your configured campus domain (default: <code>@college.edu</code>).
              </span>
            )}
          </label>

          <label>
            Password
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                name="password"
                required
                minLength={8}
                placeholder="At least 8 characters"
                autoComplete={mode === "up" ? "new-password" : "current-password"}
                className="!pr-16"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-bold text-[#55665c] hover:bg-[#edf2e9] hover:text-[#173f2f]"
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {mode === "up" && (
            <label className="animate-fade-up">
              Full name
              <input
                name="name"
                required
                placeholder="Jordan Patel"
                autoComplete="name"
              />
            </label>
          )}
        </div>

        <Submit className="btn-primary w-full">
          {mode === "in" ? "Sign in on this tab" : "Create campus account"}
        </Submit>
      </form>
    </div>
  );
}
