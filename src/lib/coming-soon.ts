import { db } from "@/lib/db";
import { readStoreSettings } from "@/lib/store-settings";

// Coming soon mode (admin → Settings → Website status). While it is on, the
// proxy shows /coming-soon in place of every storefront page, and online
// orders are refused. Staff keep seeing the real shop. Unset = live.

export async function isComingSoon(): Promise<boolean> {
  return (await readStoreSettings()).comingSoon === true;
}

/** Staff who may see the shop before launch. Checked against the DB, not the JWT. */
export async function canPreviewStore(userId: string | undefined): Promise<boolean> {
  if (!userId) return false;
  const me = await db.user.findUnique({ where: { id: userId }, select: { role: true, isActive: true } });
  return !!me?.isActive && (me.role === "ADMIN" || me.role === "POS_STAFF");
}
