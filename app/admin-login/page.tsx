import type { Metadata } from "next";
import { adminAuth } from "../actions";
import { Note } from "../parts";
import { Submit } from "../ui";

export const metadata: Metadata = {
  title: "Admin Login | Campus Find",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  const msg = (await searchParams).msg;

  return (
    <div className="mx-auto max-w-md space-y-6 pt-4">
      <div className="animate-fade-up text-center">
        <span className="chip chip-amber">Dedicated admin access</span>
        <h1 className="mt-3">Login as admin</h1>
        <p className="mt-2 text-[#55665c]">
          Sign in with an administrator account. Normal campus accounts cannot open the admin console.
        </p>
      </div>

      <Note msg={msg} />

      <form action={adminAuth} className="form card animate-fade-up !max-w-none space-y-5">
        <label>
          Admin email
          <input
            type="email"
            name="email"
            required
            placeholder="admin@college.edu"
            autoComplete="username"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            required
            minLength={8}
            placeholder="Admin password"
            autoComplete="current-password"
          />
        </label>

        <Submit className="btn-primary w-full">Login to admin console</Submit>
      </form>
    </div>
  );
}
