// src/app/(store)/shop/[slug]/page.tsx
export const dynamic = "force-dynamic";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { viewerPrice, viewerListPrice } from "@/lib/pricing";
import { EXCLUDE_EXCLUSIVE, HAS_IMAGE, IN_STOCK } from "@/lib/collections";
import Link from "next/link";
import { PackageX, ArrowRight } from "lucide-react";
import { PdpInteractive } from "@/components/store/PdpInteractive";
import { ProductCard } from "@/components/ui/ProductCard";
import { AccordionItem } from "@/components/store/AccordionItem";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://farmyzest.com";

export async function generateMetadata({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug, status: "ACTIVE", showOnWebsite: true },
    include: {
      category: true,
      images: { where: { isPrimary: true }, take: 1 },
    },
  });

  if (!product) {
    // Hidden / removed / out-of-stock products shouldn't be indexed.
    return { title: "Product unavailable · Farmyzest", robots: { index: false, follow: true } };
  }

  const title = product.metaTitle ?? product.name;
  const description =
    product.metaDescription ??
    (product.description
      ? product.description.slice(0, 160)
      : `Shop ${product.name} at Farmyzest — genuine gardening & farm products since 1962.`);
  const image = product.images[0]?.url ?? undefined;

  return {
    title,
    description,
    keywords: [product.category?.name, product.name].filter(Boolean),
    openGraph: {
      type: "website",
      siteName: "Farmyzest",
      title,
      description,
      images: image
        ? [{ url: image, width: 1200, height: 800, alt: product.name }]
        : [],
      url: `${BASE_URL}/shop/${slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [],
    },
    alternates: { canonical: `${BASE_URL}/shop/${slug}` },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await db.product.findUnique({
    where: { slug, status: "ACTIVE", showOnWebsite: true },
    include: {
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      category: true,
      brandRef: true,
      // Load ALL variants (including out-of-stock) so the PDP can SHOW them
      // greyed-out/crossed rather than hiding them. The "fully out of stock"
      // check below uses the in-stock count, not the raw length.
      variants: true,
      collections: { include: { collection: true } },
    },
  });

  // In-stock variants drive buyability; OOS ones are still shown on the page.
  const inStockVariantCount = product?.variants.filter((v) => v.stock > 0).length ?? 0;

  // Not buyable on the website — missing slug, removed/hidden, no image, or
  // fully out of stock. Instead of a bare 404, show a friendly "unavailable"
  // page that explains why and invites the shopper to keep browsing.
  if (!product || product.images.length === 0 || inStockVariantCount === 0) {
    const existing = await db.product.findUnique({
      where: { slug },
      select: { name: true, status: true, showOnWebsite: true, _count: { select: { images: true } } },
    });
    let reason: "missing" | "removed" | "oos";
    if (!existing) reason = "missing";
    else if (existing.status !== "ACTIVE" || !existing.showOnWebsite || existing._count.images === 0) reason = "removed";
    else reason = "oos"; // live + visible + has image, but every variant is out of stock

    const suggestionsRaw = await db.product.findMany({
      where: { status: "ACTIVE", showOnWebsite: true, ...HAS_IMAGE, ...EXCLUDE_EXCLUSIVE, ...IN_STOCK },
      orderBy: { sortOrder: "desc" },
      take: 5,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: true,
        variants: { where: { stock: { gt: 0 } }, take: 1, select: { id: true, size: true, color: true, stock: true } },
      },
    });
    const suggestions = suggestionsRaw.map((p) => {
      const v = p.variants[0];
      const price = viewerPrice(undefined, p);
      const listPrice = viewerListPrice(undefined, p);
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        price,
        comparePrice: listPrice > price ? listPrice : p.salePrice ?? null,
        imageUrl: p.images[0]?.url ?? "",
        categoryName: p.category?.name,
        isNew: Date.now() - new Date(p.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000,
        variantId: v?.id ?? null,
        variantLabel: v ? [v.color, v.size].filter(Boolean).join(" / ") : "",
        stock: v?.stock ?? 0,
      };
    });

    return <ProductUnavailable name={existing?.name ?? null} reason={reason} suggestions={suggestions} />;
  }

  // Resellers see wholesale prices in place of retail.
  const session = await auth();
  const role = session?.user?.role;

  // Related: anything in the same department (the product's sub-category and
  // its siblings), same sub-category first.
  const deptId = product.category?.parentId ?? product.categoryId;
  const relatedRaw = await db.product.findMany({
    where: {
      category: { OR: [{ id: deptId }, { parentId: deptId }] },
      status: "ACTIVE",
      showOnWebsite: true,
      id: { not: product.id },
      ...HAS_IMAGE,
      ...EXCLUDE_EXCLUSIVE,
      ...IN_STOCK,
    },
    take: 12,
    orderBy: [{ sortOrder: "desc" }, { createdAt: "desc" }],
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      category: true,
      variants: {
        where: { stock: { gt: 0 } },
        orderBy: [{ color: "asc" }, { size: "asc" }],
        take: 1,
        select: { id: true, size: true, color: true, stock: true },
      },
    },
  });

  const relatedProducts = [...relatedRaw]
    .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId))
    .slice(0, 4);
  const relatedData = relatedProducts.map((p) => {
    const v = p.variants[0];
    const price = viewerPrice(role, p);
    const listPrice = viewerListPrice(role, p);
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      onlinePrice: price,
      comparePrice: listPrice > price ? listPrice : p.salePrice ?? null,
      imageUrl: p.images[0]?.url ?? "",
      categoryName: p.category?.name,
      isNew:
        Date.now() - new Date(p.createdAt).getTime() <
        7 * 24 * 60 * 60 * 1000,
      variantId: v?.id ?? null,
      variantLabel: v ? [v.color, v.size].filter(Boolean).join(" / ") : "",
      stock: v?.stock ?? 0,
      isDemo: p.isDemo,
      specs: readSpecs(p.specs),
    };
  });

  const specs = readSpecs(product.specs);
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);

  // Map "colour name" → gallery image index so the PDP wrapper switches the
  // gallery when a swatch is clicked. Resolution is layered, best → fallback:
  //   1. image.color exactly tags the colour (admin-set, authoritative)
  //   2. image alt text mentions the colour
  //   3. positional: Nth distinct colour → Nth gallery image
  // The positional fallback guarantees the gallery visibly changes on colour
  // click even when images aren't tagged. If a product has fewer images than
  // colours, extra colours map to the last image rather than nothing.
  const colorImageMap: Record<string, number> = {};
  const uniqueColors = [
    ...new Set(product.variants.map((v) => v.color).filter(Boolean) as string[]),
  ];
  uniqueColors.forEach((color, i) => {
    const needle = color.toLowerCase();
    const tagIdx = product.images.findIndex(
      (img) => (img.color ?? "").toLowerCase() === needle
    );
    const altIdx =
      tagIdx >= 0
        ? tagIdx
        : product.images.findIndex((img) =>
            (img.alt ?? "").toLowerCase().includes(needle)
          );
    if (altIdx >= 0) {
      colorImageMap[color] = altIdx;
    } else if (product.images.length > 0) {
      colorImageMap[color] = Math.min(i, product.images.length - 1);
    }
  });

  return (
    <div className="min-h-screen pt-8 pb-20 md:pt-10">
      <div className="mx-auto w-full max-w-[var(--w-content)] px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-stone">
          <Link href="/" className="hover:text-charcoal">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/shop" className="hover:text-charcoal">Shop</Link>
          {product.category && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={`/shop?category=${product.category.slug}`} className="hover:text-charcoal">
                {product.category.name}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="max-w-[220px] truncate text-charcoal">{product.name}</span>
        </nav>

        {/* Main product section.
            PdpInteractive is a thin client wrapper that owns the
            cross-component state for "colour swatch → gallery image switch". */}
        <PdpInteractive
          images={product.images.map((img) => ({
            url: img.url,
            alt: img.alt ?? product.name,
          }))}
          product={{
            id: product.id,
            name: product.name,
            description: product.description ?? "",
            mrp: product.mrp,
            onlinePrice: viewerPrice(role, product),
            salePrice: product.salePrice ?? null,
            category: product.category?.name ?? "",
            sku: product.variants[0]?.sku ?? "",
            stock: totalStock,
            isDemo: product.isDemo,
            specs,
          }}
          variants={product.variants.map((v) => ({
            id: v.id,
            size: v.size ?? "",
            color: v.color ?? "",
            colorHex: v.colorHex ?? "",
            stock: v.stock,
            price: viewerPrice(role, product, v),
          }))}
          material={product.material ?? undefined}
          care={product.careInstructions ?? undefined}
          colorImageMap={colorImageMap}
          slug={product.slug}
        />

        {/* Details: description, specifications, delivery & returns */}
        <div className="mb-20 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <section>
            <h2 className="font-serif text-[1.6rem] md:text-[1.9rem]">About this product</h2>
            <p className="mt-4 max-w-[62ch] text-[16px] leading-relaxed text-charcoal/85">
              {product.description || "Ask us for details about this product before you order."}
            </p>
            {(product.material || product.careInstructions) && (
              <div className="mt-6 space-y-2 text-[15px] text-stone">
                {product.material && (
                  <p>
                    <span className="font-medium text-charcoal">Material: </span>
                    {product.material}
                  </p>
                )}
                {product.careInstructions && (
                  <p>
                    <span className="font-medium text-charcoal">Use &amp; care: </span>
                    {product.careInstructions}
                  </p>
                )}
              </div>
            )}
          </section>

          <div className="space-y-4">
            {specs.length > 0 && (
              <section className="rounded-2xl bg-bone p-6 md:p-7">
                <h2 className="text-[15px] font-semibold">Specifications</h2>
                <dl className="mt-4 divide-y divide-rule">
                  {specs.map((sp) => (
                    <div key={sp.label} className="flex items-baseline justify-between gap-6 py-3 text-[15px]">
                      <dt className="text-stone">{sp.label}</dt>
                      <dd className="text-right font-medium tabular-nums">
                        {sp.value}
                        {sp.unit ? ` ${sp.unit}` : ""}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            <div className="rounded-2xl bg-bone px-6 md:px-7">
              {/* Policies live on their own pages; no delivery or exchange promises
                  here until Nidhi Enterprises confirms its terms. */}
              <AccordionItem title="Delivery & returns">
                <p>
                  For delivery charges, timelines and returns, see our{" "}
                  <Link href="/shipping" className="underline underline-offset-2">shipping</Link> and{" "}
                  <Link href="/returns" className="underline underline-offset-2">returns</Link> pages, or{" "}
                  <Link href="/contact" className="underline underline-offset-2">ask us</Link> before you order.
                </p>
              </AccordionItem>
            </div>
          </div>
        </div>

        {/* Related products */}
        {relatedData.length > 0 && (
          <section>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-serif text-[2rem] leading-[1.08] tracking-[-0.02em] md:text-[2.5rem]">You may also like</h2>
              {product.category && (
                <Link href={`/shop?category=${product.category.slug}`} className="group inline-flex items-center gap-2 text-[15px] font-medium hover:text-seg-ink">
                  More in {product.category.name}
                  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
              )}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {relatedData.slice(0, 4).map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  slug={p.slug}
                  name={p.name}
                  price={p.onlinePrice}
                  comparePrice={p.comparePrice}
                  imageUrl={p.imageUrl}
                  categoryName={p.categoryName}
                  isNew={p.isNew}
                  productId={p.id}
                  variantId={p.variantId}
                  variantLabel={p.variantLabel}
                  stock={p.stock}
                  isDemo={p.isDemo}
                  specs={p.specs}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
// Shown in place of the PDP when a product can't be bought on the website
// (removed, hidden, or fully out of stock). Lives inside the storefront layout,
// so it keeps the header/footer, and nudges the shopper to keep browsing.
function ProductUnavailable({
  name,
  reason,
  suggestions,
}: {
  name: string | null;
  reason: "missing" | "removed" | "oos";
  suggestions: {
    id: string;
    slug: string;
    name: string;
    price: number;
    comparePrice: number | null;
    imageUrl: string;
    categoryName?: string;
    isNew: boolean;
    variantId: string | null;
    variantLabel: string;
    stock: number;
  }[];
}) {
  const heading =
    reason === "oos" ? "Currently out of stock" : reason === "removed" ? "No longer available" : "Product not found";
  const label = name ? `“${name}”` : "This product";
  const message =
    reason === "oos"
      ? `${label} is sold out right now. It'll be back on the site once it's restocked.`
      : reason === "removed"
        ? `${label} is no longer available on our store.`
        : "We couldn't find that product — it may have been removed.";

  return (
    <div className="min-h-[60vh] w-full px-6 md:px-12 lg:px-20 xl:px-24 py-16">
      <div className="max-w-xl mx-auto text-center">
        <div className="w-14 h-14 rounded-full bg-nate-grey-100 flex items-center justify-center mx-auto mb-5">
          <PackageX className="w-7 h-7 text-nate-grey-400" />
        </div>
        <h1 className="font-serif text-2xl md:text-3xl text-nate-grey-900">{heading}</h1>
        <p className="text-nate-grey-500 mt-3">{message}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 bg-seg-ink text-bone text-sm font-medium px-6 py-3 rounded-full hover:bg-accent-dark transition-colors"
          >
            Continue shopping <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-nate-grey-600 px-6 py-3 rounded-full border border-nate-grey-200 hover:bg-nate-grey-50 transition-colors"
          >
            Back to home
          </Link>
        </div>
      </div>

      {suggestions.length > 0 && (
        <section className="mt-14 max-w-7xl mx-auto">
          <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-nate-grey-500 mb-5 text-center">
            You might also like
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {suggestions.slice(0, 4).map((p) => (
              <ProductCard
                key={p.id}
                id={p.id}
                slug={p.slug}
                name={p.name}
                price={p.price}
                comparePrice={p.comparePrice}
                imageUrl={p.imageUrl}
                categoryName={p.categoryName}
                isNew={p.isNew}
                productId={p.id}
                variantId={p.variantId}
                variantLabel={p.variantLabel}
                stock={p.stock}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** Parse Product.specs JSON into display rows. */
function readSpecs(v: unknown): { label: string; value: string; unit?: string }[] {
  if (!Array.isArray(v)) return [];
  return (v as { label?: unknown; value?: unknown; unit?: unknown }[])
    .filter((x) => x && typeof x.label === "string" && x.value != null)
    .map((x) => ({ label: String(x.label), value: String(x.value), unit: typeof x.unit === "string" ? x.unit : undefined }));
}
