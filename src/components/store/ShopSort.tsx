"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Check } from "lucide-react";

interface SortOption {
  value: string;
  label: string;
}

// Right-hand "Sort by" control for the shop filter bar — the mirror of the
// FILTER button on the left. A small dropdown that rewrites ?sort= while
// preserving every other active filter.
export function ShopSort({ options, current }: { options: SortOption[]; current: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  function pick(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "newest") params.delete("sort");
    else params.set("sort", value);
    params.delete("page");
    const s = params.toString();
    router.push(s ? `/shop?${s}` : "/shop");
    setOpen(false);
  }

  const currentLabel = options.find((o) => o.value === current)?.label ?? "Newest";

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        onClick={() => setOpen((s) => !s)}
        className="inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium text-charcoal hover:bg-white/60 transition-colors cursor-pointer whitespace-nowrap"
      >
        <ArrowUpDown className="w-4 h-4" strokeWidth={1.75} />
        <span className="hidden sm:inline">{currentLabel}</span>
      </button>

      {open && (
        <div className="glass-panel menu-drop absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-white/60 py-1.5">
          {options.map((o) => {
            const active = o.value === current;
            return (
              <button
                key={o.value}
                onClick={() => pick(o.value)}
                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors ${
                  active ? "font-semibold text-seg-ink" : "text-charcoal hover:bg-white/70"
                }`}
              >
                {o.label}
                {active && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
