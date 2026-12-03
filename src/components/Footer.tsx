import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { mailHref, phoneHref, siteConfig } from "@/lib/config";
import type { Dictionary } from "@/lib/i18n";
import { LOCALES, LOCALE_LABELS, localePath, type Locale } from "@/lib/i18n/config";
import Logo from "./Logo";

export default function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const links = [
    { href: "/", label: dict.nav.home },
    { href: "/transfer", label: dict.nav.transfer },
    { href: "/vehicles", label: dict.nav.vehicles },
    { href: "/about", label: dict.nav.about },
    { href: "/faq", label: dict.nav.faq },
    { href: "/contact", label: dict.nav.contact },
  ];

  return (
    <footer className="border-t border-white/10 bg-navy/85 backdrop-blur-xl">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">{dict.footer.tagline}</p>
          <div className="mt-6 flex flex-wrap gap-2" aria-label={dict.footer.languages}>
            {LOCALES.map((l) => (
              <Link
                key={l}
                href={localePath(l, "/")}
                hrefLang={l}
                className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                  l === locale
                    ? "border-gold/60 text-gold"
                    : "border-white/10 text-white/60 hover:border-white/30 hover:text-white"
                }`}
              >
                {LOCALE_LABELS[l]}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="eyebrow mb-4">{dict.footer.explore}</h2>
          <ul className="space-y-2.5 text-sm text-white/70">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={localePath(locale, l.href)} className="transition hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-4">{dict.footer.contactTitle}</h2>
          <ul className="space-y-3 text-sm text-white/70">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={phoneHref()} className="transition hover:text-gold">
                {siteConfig.phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={mailHref()} className="break-all transition hover:text-gold">
                {siteConfig.email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Instagram className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="transition hover:text-gold">
                {siteConfig.instagramHandle}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>{siteConfig.address}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {siteConfig.brand}. {dict.footer.rights}
      </div>
    </footer>
  );
}
