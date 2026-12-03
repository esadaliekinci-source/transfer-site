import Reveal from "./Reveal";

/** Title block used at the top of the inner pages. */
export default function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-navy/30 to-ink/35 pb-12 pt-32 sm:pb-16 sm:pt-40">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-0 bg-[radial-gradient(900px_400px_at_80%_0%,rgba(212,175,90,0.16),transparent_65%)]"
      />
      <div className="container-x relative">
        <Reveal>
          <h1 className="section-title max-w-3xl">{title}</h1>
        </Reveal>
        {subtitle && (
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-2xl text-lg text-white/65">{subtitle}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
