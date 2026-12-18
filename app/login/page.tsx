import { db } from "@/lib/db";
import { Note } from "../parts";
import { AuthCard } from "./auth-card";

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  let currentEmail: string | null = null;
  try {
    const {
      data: { user },
    } = await (await db()).auth.getUser();
    currentEmail = user?.email ?? null;
  } catch {}

  return (
    <div className="mx-auto max-w-4xl space-y-6 pt-4">
      <Note msg={(await searchParams).msg} />

      <div className="grid items-center gap-8 md:grid-cols-[0.9fr_1.1fr]">
        <div className="animate-fade-up space-y-4">
          <span className="chip chip-amber">Campus Access</span>
          <h1>Your account</h1>
          <p className="text-[#55665c]">
            Sign in to report lost or found items, submit private ownership proof, and manage handovers safely.
          </p>
          <div className="rounded-2xl border border-[#173f2f]/10 bg-[#edf2e9]/60 p-4 text-sm text-[#173f2f]">
            <p className="font-semibold">Independent tab sessions</p>
            <p className="mt-1 text-[#55665c]">
              Each browser tab keeps its own account session—open another tab to stay signed into two different accounts at the same time.
            </p>
          </div>
        </div>

        <AuthCard currentEmail={currentEmail} />
      </div>
    </div>
  );
}
