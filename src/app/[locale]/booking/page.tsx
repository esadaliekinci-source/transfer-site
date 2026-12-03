import type { Metadata } from "next";
import BookingFlow from "@/components/BookingFlow";
import ReservationBackdrop from "@/components/ReservationBackdrop";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/booking", getDictionary(locale).meta.booking, { noindex: true });
}

export default async function BookingPage({ params }: LocaleParams) {
  await resolveLocale(params);
  return (
    <section className="relative isolate min-h-screen bg-gradient-to-b from-navy/30 to-ink/35 pb-24 pt-28 sm:pt-36">
      <ReservationBackdrop />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(900px_420px_at_80%_0%,rgba(212,175,90,0.14),transparent_65%)]"
      />
      <div className="container-x relative max-w-6xl">
        <BookingFlow />
      </div>
    </section>
  );
}
