import { Check, Luggage, Users } from "lucide-react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { localePath, type Locale } from "@/lib/i18n/config";

type Props = {
  vehicle: { id: string; name: string; capacity: number; luggageCapacity: number; image: string };
  dict: Dictionary;
  locale: Locale;
  cta?: string;
};

/** Static vehicle card (home + /vehicles). The selectable card used in the wizard is VehicleOption. */
export default function VehicleShowcase({ vehicle, dict, locale, cta }: Props) {
  return (
    <article className="card group flex h-full flex-col p-6 transition duration-300 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-glow">
      <div className="relative mb-5 flex h-44 items-center justify-center rounded-2xl bg-gradient-to-b from-white/[0.07] to-transparent px-4">
        <div className="absolute inset-x-10 bottom-5 h-6 rounded-full bg-gold/10 blur-xl" />
        <img
          src={vehicle.image}
          alt={vehicle.name}
          loading="lazy"
          className="relative max-h-full w-auto max-w-full object-contain transition duration-500 group-hover:scale-105"
        />
      </div>

      <h3 className="font-display text-2xl font-semibold">{vehicle.name}</h3>
      <div className="mt-3 flex flex-wrap gap-2 text-sm text-white/75">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
          <Users className="h-3.5 w-3.5 text-gold" />
          {vehicle.capacity} {dict.vehicle.passengers}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1">
          <Luggage className="h-3.5 w-3.5 text-gold" />
          {vehicle.luggageCapacity} {dict.vehicle.luggage}
        </span>
      </div>

      <ul className="mt-5 space-y-2 text-sm text-white/70">
        {dict.vehicle.features.map((feature) => (
          <li key={feature} className="flex items-center gap-2">
            <Check className="h-4 w-4 text-gold" />
            {feature}
          </li>
        ))}
      </ul>

      {cta && (
        <Link href={localePath(locale, "/transfer")} className="btn-ghost mt-auto w-full !mt-6">
          {cta}
        </Link>
      )}
    </article>
  );
}
