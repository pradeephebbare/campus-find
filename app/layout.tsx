import "./globals.css";
import Link from "next/link";
import { currentSlot, db } from "@/lib/db";
import { Nav } from "./nav";
import { TabSessionSync } from "./tab-session";

export const metadata = {
  title: "Campus Find",
  description:
    "Private-clue verified lost & found network for campus communities.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const slot = await currentSlot();
  let userEmail: string | null = null;
  try {
    const {
      data: { user },
    } = await (await db()).auth.getUser();
    userEmail = user?.email ?? null;
  } catch {}

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="paper-grain flex min-h-dvh flex-col">
        <TabSessionSync serverSlot={slot} />
        <Nav userEmail={userEmail} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-6 pb-20">
          {children}
        </main>
        <footer className="border-t border-[#173f2f]/10 bg-[#f5efe0]/70">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-8 text-sm text-[#55665c] sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e6a227]" />
              <span className="font-display font-semibold text-[#173f2f]">
                Campus Find
              </span>
              <span>•</span>
              <span>Private verification for safer campus handovers</span>
            </div>
            <div className="flex flex-wrap gap-5 font-semibold">
              <Link href="/browse" className="no-underline hover:underline">
                Browse listings
              </Link>
              <Link href="/report" className="no-underline hover:underline">
                Report item
              </Link>
              <Link href="/dashboard" className="no-underline hover:underline">
                My items
              </Link>
              <Link href="/admin-panel" className="no-underline hover:underline">
                Admin console
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
