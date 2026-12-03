import type { Metadata } from "next";
import TransferWizard from "@/components/TransferWizard";
import ReservationBackdrop from "@/components/ReservationBackdrop";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, resolveLocale, type LocaleParams } from "@/lib/seo";
import { getActiveDestinations, getActiveVehicles } from "@/lib/vehicles";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return pageMetadata(locale, "/transfer", getDictionary(locale).meta.transfer);
}

export default async function TransferPage({ params }: LocaleParams) {
  await resolveLocale(params);
  const [vehicles, destinations] = await Promise.all([getActiveVehicles(), getActiveDestinations()]);
  const maxPassengers = vehicles.length ? Math.max(...vehicles.map((v) => v.capacity)) : 13;

  return (
    <section className="relative isolate min-h-screen bg-gradient-to-b from-navy/30 to-ink/35 pb-24 pt-28 sm:pt-36">
      <ReservationBackdrop />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(900px_420px_at_80%_0%,rgba(212,175,90,0.14),transparent_65%)]"
      />
      <div className="container-x relative max-w-4xl">
        <TransferWizard maxPassengers={maxPassengers} destinations={destinations} />
      </div>
    </section>
  );
}
