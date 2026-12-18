import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SLOT_COOKIE, authCookieOptions, sanitizeSlot } from "./slot";

export const categories = [
  "Electronics",
  "ID & cards",
  "Keys",
  "Bags",
  "Books",
  "Clothing",
  "Other",
];

export async function currentSlot() {
  const jar = await cookies();
  return sanitizeSlot(jar.get(SLOT_COOKIE)?.value);
}

export async function db() {
  const jar = await cookies();
  const slot = sanitizeSlot(jar.get(SLOT_COOKIE)?.value);
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: authCookieOptions(slot),
      cookies: {
        getAll: () => jar.getAll(),
        setAll: (all) => {
          try {
            all.forEach((c) => jar.set(c.name, c.value, c.options));
          } catch {}
        },
      },
    }
  );
}

export async function session() {
  const s = await db();
  const {
    data: { user },
  } = await s.auth.getUser();
  if (!user) redirect("/login");
  return { s, user };
}
