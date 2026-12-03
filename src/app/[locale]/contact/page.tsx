import { Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import { mailHref, phoneHref, siteConfig } from "@/lib/config";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/contact", getDictionary(locale).meta.contact);
}

export default async function ContactPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  const cards = [
    { icon: Phone, label: dict.contact.phone, value: siteConfig.phone, href: phoneHref() },
    { icon: Mail, label: dict.contact.email, value: siteConfig.email, href: mailHref() },
    {
      icon: MessageCircle,
      label: dict.contact.whatsapp,
      value: dict.contact.whatsappText,
      href: `https://wa.me/${siteConfig.whatsappNumber}`,
    },
    { icon: Instagram, label: "Instagram", value: siteConfig.instagramHandle, href: siteConfig.instagramUrl },
    { icon: MapPin, label: dict.contact.address, value: siteConfig.address, href: undefined },
  ];

  return (
    <>
      <PageHero title={dict.contact.title} subtitle={dict.contact.subtitle} />
      <section className="container-x grid gap-8 py-16 sm:py-20 lg:grid-cols-2">
        <div className="grid content-start gap-4">
          {cards.map((card, i) => {
            const body = (
              <div className="card flex items-start gap-4 p-5 transition duration-300 hover:border-gold/40">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                  <card.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="label !mb-0.5">{card.label}</span>
                  <span className="block break-words font-medium">{card.value}</span>
                </span>
              </div>
            );
            return (
              <Reveal key={card.label} delay={i * 0.06}>
                {card.href ? (
                  <a
                    href={card.href}
                    target={card.href.startsWith("http") ? "_blank" : undefined}
                    rel={card.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    {body}
                  </a>
                ) : (
                  body
                )}
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </section>
    </>
  );
}
