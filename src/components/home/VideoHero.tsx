"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { HomeContent } from "@/lib/home-content";
import { SegmentLink } from "@/components/segment/SegmentLink";
import { WRAP } from "./ui";

/**
 * Full-screen hero: a muted, looping farm video under the glass header, with
 * the headline and Garden/Farm buttons in the lower left. The video stays on
 * its poster frame for visitors who prefer reduced motion, and a pause button
 * is always available.
 */
export function VideoHero({ content }: { content: HomeContent["hero"] }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v || !content.video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Autoplay can be refused (data saver, low power); the poster stays then.
    v.play().catch(() => {});
  }, [content.video]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <section
      className="relative -mt-[113px] h-[88svh] min-h-[560px] overflow-hidden bg-moss text-bone md:-mt-[122px] md:h-[94svh] md:min-h-[640px]"
      aria-label="Farmyzest"
    >
      {content.video ? (
        <video
          ref={video}
          className="absolute inset-0 h-full w-full object-cover"
          src={content.video}
          poster={content.poster || undefined}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      ) : (
        content.poster && (
          // eslint-disable-next-line @next/next/no-img-element -- plain still behind the text, any host allowed
          <img src={content.poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )
      )}

      {/* Readability: a soft dark wash, deeper at the bottom-left where the text sits. */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#121810]/85 via-[#121810]/30 to-[#121810]/15" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121810]/45 to-transparent md:via-transparent" aria-hidden="true" />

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

      {content.video && (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause background video" : "Play background video"}
          className="absolute bottom-5 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-bone/40 bg-black/20 text-bone backdrop-blur-md transition-colors hover:bg-black/35 sm:right-6 md:bottom-8 lg:right-10"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-px" />}
        </button>
      )}
    </section>
  );
}
