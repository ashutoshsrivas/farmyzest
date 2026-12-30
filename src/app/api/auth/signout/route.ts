import { NextResponse } from "next/server";
import { signOut } from "@/lib/auth";

// Shadows NextAuth's own /api/auth/signout, so next-auth/react's signOut()
// posts here. Clear the session without redirecting: the redirecting form
// works by throwing, which used to land in the catch and answer 500. With no
// `url` in the reply the client goes to the callbackUrl it was given.
export async function POST() {
  try {
    await signOut({ redirect: false });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Sign out failed" }, { status: 500 });
  }
}
