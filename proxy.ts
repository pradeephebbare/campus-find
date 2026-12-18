import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SLOT_COOKIE, authCookieOptions, sanitizeSlot } from "./lib/slot";

export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const slot = sanitizeSlot(req.cookies.get(SLOT_COOKIE)?.value);
  const s = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: authCookieOptions(slot),
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (all) => {
          all.forEach((c) => req.cookies.set(c.name, c.value));
          res = NextResponse.next({ request: req });
          all.forEach((c) => res.cookies.set(c.name, c.value, c.options));
        },
      },
    }
  );
  await s.auth.getUser();
  return res;
}
