import { Photo } from "./Photo";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { whatsappLink, type StoreContact } from "@/lib/contact";
import type { HomeContent } from "@/lib/home-content";
import { Reveal } from "./Reveal";
import { WRAP } from "./ui";

/** Photo band with help options. WhatsApp and phone show only when set in admin → Settings. */
export function AskUs({ contact, content }: { contact: StoreContact; content: HomeContent["ask"] }) {
  return (
    <section className="relative overflow-hidden bg-moss text-bone">
      {content.image && <Photo src={content.image} alt={content.imageAlt} fill sizes="100vw" className="parallax-img object-cover" />}
      <div className="absolute inset-0 bg-[#121810]/55" />
      <div className={`${WRAP} relative py-20 md:py-28`}>
        <Reveal className="max-w-2xl">
          {content.eyebrow && <p className="cat-label text-bone/70">{content.eyebrow}</p>}
          <h2 className="mt-4 font-serif text-[2.2rem] leading-[1.05] tracking-[-0.02em] sm:text-[3rem] lg:text-[3.6rem] text-balance">
            {content.headline}
          </h2>
          {content.body && <p className="mt-5 max-w-[52ch] text-[17px] text-bone/85">{content.body}</p>}
        </Reveal>
        <Reveal delay={150} className="mt-8 flex flex-wrap gap-3">
          {contact.whatsapp && (
            <a
              href={whatsappLink(contact.whatsapp, "Hello Farmyzest, I need help choosing a product.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bone px-7 text-[15px] font-medium text-moss hover:bg-parchment"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.75} /> Chat on WhatsApp
            </a>
          )}
          {contact.phone && contact.phoneHref && (
            <a href={contact.phoneHref} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bone/60 px-7 text-[15px] font-medium hover:bg-bone hover:text-moss">
              <Phone className="h-4 w-4" strokeWidth={1.75} /> Call {contact.phone}
            </a>
          )}
          <Link
            href="/contact"
            className={`inline-flex min-h-12 items-center rounded-full px-7 text-[15px] font-medium ${
              contact.whatsapp || contact.phone ? "border border-bone/60 hover:bg-bone hover:text-moss" : "bg-bone text-moss hover:bg-parchment"
            }`}
          >
            {content.contactLabel || "Write to us"}
          </Link>
        </Reveal>
        {contact.address && <p className="mt-6 text-sm text-bone/70">{contact.address}</p>}
      </div>
    </section>
  );
}
