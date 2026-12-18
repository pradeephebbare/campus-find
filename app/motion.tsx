"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Scroll-triggered entrance wrapper that remains visible if already in view
 * or when reduced motion is enabled.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "visible">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setState("visible");
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setState("visible");
      return;
    }

    setState("hidden");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState("visible");
            observer.disconnect();
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const motionClass =
    state === "hidden"
      ? "opacity-0 translate-y-5 scale-[0.985]"
      : "opacity-100 translate-y-0 scale-100";

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: "700ms",
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`transition-[opacity,transform] ${motionClass} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Interactive tactile luggage-tag showcase for the hero section with subtle
 * pointer parallax and hover fanning.
 */
export function HeroTagStack() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -8, y: px * 10 });
  };

  const reset = () => {
    setTilt({ x: 0, y: 0 });
    setHovered(false);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handleMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={reset}
      className="relative mx-auto flex min-h-[340px] w-full max-w-[430px] items-center justify-center select-none lg:min-h-[380px]"
      aria-hidden="true"
    >
      {/* Ambient botanical halo behind cards */}
      <div className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#dbe5d5]/80 via-[#fdf2d6]/65 to-[#dbe5d5]/50 blur-2xl" />

      {/* Back card: Found item */}
      <div
        style={{
          transform: hovered
            ? `perspective(900px) rotateX(${tilt.x * 0.6}deg) rotateY(${tilt.y * 0.6}deg) translate(-24px, -28px) rotate(-6deg)`
            : "perspective(900px) translate(-16px, -20px) rotate(-4deg)",
          transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="card tag tag-found absolute w-[88%] max-w-[335px] border-[#173f2f]/15 bg-[#fffdf8]/95 shadow-lg"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2 pr-6">
          <span className="chip chip-found whitespace-nowrap">Found</span>
          <span className="whitespace-nowrap text-xs font-semibold text-[#55665c]">Main Quad</span>
        </div>
        <p className="font-display text-lg font-semibold text-[#173f2f]">
          Brass Keychain &amp; Dorm Fob
        </p>
        <p className="mt-1 text-xs text-[#55665c]">
          Keys • Turned in near North Arch
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#edf2e9] px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-[#173f2f]">
          <svg className="h-3.5 w-3.5 shrink-0 text-[#22543f]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Secret tag detail locked
        </div>
      </div>

      {/* Front card: Lost item */}
      <div
        style={{
          transform: hovered
            ? `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translate(16px, 24px) rotate(2.5deg)`
            : "perspective(900px) translate(12px, 18px) rotate(1.5deg)",
          transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="card tag tag-lost relative z-10 w-[90%] max-w-[345px] border-[#173f2f]/15 bg-[#ffffff] shadow-xl"
      >
        <div className="mb-3 flex items-center justify-between gap-2 pr-6">
          <span className="chip chip-lost whitespace-nowrap">Lost</span>
          <span className="whitespace-nowrap text-xs font-semibold text-[#55665c]">Today</span>
        </div>
        <p className="font-display text-xl font-semibold text-[#173f2f]">
          Matte Olive Hydro Flask
        </p>
        <p className="mt-1 text-sm text-[#55665c]">
          Other • Science Library, 2nd Floor
        </p>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#173f2f]/10 pt-3">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#173f2f]">
            <span className="pulse-dot shrink-0" />
            Active listing
          </span>
          <span className="whitespace-nowrap rounded-full bg-[#fdf2d6] px-2.5 py-0.5 text-[11px] font-bold text-[#7c5106]">
            Clue protected
          </span>
        </div>
      </div>

      {/* Floating verification shield pill */}
      <div
        style={{
          transform: hovered
            ? `translate(${tilt.y * 1.4}px, ${tilt.x * -1.4 - 6}px)`
            : "translate(0px, 0px)",
          transition: "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="shimmer-surface animate-float-gentle absolute -bottom-2 left-2 z-20 flex items-center gap-2.5 rounded-2xl border border-[#e6a227]/45 bg-[#fffdf8]/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md sm:left-4"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#173f2f] text-[#e6a227] shadow-inner">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </span>
        <div className="text-left leading-tight whitespace-nowrap">
          <p className="text-xs font-bold text-[#173f2f]">Private Proof Check</p>
          <p className="text-[11px] text-[#55665c]">Only the real owner passes</p>
        </div>
      </div>
    </div>
  );
}
