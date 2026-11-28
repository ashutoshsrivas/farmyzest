import Link from "next/link";
import { Reveal } from "./Reveal";

/** Page-width container used by every homepage section. */
export const WRAP = "mx-auto w-full max-w-[var(--w-content)] px-4 sm:px-6 lg:px-10";

/** Section opener: title (and optional line) on the left, link on the right. */
export function SectionHead({
  title,
  intro,
  link,
  tone = "light",
}: {
  title: string;
  intro?: string;
  link?: { label: string; href: string };
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <Reveal className={`mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 md:mb-14 ${dark ? "text-bone" : ""}`}>
      <div className="min-w-0 max-w-2xl">
        <h2 className="font-serif text-[2rem] leading-[1.08] tracking-[-0.02em] md:text-[2.75rem] text-balance">{title}</h2>
        {intro && <p className={`mt-3 text-[17px] ${dark ? "text-bone/75" : "text-stone"}`}>{intro}</p>}
      </div>
      {link && (
        <Link
          href={link.href}
          className={`group inline-flex items-center gap-2 text-[15px] font-medium ${dark ? "text-bone" : "text-charcoal hover:text-seg-ink"}`}
        >
          {link.label}
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      )}
    </Reveal>
  );
}
