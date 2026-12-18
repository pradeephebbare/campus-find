"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div
      role="alert"
      className="card animate-fade-up mx-auto my-12 flex max-w-md flex-col items-center gap-4 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fbeae6] text-[#b84a32]">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" />
        </svg>
      </div>
      <div className="space-y-1">
        <h2 className="!text-2xl">This page didn’t load</h2>
        <p className="text-sm text-[#55665c]">
          A temporary connection hiccup prevented this page from rendering.
        </p>
      </div>
      <button onClick={reset} className="btn btn-primary">
        Try again
      </button>
    </div>
  );
}
