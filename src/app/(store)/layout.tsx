import { Header1 } from "@/components/layout/Header1";
import { Footer1 } from "@/components/layout/Footer1";
import { CartDrawer } from "@/components/store/CartDrawer";
import { SiteAnalytics } from "@/components/analytics/SiteAnalytics";
import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { SegmentProvider } from "@/components/segment/SegmentProvider";
import { getQuickNav } from "@/lib/segment-server";
import { parseSegment, SEGMENT_COOKIE } from "@/lib/segment";
import { getStoreContact } from "@/lib/contact";
import { isComingSoon } from "@/lib/coming-soon";
import Link from "next/link";

// Render the storefront dynamically (per request) instead of prerendering at
// build time. The build runs on a CI runner with no access to the private RDS,
// so build-time DB queries here (nav taxonomy) fail. Dynamic rendering also
// keeps catalog/stock fresh. Pages under (store) inherit this mode.
export const dynamic = "force-dynamic";

// Server layout: fetches the nav taxonomy once (top-level categories with
// children + active collections) and hands it to the client header so the
// mega-menu dropdown has data without a client round-trip.
export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [categories, collections, navLinks] = await Promise.all([
    db.category.findMany({
      where: { parentId: null },
      orderBy: { sortOrder: "asc" },
      select: {
        name: true,
        slug: true,
        showInMenu: true,
        menuHighlight: true,
        menuImageUrl: true,
        children: { orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } },
      },
    }),
    db.collection.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: {
        name: true,
        slug: true,
        showInHeader: true,
        showInFooter: true,
        rankOnHome: true,
      },
    }),
    db.navLink.findMany({
      where: { enabled: true },
      orderBy: { sortOrder: "asc" },
      select: { label: true, href: true, newTab: true },
    }),
  ]);

  // "Special Prices" preview tile shown in the bottom-right of the Shop mega
  // menu. Match the dedicated Special-Prices category (by slug/name), falling
  // back to any category that carries a flat discount.
  const specialCat = await db.category.findFirst({
    where: {
      OR: [
        { slug: "special-prices" },
        { slug: "special" },
        { name: { contains: "Special Price", mode: "insensitive" } },
      ],
    },
    select: { slug: true, name: true, discountPct: true, menuImageUrl: true, imageUrl: true },
  });
  let specialPreview: {
    slug: string;
    name: string;
    discountPct: number;
    imageUrl: string | null;
  } | null = null;
  if (specialCat) {
    let img = specialCat.menuImageUrl ?? specialCat.imageUrl ?? null;
    if (!img) {
      // Borrow a product photo from the category so the tile always has an image.
      const p = await db.product.findFirst({
        where: {
          images: { some: {} },
          OR: [
            { category: { slug: specialCat.slug } },
            { categories: { some: { slug: specialCat.slug } } },
          ],
        },
        orderBy: { createdAt: "desc" },
        select: { images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } } },
      });
      img = p?.images[0]?.url ?? null;
    }
    specialPreview = {
      slug: specialCat.slug,
      name: specialCat.name,
      discountPct: specialCat.discountPct && specialCat.discountPct > 0 ? specialCat.discountPct : 35,
      imageUrl: img,
    };
  }

  // Garden/Farm: the cookie decides the first paint; the provider takes over
  // on the client so switching is instant.
  const jar = await cookies();
  const segmentCookie = jar.get(SEGMENT_COOKIE)?.value;
  const [quickNav, contact, comingSoon] = await Promise.all([getQuickNav(), getStoreContact(), isComingSoon()]);

  return (
    <SegmentProvider
      initial={parseSegment(segmentCookie)}
      hasCookie={!!segmentCookie}
      className="paper flex-1 flex flex-col text-charcoal"
    >
      <Header1
        categories={categories}
        collections={collections}
        navLinks={navLinks}
        specialPreview={specialPreview}
        quickNav={quickNav}
        contact={{ phone: contact.phone, phoneHref: contact.phoneHref, whatsapp: contact.whatsapp }}
      />
      <main className="flex-1">{children}</main>
      <Footer1 collections={collections} quickNav={quickNav} contact={contact} />
      <CartDrawer />
      {/* Before launch only signed-in staff get past the proxy to this layout. */}
      {comingSoon && (
        <p className="fixed inset-x-0 bottom-4 z-30 mx-auto w-fit max-w-[calc(100%-2rem)] rounded-full bg-charcoal px-5 py-2.5 text-center text-[13px] text-bone shadow-lg">
          Staff preview. Visitors see Coming soon.{" "}
          <Link href="/admin/settings" className="underline underline-offset-2">Make it live</Link>
        </p>
      )}
      <SiteAnalytics />
    </SegmentProvider>
  );
}
