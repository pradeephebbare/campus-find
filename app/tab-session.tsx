"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { SLOT_COOKIE, sanitizeSlot } from "@/lib/slot";

function generateSlot() {
  return `t_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
}

export function writeTabSlotCookie(slot: string) {
  document.cookie = `${SLOT_COOKIE}=${slot}; path=/; SameSite=Lax`;
}

export function startFreshTabSlot(): string {
  const next = generateSlot();
  sessionStorage.setItem(SLOT_COOKIE, next);
  writeTabSlotCookie(next);
  return next;
}

/**
 * Keeps each browser tab bound to its own isolated sessionStorage slot
 * and syncs that slot into the `cf_slot` cookie before any tab interaction.
 */
export function TabSessionSync({ serverSlot }: { serverSlot: string }) {
  const router = useRouter();

  useEffect(() => {
    let tabSlot = sanitizeSlot(sessionStorage.getItem(SLOT_COOKIE));
    if (tabSlot === "default") {
      tabSlot = startFreshTabSlot();
    } else {
      writeTabSlotCookie(tabSlot);
    }

    if (serverSlot !== tabSlot) {
      router.refresh();
    }

    const sync = () => {
      const current = sanitizeSlot(sessionStorage.getItem(SLOT_COOKIE));
      if (current !== "default") {
        writeTabSlotCookie(current);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        sync();
      }
    };

    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("pointerdown", sync, { capture: true });
    document.addEventListener("keydown", sync, { capture: true });
    document.addEventListener("submit", sync, { capture: true });

    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerdown", sync, { capture: true });
      document.removeEventListener("keydown", sync, { capture: true });
      document.removeEventListener("submit", sync, { capture: true });
    };
  }, [serverSlot, router]);

  return null;
}
