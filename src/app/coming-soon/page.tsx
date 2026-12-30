import type { Metadata } from "next";
import Link from "next/link";
import { HeroVideo } from "@/components/home/HeroVideo";
import { WRAP } from "@/components/home/ui";
import { getStoreContact, whatsappLink } from "@/lib/contact";
import { getHomeContent } from "@/lib/home-content-server";

// Shown by src/proxy.ts in place of every storefront page until an admin makes
// the site live. Text: admin → Homepage Content; background: the hero video.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Farmyzest | Coming soon",
  description: "Farmyzest by Nidhi Enterprises, trading since 1962. Our online garden and farm store is opening soon.",
};

const BUTTON = "inline-flex min-h-12 items-center rounded-full px-7 text-[15px] font-medium transition-colors";

export default async function ComingSoonPage() {
  const [{ hero, comingSoon }, contact] = await Promise.all([getHomeContent(), getStoreContact()]);

  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-moss text-bone">
      <HeroVideo src={hero.video} poster={hero.poster}>
        <div className={`${WRAP} relative flex flex-1 flex-col justify-between py-8 md:py-10`}>
          <div>
            <p className="font-serif text-[1.6rem] leading-none">Farmyzest</p>
            <p className="mt-1 text-[12px] text-bone/75">by Nidhi Enterprises</p>
          </div>

          <div className="rise max-w-4xl py-16">
            {comingSoon.eyebrow && <p className="cat-label text-bone/80">{comingSoon.eyebrow}</p>}
            <h1 className="mt-4 font-serif text-[clamp(3rem,9vw,7.5rem)] leading-[0.95] text-balance">{comingSoon.headline}</h1>
            {comingSoon.body && (
              <p className="mt-6 max-w-[46ch] text-[1.08rem] leading-relaxed text-bone/85 md:text-[1.25rem]">{comingSoon.body}</p>
            )}
            {(contact.whatsapp || contact.phoneHref) && (
              <div className="mt-9 flex flex-wrap gap-3">
                {contact.whatsapp && (
                  <a href={whatsappLink(contact.whatsapp)} className={`${BUTTON} bg-bone text-moss hover:bg-parchment`}>
                    WhatsApp us
                  </a>
                )}
                {contact.phoneHref && (
                  <a href={contact.phoneHref} className={`${BUTTON} border border-bone/50 bg-white/10 backdrop-blur-md hover:bg-white/20`}>
                    Call {contact.phone}
                  </a>
                )}
              </div>
            )}
          </div>

          <p className="pr-14 text-[13px] text-bone/65">
            <Link href="/auth/login" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-bone hover:underline">
              Staff sign in
            </Link>
          </p>
        </div>
      </HeroVideo>
    </main>
  );
}
