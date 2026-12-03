import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Faq from "@/components/Faq";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { siteConfig } from "@/lib/config";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/faq", getDictionary(locale).meta.faq);
}

export default async function FaqPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero title={dict.faq.title} subtitle={dict.faq.subtitle} />
      <section className="container-x max-w-3xl py-16 sm:py-20">
        <Faq items={dict.faq.items} />
        <Reveal>
          <div className="card mt-12 p-8 text-center">
            <h2 className="font-display text-2xl font-semibold">{dict.faq.stillTitle}</h2>
            <p className="mt-2 text-white/60">{dict.faq.stillText}</p>
            <a
              href={`https://wa.me/${siteConfig.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold mt-6"
            >
              <MessageCircle className="h-4 w-4" />
              {dict.contact.whatsapp}
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
