"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveDraft } from "@/lib/draft";
import { siteConfig } from "@/lib/config";
import { localePath } from "@/lib/i18n/config";
import type { DestinationOption } from "@/lib/types";
import { useI18n } from "./I18nProvider";
import Reveal from "./Reveal";

/** Popular destinations from the airport. Clicking one pre-fills the wizard. */
export default function PopularRoutes({ destinations }: { destinations: DestinationOption[] }) {
  const { dict, locale } = useI18n();
  const router = useRouter();

  function open(destination: DestinationOption) {
    saveDraft({ direction: "from_airport", destination, quote: null, vehicleId: null, autoQuote: false });
    router.push(localePath(locale, "/transfer"));
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {destinations.map((d, i) => (
        <Reveal key={d.id} delay={i * 0.05}>
          <button
            type="button"
            onClick={() => open(d)}
            className="card group flex w-full items-center justify-between gap-4 p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-gold/40"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm text-white/50">{siteConfig.airportName}</span>
              <span className="mt-1 flex items-center gap-2 font-display text-xl">
                <ArrowRight className="h-4 w-4 shrink-0 text-gold transition group-hover:translate-x-1" />
                <span className="truncate">{d.name}</span>
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-gold">{dict.home.routesCta}</span>
          </button>
        </Reveal>
      ))}
    </div>
  );
}
