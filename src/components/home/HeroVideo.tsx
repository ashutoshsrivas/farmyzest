"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Muted looping background video that fills its (relative) parent, with a
 * dark wash for readable text and a pause button. Stays on the poster frame
 * for visitors who prefer reduced motion.
 */
export function HeroVideo({ src, poster, children }: { src: string; poster: string; children: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v || !src) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Autoplay can be refused (data saver, low power); the poster stays then.
    v.play().catch(() => {});
  }, [src]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <>
      {src ? (
        <video
          ref={video}
          className="absolute inset-0 h-full w-full object-cover"
          src={src}
          poster={poster || undefined}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
      ) : (
        poster && (
          // eslint-disable-next-line @next/next/no-img-element -- plain still behind the text, any host allowed
          <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )
      )}

      {/* Readability: a soft dark wash, deeper at the bottom-left where the text sits. */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#121810]/85 via-[#121810]/30 to-[#121810]/15" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121810]/45 to-transparent" aria-hidden="true" />

      {children}

      {src && (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause background video" : "Play background video"}
          className="absolute bottom-5 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-bone/40 bg-black/20 text-bone backdrop-blur-md transition-colors hover:bg-black/35 sm:right-6 md:bottom-8 lg:right-10"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-px" />}
        </button>
      )}
    </>
  );
}
