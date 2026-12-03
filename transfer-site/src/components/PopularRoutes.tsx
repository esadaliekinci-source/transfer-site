"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveDraft } from "@/lib/draft";
import { localePath } from "@/lib/i18n/config";
import { POPULAR_ROUTES } from "@/lib/presets";
import { useI18n } from "./I18nProvider";
import Reveal from "./Reveal";

export default function PopularRoutes() {
  const { dict, locale } = useI18n();
  const router = useRouter();

  function open(index: number) {
    const route = POPULAR_ROUTES[index];
    saveDraft({ from: route.from, to: route.to, quote: null, vehicleId: null, autoQuote: false });
    router.push(localePath(locale, "/transfer"));
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {POPULAR_ROUTES.map((route, i) => (
        <Reveal key={`${route.from.label}-${route.to.label}`} delay={i * 0.05}>
          <button
            type="button"
            onClick={() => open(i)}
            className="card group flex w-full items-center justify-between gap-4 p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-gold/40"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm text-white/50">{route.from.label}</span>
              <span className="mt-1 flex items-center gap-2 font-display text-xl">
                <ArrowRight className="h-4 w-4 shrink-0 text-gold transition group-hover:translate-x-1" />
                <span className="truncate">{route.to.label}</span>
              </span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-gold">{dict.home.routesCta}</span>
          </button>
        </Reveal>
      ))}
    </div>
  );
}
