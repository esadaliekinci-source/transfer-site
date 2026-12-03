"use client";

import { motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { EASE } from "@/lib/cn";
import { addDays, isPast, istanbulNow } from "@/lib/datetime";
import { saveDraft } from "@/lib/draft";
import { fmt } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/config";
import type { DestinationOption, Direction } from "@/lib/types";
import { useI18n } from "./I18nProvider";
import RouteFields from "./RouteFields";
import { DateField, PassengerStepper, TimeField } from "./fields";

/** The big booking panel under the hero: route (airport <-> destination) / date / time / passengers. */
export default function BookingPanel({
  maxPassengers,
  destinations,
}: {
  maxPassengers: number;
  destinations: DestinationOption[];
}) {
  const { dict, locale } = useI18n();
  const router = useRouter();

  const [direction, setDirection] = useState<Direction>("from_airport");
  const [destination, setDestination] = useState<DestinationOption | null>(null);
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [time, setTime] = useState("12:00");
  const [passengers, setPassengers] = useState(2);
  const [error, setError] = useState<{ field: "route" | "form"; message: string } | null>(null);
  const [pending, setPending] = useState(false);

  // Dates depend on the visitor's clock, so they are set after hydration.
  useEffect(() => {
    const now = istanbulNow();
    setMinDate(now.date);
    setDate(addDays(now.date, 1));
  }, []);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!destination) return setError({ field: "route", message: dict.errors.destinationRequired });
    if (!date || !time) return setError({ field: "form", message: dict.errors.dateRequired });
    if (isPast(date, time)) return setError({ field: "form", message: dict.errors.past_date });
    if (passengers > maxPassengers) {
      return setError({ field: "form", message: fmt(dict.errors.too_many_passengers, { max: maxPassengers }) });
    }
    setError(null);
    setPending(true);
    saveDraft({ direction, destination, date, time, passengers, quote: null, vehicleId: null, autoQuote: true });
    router.push(localePath(locale, "/transfer"));
  }

  return (
    <motion.form
      onSubmit={submit}
      noValidate
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
      className="card relative p-5 sm:p-7"
    >
      <RouteFields
        direction={direction}
        onDirection={setDirection}
        destination={destination}
        onDestination={setDestination}
        options={destinations}
        error={error?.field === "route" ? error.message : null}
      />

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
        <DateField label={dict.panel.date} value={date} min={minDate} onChange={setDate} />
        <TimeField label={dict.panel.time} value={time} onChange={setTime} />
        <div className="col-span-2 lg:col-span-1">
          <PassengerStepper
            label={dict.panel.passengers}
            value={passengers}
            onChange={setPassengers}
            warnAbove={maxPassengers}
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="btn-gold col-span-2 w-full lg:col-span-1 lg:h-[50px] lg:w-auto lg:px-8"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {dict.panel.calculate}
          {!pending && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>

      {error?.field === "form" && (
        <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error.message}
        </p>
      )}
    </motion.form>
  );
}
