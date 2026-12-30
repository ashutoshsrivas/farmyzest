import type { HomeContent } from "@/lib/home-content";
import { SegmentLink } from "@/components/segment/SegmentLink";
import { HeroVideo } from "./HeroVideo";
import { WRAP } from "./ui";

/**
 * Full-screen hero: a muted, looping farm video under the glass header, with
 * the headline and Garden/Farm buttons in the lower left.
 */
export function VideoHero({ content }: { content: HomeContent["hero"] }) {
  return (
    <section
      className="relative -mt-[113px] h-[88svh] min-h-[560px] overflow-hidden bg-moss text-bone md:-mt-[122px] md:h-[94svh] md:min-h-[640px]"
      aria-label="Farmyzest"
    >
      <HeroVideo src={content.video} poster={content.poster}>
        <div className={`${WRAP} relative flex h-full flex-col justify-end pb-16 md:pb-24`}>
          <div className="rise max-w-4xl">
            {content.eyebrow && <p className="cat-label text-bone/80">{content.eyebrow}</p>}
            <h1 className="mt-4 font-serif text-[clamp(2.6rem,7vw,6rem)] leading-[0.98] text-balance">{content.headline}</h1>
            {content.body && <p className="mt-5 max-w-[44ch] text-[1.08rem] leading-relaxed text-bone/85 md:text-[1.25rem]">{content.body}</p>}
            <div className="mt-9 flex flex-wrap gap-3">
              {content.gardenCta && (
                <SegmentLink
                  segment="garden"
                  href="/shop?segment=garden"
                  className="inline-flex min-h-12 items-center rounded-full bg-bone px-7 text-[15px] font-medium text-moss transition-colors hover:bg-parchment"
                >
                  {content.gardenCta}
                </SegmentLink>
              )}
              {content.farmCta && (
                <SegmentLink
                  segment="farm"
                  href="/shop?segment=farm"
                  className="inline-flex min-h-12 items-center rounded-full border border-bone/50 bg-white/10 px-7 text-[15px] font-medium text-bone backdrop-blur-md transition-colors hover:bg-white/20"
                >
                  {content.farmCta}
                </SegmentLink>
              )}
            </div>
          </div>
        </div>
      </HeroVideo>
    </section>
  );
}
