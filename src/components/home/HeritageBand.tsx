import { Photo } from "./Photo";
import Link from "next/link";
import type { HomeContent } from "@/lib/home-content";
import { Reveal } from "./Reveal";
import { WRAP } from "./ui";

/** Full-bleed photo band: the business story, from confirmed facts only. */
export function HeritageBand({ content: HERITAGE }: { content: HomeContent["heritage"] }) {
  return (
    <section className="relative overflow-hidden bg-moss text-bone">
      {HERITAGE.image && <Photo src={HERITAGE.image} alt={HERITAGE.imageAlt} fill sizes="100vw" className="parallax-img object-cover" />}
      <div className="absolute inset-0 bg-[#121810]/62" />
      <div className={`${WRAP} relative py-24 md:py-36`}>
        <div className="grid gap-14 md:grid-cols-[1.25fr_1fr] md:items-end">
          <div className="min-w-0">
            <Reveal>
              {HERITAGE.title && <p className="cat-label text-bone/65">{HERITAGE.title}</p>}
              <p className="mt-4 font-serif text-[5rem] leading-[0.85] tracking-[-0.045em] sm:text-[7.5rem] lg:text-[10rem]">{HERITAGE.bigYear}</p>
            </Reveal>
            <Reveal delay={150}>
              <p className="mt-8 max-w-[38ch] text-[1.2rem] leading-relaxed text-bone/85 md:text-[1.35rem] text-pretty">{HERITAGE.body}</p>
            </Reveal>
            {HERITAGE.linkLabel && (
              <Reveal delay={250} className="mt-10">
                <Link href="/about" className="inline-flex min-h-12 items-center rounded-full bg-bone px-7 text-[15px] font-medium text-moss hover:bg-parchment transition-colors">
                  {HERITAGE.linkLabel}
                </Link>
              </Reveal>
            )}
          </div>
          <div className="min-w-0">
            {HERITAGE.inset && (
              <Reveal delay={200} className="relative mb-10 aspect-[4/5] max-w-xs overflow-hidden rounded-2xl md:ml-auto">
                <Photo src={HERITAGE.inset} alt={HERITAGE.insetAlt} fill sizes="(max-width: 768px) 80vw, 25vw" className="object-cover" />
              </Reveal>
            )}
            {HERITAGE.milestones.length > 0 && (
              <ol className="border-t border-bone/25">
                {HERITAGE.milestones.map((m, i) => (
                  <Reveal as="li" key={`${i}-${m.year}`} delay={300 + i * 100} className="grid grid-cols-[96px_1fr] items-baseline gap-4 border-b border-bone/25 py-5">
                    <span className="font-serif text-[1.6rem] leading-none">{m.year}</span>
                    <span className="text-[16px] text-bone/80">{m.text}</span>
                  </Reveal>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
