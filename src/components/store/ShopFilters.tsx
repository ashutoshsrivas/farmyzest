"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { FilterDrawer } from "./FilterDrawer";
import { colorHex } from "@/lib/variant-label";

interface ShopFiltersProps {
  sizes: string[];
  colors: string[];
  brands?: string[];
  categories?: { name: string; slug: string }[];
  priceRange: { min: number; max: number };
  currentCategory?: string;
  currentCategorySlug?: string;
}

export function ShopFilters({ sizes, colors, brands = [], categories = [], priceRange, currentCategory, currentCategorySlug }: ShopFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="shrink-0 inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium text-charcoal hover:bg-white/60 transition-colors cursor-pointer"
      >
        <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
        <span className="hidden sm:inline">Filter</span>
      </button>
      <FilterDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        sizes={sizes}
        colors={colors.map((c) => ({ name: c, hex: colorHex(c) }))}
        brands={brands}
        categories={categories}
        priceRange={priceRange}
        currentCategory={currentCategory}
        currentCategorySlug={currentCategorySlug}
      />
    </>
  );
}