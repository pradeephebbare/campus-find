import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Board } from "../board";

export const metadata: Metadata = {
  title: "Admin Console | Campus Find",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ msg?: string }>;
}) {
  const s = await db();
  const {
    data: { user },
  } = await s.auth.getUser();

  if (!user) {
    return (
      <div role="alert" className="card mx-auto mt-8 max-w-md text-center">
        <h1 className="!text-2xl">Login as admin</h1>
        <p className="mt-2 text-sm text-[#55665c]">
          Use an administrator account to open the dedicated admin console.
        </p>
        <Link href="/admin-login" className="btn btn-primary mt-5">
          Admin login
        </Link>
      </div>
    );
  }

  const { data: profile } = await s
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return (
      <div role="alert" className="card mx-auto mt-8 max-w-md text-center">
        <h1 className="!text-2xl">Admin access only</h1>
        <p className="mt-2 text-sm text-[#55665c]">
          This dedicated console is reserved for campus administrators.
        </p>
        <Link href="/admin-login" className="btn btn-primary mt-5">
          Login as admin
        </Link>
      </div>
    );
  }

  return <Board admin msg={(await searchParams).msg} />;
}
