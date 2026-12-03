"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowLeftRight, ArrowRight, Car, Clock, Route as RouteIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/client-api";
import { addDays, formatDuration, isPast, istanbulNow } from "@/lib/datetime";
import { loadDraft, saveDraft } from "@/lib/draft";
import { errorMessage } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/config";
import type { Place, Quote } from "@/lib/types";
import AnimatedNumber from "./AnimatedNumber";
import { useI18n } from "./I18nProvider";
import PlaceInput from "./PlaceInput";
import RouteLoader from "./RouteLoader";
import RouteMap from "./RouteMap";
import StepProgress from "./StepProgress";
import VehicleOption from "./VehicleOption";
import { DateField, PassengerStepper, TimeField } from "./fields";

const keyOf = (from: Place | null, to: Place | null, passengers: number) =>
  JSON.stringify([from?.label, from?.placeId, from?.lat, to?.label, to?.placeId, to?.lat, passengers]);

function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-5 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">
      {message}
    </p>
  );
}

/** Steps 1-4: route, date & passengers, vehicle, price & map. Step 5 (details) lives on /booking. */
export default function TransferWizard({ maxPassengers }: { maxPassengers: number }) {
  const { dict, locale } = useI18n();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [from, setFrom] = useState<Place | null>(null);
  const [to, setTo] = useState<Place | null>(null);
  const [date, setDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [time, setTime] = useState("12:00");
  const [passengers, setPassengers] = useState(2);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteKey, setQuoteKey] = useState("");
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [swapKey, setSwapKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runQuote(f: Place, t: Place, p: number, d: string, tm: string) {
    setLoading(true);
    setError(null);
    try {
      const q = await api<Quote>("/api/quote", {
        method: "POST",
        body: JSON.stringify({ from: f, to: t, passengers: p }),
      });
      setQuote(q);
      setQuoteKey(keyOf(f, t, p));
      setVehicleId(null);
      saveDraft({ from: f, to: t, date: d, time: tm, passengers: p, quote: q, vehicleId: null, autoQuote: false });
      setStep(3);
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError("generic", 0);
      setError(errorMessage(dict, err.code, { max: Number(err.data?.max ?? maxPassengers) }));
      setStep(2);
    } finally {
      setLoading(false);
    }
  }

  // Restore what the visitor entered on the home page (or earlier in this session).
  useEffect(() => {
    const now = istanbulNow();
    setMinDate(now.date);
    const d = loadDraft();
    const f = d.from ?? null;
    const t = d.to ?? null;
    const p = d.passengers ?? 2;
    const dt = d.date && d.date >= now.date ? d.date : addDays(now.date, 1);
    const tm = d.time ?? "12:00";
    setFrom(f);
    setTo(t);
    setDate(dt);
    setTime(tm);
    setPassengers(p);

    if (d.autoQuote && f && t) {
      void runQuote(f, t, p, dt, tm);
    } else if (d.quote && f && t) {
      setQuote(d.quote);
      setQuoteKey(keyOf(f, t, p));
      setVehicleId(d.vehicleId ?? null);
      setStep(d.vehicleId ? 4 : 3);
    } else if (f && t) {
      setStep(2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function swap() {
    setFrom(to);
    setTo(from);
    setSwapKey((k) => k + 1);
  }

  function goStep2() {
    if (!from) return setError(dict.errors.fromRequired);
    if (!to) return setError(dict.errors.toRequired);
    setError(null);
    setStep(2);
  }

  function goStep3() {
    if (!from || !to) return setStep(1);
    if (!date || !time) return setError(dict.errors.dateRequired);
    if (isPast(date, time)) return setError(dict.errors.past_date);
    if (passengers > maxPassengers) {
      return setError(errorMessage(dict, "too_many_passengers", { max: maxPassengers }));
    }
    setError(null);
    if (quote && quoteKey === keyOf(from, to, passengers)) {
      saveDraft({ date, time, passengers });
      setStep(3);
      return;
    }
    void runQuote(from, to, passengers, date, time);
  }

  function selectVehicle(id: string) {
    setVehicleId(id);
    saveDraft({ vehicleId: id });
    setStep(4);
  }

  function goBooking() {
    saveDraft({ from, to, date, time, passengers, quote, vehicleId, autoQuote: false });
    router.push(localePath(locale, "/booking"));
  }

  const selected = quote?.vehicles.find((v) => v.id === vehicleId) ?? null;
  const duration = quote ? formatDuration(quote.durationSeconds, dict.wizard.units) : "";
  const stepTitle = [dict.wizard.step1Title, dict.wizard.step2Title, dict.wizard.step3Title, dict.wizard.step4Title][step - 1];

  const back = (to: number) => (
    <button type="button" onClick={() => { setError(null); setStep(to); }} className="btn-ghost">
      <ArrowLeft className="h-4 w-4" />
      {dict.wizard.back}
    </button>
  );

  return (
    <div className="card p-5 sm:p-8">
      <StepProgress current={step} labels={dict.wizard.steps} />

      <AnimatePresence mode="wait">
        <motion.div
          key={loading ? "loading" : step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.25 }}
        >
          {loading ? (
            <RouteLoader />
          ) : (
            <>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">{stepTitle}</h2>

              {step === 1 && (
                <div>
                  <p className="mt-2 text-sm text-white/60">{dict.wizard.step1Hint}</p>
                  <div className="mt-6 grid gap-4">
                    <PlaceInput
                      key={`from-${swapKey}`}
                      kind="from"
                      label={dict.panel.from}
                      placeholder={dict.panel.fromPlaceholder}
                      value={from}
                      onChange={setFrom}
                    />
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={swap}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-white/60 transition hover:text-gold"
                      >
                        <ArrowLeftRight className="h-3.5 w-3.5" />
                        {dict.panel.swap}
                      </button>
                    </div>
                    <PlaceInput
                      key={`to-${swapKey}`}
                      kind="to"
                      label={dict.panel.to}
                      placeholder={dict.panel.toPlaceholder}
                      value={to}
                      onChange={setTo}
                    />
                  </div>
                  <ErrorBanner message={error} />
                  <div className="mt-8 flex justify-end">
                    <button type="button" onClick={goStep2} className="btn-gold">
                      {dict.wizard.continue}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/60">
                    <span className="truncate">{from?.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold" />
                    <span className="truncate">{to?.label}</span>
                  </p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <DateField label={dict.panel.date} value={date} min={minDate} onChange={setDate} />
                    <TimeField label={dict.panel.time} value={time} onChange={setTime} />
                    <div className="sm:col-span-2">
                      <PassengerStepper
                        label={dict.panel.passengers}
                        value={passengers}
                        onChange={setPassengers}
                        warnAbove={maxPassengers}
                      />
                    </div>
                  </div>
                  <ErrorBanner message={error} />
                  <div className="mt-8 flex justify-between gap-3">
                    {back(1)}
                    <button type="button" onClick={goStep3} className="btn-gold">
                      {dict.wizard.continue}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && quote && (
                <div>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
                    <span className="inline-flex items-center gap-2">
                      <RouteIcon className="h-4 w-4 text-gold" />
                      {quote.distanceKm} km
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gold" />
                      {duration}
                    </span>
                  </div>
                  <div className="mt-6 space-y-4">
                    {quote.vehicles.map((v) => (
                      <VehicleOption
                        key={v.id}
                        vehicle={v}
                        selected={v.id === vehicleId}
                        onSelect={() => selectVehicle(v.id)}
                      />
                    ))}
                  </div>
                  <ErrorBanner message={error} />
                  <div className="mt-8 flex justify-between">{back(2)}</div>
                </div>
              )}

              {step === 4 && quote && selected && from && to && (
                <div>
                  <div className="mt-6 grid gap-6 lg:grid-cols-5">
                    <RouteMap
                      className="lg:col-span-3"
                      origin={quote.origin}
                      destination={quote.destination}
                      polyline={quote.polyline}
                      fromLabel={from.label}
                      toLabel={to.label}
                    />
                    <dl className="space-y-4 lg:col-span-2">
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                        <dt className="label !mb-1">{dict.wizard.route}</dt>
                        <dd className="space-y-1 text-sm">
                          <p className="flex items-start gap-2">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold-light text-[11px] font-bold text-ink">A</span>
                            {from.label}
                          </p>
                          <p className="flex items-start gap-2">
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-ink">B</span>
                            {to.label}
                          </p>
                        </dd>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                          <dt className="label !mb-1">{dict.wizard.distance}</dt>
                          <dd className="font-display text-2xl font-semibold">{quote.distanceKm} km</dd>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                          <dt className="label !mb-1">{dict.wizard.duration}</dt>
                          <dd className="font-display text-2xl font-semibold">{duration}</dd>
                        </div>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                        <dt className="label !mb-1">{dict.wizard.vehicle}</dt>
                        <dd className="flex items-center gap-2 text-lg font-semibold">
                          <Car className="h-5 w-5 text-gold" />
                          {selected.name}
                        </dd>
                      </div>
                      <div className="rounded-2xl border border-gold/40 bg-gold/10 p-5">
                        <dt className="label !mb-1">{dict.wizard.price}</dt>
                        <dd className="font-display text-4xl font-semibold">
                          <span className="gold-text">
                            <AnimatedNumber value={selected.price} />
                          </span>{" "}
                          <span className="text-xl text-white/60">TL</span>
                        </dd>
                        <p className="mt-2 text-xs text-white/50">{dict.wizard.priceNote}</p>
                      </div>
                    </dl>
                  </div>
                  <div className="mt-8 flex flex-col-reverse justify-between gap-3 sm:flex-row">
                    {back(3)}
                    <button type="button" onClick={goBooking} className="btn-gold">
                      {dict.wizard.proceed}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
