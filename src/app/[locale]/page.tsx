import { ArrowRight, BadgeCheck, CalendarCheck, Car, MapPin, Route, Smartphone, Sparkles, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import BookingPanel from "@/components/BookingPanel";
import HeroScene from "@/components/HeroScene";
import PopularRoutes from "@/components/PopularRoutes";
import Reveal from "@/components/Reveal";
import RouteIllustration from "@/components/RouteIllustration";
import SectionHeader from "@/components/SectionHeader";
import VehicleShowcase from "@/components/VehicleShowcase";
import { siteConfig } from "@/lib/config";
import { getDictionary } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/config";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/seo";
import { POPULAR_DESTINATIONS } from "@/lib/routes-data";
import { getActiveDestinations, getActiveVehicles } from "@/lib/vehicles";

// Vehicles come from the database (and can be edited in /admin), so this page is rendered per request.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/", getDictionary(locale).meta.home, { absoluteTitle: true });
}

const STEP_ICONS = [MapPin, Car, Wallet, CalendarCheck];
const WHY_ICONS = [Route, Smartphone, Sparkles];

export default async function HomePage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  const [vehicles, destinations] = await Promise.all([getActiveVehicles(), getActiveDestinations()]);
  const popular = POPULAR_DESTINATIONS.flatMap((n) => destinations.filter((d) => d.name === n));
  const maxPassengers = vehicles.length ? Math.max(...vehicles.map((v) => v.capacity)) : 13;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TaxiService",
    name: siteConfig.brand,
    description: dict.home.jsonLdDescription,
    url: `${siteConfig.siteUrl}${localePath(locale, "/")}`,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    areaServed: { "@type": "AdministrativeArea", name: "İzmir" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-navy/30 via-transparent to-ink/30 pb-48 pt-32 sm:pt-40 lg:pb-56">
        <HeroScene />
        <div className="container-x relative">
          <Reveal>
            <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              {dict.hero.badge}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mt-6 max-w-2xl font-display text-4xl font-semibold leading-[1.08] sm:text-6xl lg:text-7xl">
              {dict.hero.title1} <span className="gold-text">{dict.hero.title2}</span>
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">{dict.hero.subtitle}</p>
          </Reveal>
          <Reveal delay={0.24}>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
              {dict.hero.trust.map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-gold" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* BOOKING PANEL overlaps the hero */}
      <section className="container-x relative z-30 -mt-36 sm:-mt-32">
        <BookingPanel maxPassengers={maxPassengers} destinations={destinations} />
      </section>

      {/* POPULAR ROUTES */}
      <section className="container-x py-20 sm:py-24">
        <SectionHeader title={dict.home.routesTitle} subtitle={dict.home.routesSubtitle} />
        <div className="mt-12">
          <PopularRoutes destinations={popular} />
        </div>
      </section>

      {/* VEHICLES */}
      {vehicles.length > 0 && (
        <section className="bg-navy/25 py-20 sm:py-24">
          <div className="container-x">
            <SectionHeader title={dict.home.vehiclesTitle} subtitle={dict.home.vehiclesSubtitle} />
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {vehicles.map((v, i) => (
                <Reveal key={v.id} delay={i * 0.08} className="h-full">
                  <VehicleShowcase vehicle={v} dict={dict} locale={locale} />
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-10 text-center">
              <Link href={localePath(locale, "/vehicles")} className="btn-ghost">
                {dict.home.vehiclesAll}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* HOW IT WORKS */}
      <section className="container-x py-20 sm:py-24">
        <SectionHeader title={dict.home.howTitle} subtitle={dict.home.howSubtitle} />
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {dict.home.steps.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <Reveal key={step.title} delay={i * 0.08} className="h-full">
                <li className="card relative h-full p-6">
                  <span className="absolute right-5 top-4 font-display text-5xl font-semibold text-white/[0.06]">
                    {i + 1}
                  </span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{step.text}</p>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </section>

      {/* MAP TEASER */}
      <section className="bg-navy/25 py-20 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow mb-3">{dict.home.mapEyebrow}</p>
            <h2 className="section-title">{dict.home.mapTitle}</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/65">{dict.home.mapText}</p>
            <Link href={localePath(locale, "/transfer")} className="btn-gold mt-8">
              {dict.home.ctaButton}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="card overflow-hidden p-2">
              <RouteIllustration from={siteConfig.airportName} to="Çeşme" badge={dict.home.fixedBadge} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY US */}
      <section className="container-x py-20 sm:py-24">
        <SectionHeader title={dict.home.whyTitle} />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {dict.home.why.map((item, i) => {
            const Icon = WHY_ICONS[i];
            return (
              <Reveal key={item.title} delay={i * 0.08} className="h-full">
                <div className="card h-full p-7">
                  <Icon className="h-8 w-8 text-gold" />
                  <h3 className="mt-5 font-display text-xl font-semibold">{item.title}</h3>
                  <p className="mt-2 leading-relaxed text-white/60">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-gold/30 bg-gradient-to-br from-navy-700 via-navy to-ink p-10 text-center sm:p-16">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(600px_260px_at_50%_0%,rgba(212,175,90,0.22),transparent_70%)]"
            />
            <div className="relative">
              <h2 className="section-title">{dict.home.ctaTitle}</h2>
              <p className="mx-auto mt-4 max-w-md text-lg text-white/65">{dict.home.ctaText}</p>
              <Link href={localePath(locale, "/transfer")} className="btn-gold mt-8">
                {dict.home.ctaButton}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
