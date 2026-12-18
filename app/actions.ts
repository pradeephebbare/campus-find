"use server";
import { redirect } from "next/navigation";
import { db, session } from "@/lib/db";
const v = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const go = (path: string, error: { message: string } | null, ok: string): never =>
  redirect(`${path}?msg=${encodeURIComponent(error ? "Couldn’t save: " + error.message : ok)}`);

export async function auth(f: FormData) {
  const s = await db(), email = v(f, "email"), password = v(f, "password");
  if (v(f, "mode") === "up") {
    const { data, error } = await s.auth.signUp({ email, password, options: { data: { full_name: v(f, "name") } } });
    if (!error && data.session) redirect("/dashboard");
    const mappedError = error?.message === "Database error saving new user"
      ? { message: "Use your campus email domain (defaults to @college.edu in Supabase settings.email_domain)." }
      : error;
    go("/login", mappedError, "Check your email to confirm your account, then sign in.");
  }
  const { error } = await s.auth.signInWithPassword({ email, password });
  if (error) go("/login", error, "");
  redirect("/dashboard");
}
export async function adminAuth(f: FormData) {
  const s = await db();
  const email = v(f, "email");
  const password = v(f, "password");
  const { data, error } = await s.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/admin-login?msg=${encodeURIComponent(error.message)}`);
  }

  const { data: profile, error: profileError } = await s
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    await s.auth.signOut();
    const message = profileError
      ? "Couldn’t verify the administrator account."
      : "This account does not have administrator access.";
    redirect(`/admin-login?msg=${encodeURIComponent(message)}`);
  }

  redirect("/admin-panel");
}
export async function signOut() { await (await db()).auth.signOut(); redirect("/"); }

export async function report(f: FormData) {
  const { s, user } = await session();
  const file = f.get("photo") as File;
  let img: string | null = null;
  if (file?.size) {
    const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string,string>)[file.type];
    if (!ext || file.size > 4194304) go("/report", { message: "use a JPG, PNG or WebP under 4 MB" }, "");
    img = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await s.storage.from("item-photos").upload(img, file);
    if (error) go("/report", error, "");
  }
  const { error } = await s.rpc("create_report", { k: v(f,"kind"), t: v(f,"title"), c: v(f,"category"), d: v(f,"description"), l: v(f,"location"), dt: v(f,"date"), img, clue: v(f,"clue"), contact: v(f,"contact") });
  if (error && img) await s.storage.from("item-photos").remove([img]);
  go(error ? "/report" : "/dashboard", error, "Report published.");
}
export async function claim(f: FormData) {
  const { s } = await session(), item_id = v(f, "item");
  const { error } = await s.from("claims").insert({ item_id, name: v(f,"name"), contact: v(f,"contact"), proof: v(f,"proof") });
  go(error ? `/items/${encodeURIComponent(item_id)}` : "/dashboard", error, "Sent for review.");
}
export async function decide(f: FormData) {
  const { s } = await session();
  const { error } = await s.rpc("decide_claim", { cid: v(f,"id"), s: v(f,"status"), n: v(f,"note") });
  go("/dashboard", error, "Claim updated.");
}
export async function reply(f: FormData) {
  const { s } = await session();
  const { error } = await s.rpc("reply_claim", { cid: v(f,"id"), extra: v(f,"extra") });
  go("/dashboard", error, "Reply sent.");
}
export async function remove(f: FormData) {
  const { s } = await session();
  const { error } = await s.from("items").update({ status: "removed" }).eq("id", v(f,"id"));
  go("/dashboard", error, "Report removed from public listings.");
}
