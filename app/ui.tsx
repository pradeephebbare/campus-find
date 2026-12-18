"use client";

import { useFormStatus } from "react-dom";

export function Submit({
  children,
  confirm: q,
  className = "",
  ...p
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { confirm?: string }) {
  const { pending } = useFormStatus();
  const baseClass = className ? `btn ${className}` : "btn btn-primary";

  return (
    <button
      {...p}
      className={baseClass}
      disabled={pending || p.disabled}
      onClick={(e) => {
        if (q && !window.confirm(q)) {
          e.preventDefault();
          return;
        }
        p.onClick?.(e);
      }}
    >
      {pending ? (
        <>
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeOpacity="0.28"
              strokeWidth="3"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <span>Working…</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
