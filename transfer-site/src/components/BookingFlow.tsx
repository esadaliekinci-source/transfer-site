"use client";

import { CheckCircle2, Clock, Loader2, MessageCircle, Route as RouteIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ApiError, api } from "@/lib/client-api";
import { formatDuration, isPast } from "@/lib/datetime";
import { clearDraft, loadDraft } from "@/lib/draft";
import { errorMessage, fmt } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/config";
import { formatPrice } from "@/lib/pricing";
import type { Draft } from "@/lib/types";
import AnimatedNumber from "./AnimatedNumber";
import { useI18n } from "./I18nProvider";
import Modal from "./Modal";
import StepProgress from "./StepProgress";

type Form = {
  name: string;
  phone: string;
  email: string;
  pickup: string;
  dropoff: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  flight: string;
  note: string;
  website: string; // honeypot
};

type FieldKey = "name" | "phone" | "email" | "pickup" | "dropoff" | "date" | "passengers" | "luggage";
type FieldErrors = Partial<Record<FieldKey, string>>;
type BookingResult = { id: string; reference: string; price: number; whatsappUrl: string };

const EMPTY: Form = {
  name: "",
  phone: "",
  email: "",
  pickup: "",
  dropoff: "",
  date: "",
  time: "",
  passengers: 1,
  luggage: 0,
  flight: "",
  note: "",
  website: "",
};

