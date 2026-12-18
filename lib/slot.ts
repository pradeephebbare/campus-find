export const SLOT_COOKIE = "cf_slot";

export function sanitizeSlot(raw?: string | null): string {
  return raw && /^[a-zA-Z0-9_-]{1,24}$/.test(raw) ? raw : "default";
}

export function authCookieOptions(slot: string) {
  return slot === "default" ? undefined : { name: `sb-tab-${slot}` };
}
