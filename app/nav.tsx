"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/browse", label: "Browse" },
  { href: "/report", label: "Report" },
  { href: "/dashboard", label: "My items" },
  { href: "/login", label: "Account" },
];

export function Nav({ userEmail }: { userEmail?: string | null }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleLabel = userEmail ? userEmail.split("@")[0] : null;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#173f2f]/12 bg-[#faf6ec]/88 shadow-[0_8px_30px_-12px_rgba(23,63,47,0.12)] backdrop-blur-md"
          : "border-b border-transparent bg-[#faf6ec]/60 backdrop-blur-sm"
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5"
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 no-underline transition-transform duration-200 hover:-translate-y-0.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#173f2f] text-[#faf6ec] shadow-sm transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2H6a2 2 0 0 0-2 2v6l8.5 8.5a2.12 2.12 0 0 0 3 0l4-4a2.12 2.12 0 0 0 0-3L12 2Z" />
              <circle cx="8.5" cy="6.5" r="1.5" fill="#e6a227" stroke="#e6a227" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-tight text-[#173f2f]">
              Campus Find
            </span>
            <span className="text-[11px] font-semibold tracking-wider text-[#55665c] uppercase">
              Lost &amp; Found
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-1.5 rounded-full border border-[#173f2f]/10 bg-[#fffdf8]/85 p-1 shadow-[0_2px_10px_rgba(23,63,47,0.05)] sm:flex">
          {links.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            const showUser = item.href === "/login" && handleLabel;
            const content = showUser ? (
              <>
                <span className="h-2 w-2 rounded-full bg-[#23865c]" aria-hidden="true" />
                <span className="max-w-[110px] truncate">{handleLabel}</span>
              </>
            ) : (
              item.label
            );
            const className = `inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold no-underline transition-all duration-200 ${
              active
                ? "bg-[#173f2f] text-[#ffffff] shadow-sm"
                : "text-[#1d2a23] hover:bg-[#dbe5d5]/55 hover:text-[#173f2f]"
            }`;

            return showUser ? (
              <span
                key={item.href}
                title={`Signed in on this tab as ${userEmail}`}
                className={className}
              >
                {content}
              </span>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={className}
              >
                {content}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <Link
            href="/report"
            className="btn btn-amber !px-4 !py-2 !text-sm"
          >
            <span>+ Post item</span>
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#173f2f]/15 bg-[#fffdf8] text-[#173f2f] shadow-sm sm:hidden"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M18 6 6 18M6 6l12 12" />
            ) : (
              <>
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </>
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile navigation drawer */}
      {open && (
        <div className="animate-fade-up border-t border-[#173f2f]/10 bg-[#faf6ec]/95 px-5 py-4 backdrop-blur-md sm:hidden">
          <div className="grid gap-2">
            {links.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              const showUser = item.href === "/login" && userEmail;
              const className = `flex items-center justify-between rounded-xl px-4 py-2.5 text-base font-semibold no-underline transition-colors ${
                active
                  ? "bg-[#173f2f] text-white"
                  : "bg-[#fffdf8] text-[#173f2f] hover:bg-[#dbe5d5]/60"
              }`;
              const content = (
                <>
                  <span>{item.label}</span>
                  {showUser && (
                    <span className="max-w-[160px] truncate text-xs opacity-80">
                      {userEmail}
                    </span>
                  )}
                </>
              );

              return showUser ? (
                <span key={item.href} className={className}>
                  {content}
                </span>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={className}
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