function Field({
  label,
  error,
  hint,
  optional,
  children,
  htmlFor,
}: {
  label: string;
  error?: string;
  hint?: string;
  optional?: string;
  children: ReactNode;
  htmlFor: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">
        {label} {optional && <span className="normal-case tracking-normal text-white/35">{optional}</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-white/40">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

/** Step 5: customer details + final submit. Success opens a modal and redirects to WhatsApp. */
export default function BookingFlow() {
  const { dict, locale } = useI18n();
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Draft>({});
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState<{ code: string; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<BookingResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [count, setCount] = useState(6);

  const quote = draft.quote ?? null;
  const vehicle = quote?.vehicles.find((v) => v.id === draft.vehicleId) ?? null;

  useEffect(() => {
    const d = loadDraft();
    setDraft(d);
    const v = d.quote?.vehicles.find((x) => x.id === d.vehicleId);
    if (d.quote && v && d.from && d.to) {
      const passengers = Math.min(d.passengers ?? 1, v.capacity);
      setForm({
        ...EMPTY,
        pickup: d.from.label,
        dropoff: d.to.label,
        date: d.date ?? "",
        time: d.time ?? "12:00",
        passengers,
        luggage: Math.min(passengers, v.luggageCapacity),
      });
    }
    setReady(true);
  }, []);

  const closeModal = useCallback(() => setModalOpen(false), []);

  useEffect(() => {
    if (!result || !modalOpen) return;
    setCount(6);
    const timer = setInterval(() => setCount((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [result, modalOpen]);

  useEffect(() => {
    if (result && modalOpen && count <= 0) window.location.href = result.whatsappUrl;
  }, [count, result, modalOpen]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    if (form.name.trim().length < 2) e.name = dict.errors.nameInvalid;
    if (!/^\+?[0-9\s().-]{10,20}$/.test(form.phone.trim())) e.phone = dict.errors.phoneInvalid;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = dict.errors.emailInvalid;
    if (form.pickup.trim().length < 3) e.pickup = dict.errors.addressInvalid;
    if (form.dropoff.trim().length < 3) e.dropoff = dict.errors.addressInvalid;
    if (!form.date || !form.time) e.date = dict.errors.dateRequired;
    else if (isPast(form.date, form.time)) e.date = dict.errors.past_date;
    if (vehicle) {
      if (form.passengers < 1 || form.passengers > vehicle.capacity) e.passengers = dict.errors.capacity_exceeded;
      if (form.luggage < 0 || form.luggage > vehicle.luggageCapacity) e.luggage = dict.errors.luggage_exceeded;
    }
    return e;
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (!quote || !vehicle || submitting) return;
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setApiError(null);
    try {
      const res = await api<BookingResult>("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          quoteToken: quote.quoteToken,
          vehicleId: vehicle.id,
          customerName: form.name,
          phone: form.phone,
          email: form.email,
          pickupAddress: form.pickup,
          dropoffAddress: form.dropoff,
          date: form.date,
          time: form.time,
          passengerCount: form.passengers,
          luggageCount: form.luggage,
          flightNumber: form.flight,
          note: form.note,
          locale,
          website: form.website,
        }),
      });
      clearDraft();
      setResult(res);
      setModalOpen(true);
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError("generic", 0);
      setApiError({ code: err.code, message: errorMessage(dict, err.code) });
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="card h-96 animate-pulse" aria-busy="true" />;

  if (!quote || !vehicle || !draft.from || !draft.to) {
    if (result) return null;
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <h2 className="font-display text-2xl font-semibold">{dict.booking.missingTitle}</h2>
        <p className="mt-3 text-white/65">{dict.booking.missingText}</p>
        <Link href={localePath(locale, "/transfer")} className="btn-gold mt-6">
          {dict.booking.startOver}
        </Link>
      </div>
    );
  }

  const input = (_id: string, error?: string) => (error ? "field border-red-400/70" : "field");

  return (
    <>
      {!result && <StepProgress current={5} labels={dict.wizard.steps} />}

      <div className={result ? "hidden" : "grid gap-8 lg:grid-cols-[1fr_380px]"}>
        <form onSubmit={submit} noValidate className="card order-2 p-5 sm:p-8 lg:order-1">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">{dict.booking.title}</h2>
          <p className="mt-2 text-sm text-white/60">{dict.booking.subtitle}</p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <Field label={dict.booking.name} error={errors.name} htmlFor="b-name">
              <input id="b-name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={input("b-name", errors.name)} />
            </Field>
            <Field label={dict.booking.phone} error={errors.phone} htmlFor="b-phone">
              <input id="b-phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={input("b-phone", errors.phone)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label={dict.booking.email} error={errors.email} htmlFor="b-email">
                <input id="b-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={input("b-email", errors.email)} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label={dict.booking.pickup} error={errors.pickup} hint={dict.booking.pickupHint} htmlFor="b-pickup">
                <input id="b-pickup" value={form.pickup} onChange={(e) => set("pickup", e.target.value)} className={input("b-pickup", errors.pickup)} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label={dict.booking.dropoff} error={errors.dropoff} hint={dict.booking.pickupHint} htmlFor="b-dropoff">
                <input id="b-dropoff" value={form.dropoff} onChange={(e) => set("dropoff", e.target.value)} className={input("b-dropoff", errors.dropoff)} />
              </Field>
            </div>
            <Field label={dict.booking.date} error={errors.date} htmlFor="b-date">
              <input id="b-date" type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={input("b-date", errors.date)} />
            </Field>
            <Field label={dict.booking.time} htmlFor="b-time">
              <input id="b-time" type="time" value={form.time} onChange={(e) => set("time", e.target.value)} className="field" />
            </Field>
            <Field label={`${dict.booking.passengers} (max ${vehicle.capacity})`} error={errors.passengers} htmlFor="b-pax">
              <input id="b-pax" type="number" inputMode="numeric" min={1} max={vehicle.capacity} value={form.passengers} onChange={(e) => set("passengers", Number(e.target.value) || 0)} className={input("b-pax", errors.passengers)} />
            </Field>
            <Field label={`${dict.booking.luggage} (max ${vehicle.luggageCapacity})`} error={errors.luggage} htmlFor="b-lug">
              <input id="b-lug" type="number" inputMode="numeric" min={0} max={vehicle.luggageCapacity} value={form.luggage} onChange={(e) => set("luggage", Number(e.target.value) || 0)} className={input("b-lug", errors.luggage)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label={dict.booking.flight} optional={dict.booking.optional} htmlFor="b-flight">
                <input id="b-flight" maxLength={12} autoCapitalize="characters" value={form.flight} onChange={(e) => set("flight", e.target.value.toUpperCase())} className="field" placeholder="TK 2314" />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label={dict.booking.note} optional={dict.booking.optional} htmlFor="b-note">
                <textarea id="b-note" rows={3} maxLength={500} value={form.note} onChange={(e) => set("note", e.target.value)} placeholder={dict.booking.notePlaceholder} className="field resize-none" />
              </Field>
            </div>
          </div>

          {/* Honeypot: invisible to people, tempting to bots */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.website}
            onChange={(e) => set("website", e.target.value)}
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />

          {apiError && (
            <div role="alert" className="mt-6 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {apiError.message}
              {apiError.code === "quote_expired" && (
                <Link href={localePath(locale, "/transfer")} className="ml-2 font-semibold underline">
                  {dict.booking.startOver}
                </Link>
              )}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-gold mt-8 w-full sm:w-auto sm:px-10">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {dict.booking.sending}
              </>
            ) : (
              dict.booking.complete
            )}
          </button>
          <p className="mt-3 text-xs text-white/40">{dict.booking.privacy}</p>
        </form>

        <aside className="order-1 lg:order-2">
          <div className="card p-5 sm:p-6 lg:sticky lg:top-28">
            <h2 className="eyebrow mb-4">{dict.booking.summaryTitle}</h2>
            <img src={vehicle.image} alt={vehicle.name} className="mx-auto h-24 w-auto" />
            <p className="mt-3 text-center font-display text-xl font-semibold">{vehicle.name}</p>
            <div className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm text-white/75">
              <p><span className="font-semibold text-gold">A</span> {draft.from.label}</p>
              <p><span className="font-semibold text-gold">B</span> {draft.to.label}</p>
              <p className="flex flex-wrap gap-x-5 gap-y-1 pt-2 text-white/60">
                <span className="inline-flex items-center gap-1.5"><RouteIcon className="h-4 w-4 text-gold" />{quote.distanceKm} km</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-gold" />{formatDuration(quote.durationSeconds, dict.wizard.units)}</span>
              </p>
            </div>
            <div className="mt-5 rounded-2xl border border-gold/40 bg-gold/10 p-4">
              <p className="label !mb-1">{dict.wizard.price}</p>
              <p className="font-display text-3xl font-semibold">
                <span className="gold-text"><AnimatedNumber value={vehicle.price} /></span>{" "}
                <span className="text-lg text-white/60">TL</span>
              </p>
            </div>
            <Link href={localePath(locale, "/transfer")} className="mt-4 block text-center text-xs text-white/50 transition hover:text-gold">
              {dict.booking.changeRoute}
            </Link>
          </div>
        </aside>
      </div>

      <Modal open={modalOpen} onClose={closeModal} labelledBy="booking-success-title">
        {result && (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-gold" />
            <h2 id="booking-success-title" className="mt-4 font-display text-2xl font-semibold">
              {dict.booking.successTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/65">{dict.booking.successText}</p>
            <div className="mt-5 rounded-2xl bg-white/[0.06] p-4 text-sm">
              <p className="text-white/50">{dict.booking.reference}</p>
              <p className="font-display text-2xl font-semibold tracking-widest text-gold">{result.reference}</p>
              <p className="mt-1 text-white/70">{formatPrice(result.price)}</p>
            </div>
            <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-gold mt-6 w-full">
              <MessageCircle className="h-4 w-4" />
              {dict.booking.sendWhatsapp}
            </a>
            <p className="mt-3 text-xs text-white/45">{fmt(dict.booking.redirecting, { n: Math.max(count, 0) })}</p>
            <button type="button" onClick={closeModal} className="mt-3 text-sm text-white/60 underline-offset-4 hover:underline">
              {dict.booking.stay}
            </button>
          </div>
        )}
      </Modal>

      {result && !modalOpen && (
        <div className="card mx-auto mt-8 max-w-xl p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-gold" />
          <h2 className="mt-3 font-display text-2xl font-semibold">{dict.booking.successTitle}</h2>
          <p className="mt-2 text-sm text-white/60">
            {dict.booking.reference}: <span className="font-semibold text-gold">{result.reference}</span>
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-gold">
              <MessageCircle className="h-4 w-4" />
              {dict.booking.sendWhatsapp}
            </a>
            <Link href={localePath(locale, "/transfer")} className="btn-ghost">
              {dict.booking.newTransfer}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
