import { Clock, ShieldCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import SectionHeader from "@/components/SectionHeader";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/about", getDictionary(locale).meta.about);
}

const VALUE_ICONS = [ShieldCheck, Clock, Sparkles];

export default async function AboutPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return (
    <>
      <PageHero title={dict.about.title} subtitle={dict.about.subtitle} />

      <section className="container-x py-16 sm:py-20">
        <Reveal className="mx-auto max-w-3xl">
          <h2 className="font-display text-3xl font-semibold">{dict.about.storyTitle}</h2>
          <div className="mt-6 space-y-5 text-lg leading-relaxed text-white/70">
            {dict.about.story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="bg-navy/25 py-16 sm:py-20">
        <div className="container-x">
          <SectionHeader title={dict.about.valuesTitle} />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {dict.about.values.map((value, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <Reveal key={value.title} delay={i * 0.08} className="h-full">
                  <div className="card h-full p-7">
                    <Icon className="h-8 w-8 text-gold" />
                    <h3 className="mt-5 font-display text-xl font-semibold">{value.title}</h3>
                    <p className="mt-2 leading-relaxed text-white/60">{value.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
