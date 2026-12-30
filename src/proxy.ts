import { auth } from "@/lib/auth";
import { canPreviewStore, isComingSoon } from "@/lib/coming-soon";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const session = await auth();
    if (!session) return NextResponse.redirect(new URL("/auth/login", request.url));
    return NextResponse.next();
  }

  // Storefront. Gated here rather than in the (store) layout because layouts
  // don't re-run on client navigation, and so the shop's pages never render.
  const comingSoon = await isComingSoon();
  if (pathname === "/coming-soon") {
    return comingSoon ? NextResponse.next() : NextResponse.redirect(new URL("/", request.url));
  }
  if (!comingSoon) return NextResponse.next();

  const session = await auth();
  if (await canPreviewStore(session?.user?.id)) return NextResponse.next();

  const response = NextResponse.rewrite(new URL("/coming-soon", request.url));
  // Only the homepage should be indexed before launch.
  if (pathname !== "/") response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

export const config = {
  // Everything except the API, build assets, files, sign-in, the shop counter
  // (POS) and the standalone print/kiosk pages.
  matcher: ["/((?!(?:api|_next|auth|pos|invoice|receipt|store-board)(?:/|$)|.*\\..*).*)"],
};
