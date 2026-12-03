"use client";

import { ArrowLeftRight, ChevronDown, MapPin, Plane } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/config";
import type { DestinationOption, Direction } from "@/lib/types";
import { useI18n } from "./I18nProvider";

const norm = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

/** Searchable list of destinations (the places we have a fixed price for). */
function DestinationPicker({
  label,
  value,
  options,
  onChange,
  error,
}: {
  label: string;
  value: DestinationOption | null;
  options: DestinationOption[];
  onChange: (v: DestinationOption | null) => void;
  error?: string | null;
}) {
  const { dict } = useI18n();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => {
    const q = norm(query.trim());
    return q ? options.filter((o) => norm(o.name).includes(q)) : options;
  }, [options, query]);

  useEffect(() => setActive(0), [query, open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  function pick(o: DestinationOption) {
    onChange(o);
    setQuery("");
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(shown.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open && shown[active]) {
      e.preventDefault();
      pick(shown[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" />
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          value={open ? query : (value?.name ?? "")}
          placeholder={dict.panel.destinationPlaceholder}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className={cn("field pl-11 pr-10", error && "border-red-400/70")}
        />
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-auto rounded-2xl border border-white/10 bg-navy-800/95 p-1.5 shadow-card backdrop-blur-xl"
        >
          {shown.length === 0 && <li className="px-3 py-3 text-sm text-white/50">{dict.panel.noResults}</li>}
          {shown.map((o, i) => (
            <li
              key={o.id}
              role="option"
              aria-selected={value?.id === o.id}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(o);
              }}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm",
                i === active ? "bg-white/10 text-white" : "text-white/80",
                value?.id === o.id && "text-gold",
              )}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 text-gold/70" />
              {o.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AirportField({ label }: { label: string }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="field flex items-center gap-3 !bg-white/[0.03] text-white/85">
        <Plane className="h-4 w-4 shrink-0 text-gold" />
        <span className="truncate">{siteConfig.airportName}</span>
      </div>
    </div>
  );
}

/**
 * "From / To" pair where one side is always the airport and the other is a destination from the price list.
 * The swap button flips the direction (the price is the same both ways).
 */
export default function RouteFields({
  direction,
  onDirection,
  destination,
  onDestination,
  options,
  error,
  className,
}: {
  direction: Direction;
  onDirection: (d: Direction) => void;
  destination: DestinationOption | null;
  onDestination: (d: DestinationOption | null) => void;
  options: DestinationOption[];
  error?: string | null;
  className?: string;
}) {
  const { dict } = useI18n();
  const fromAirport = direction === "from_airport";

  const picker = (label: string) => (
    <DestinationPicker label={label} value={destination} options={options} onChange={onDestination} error={error} />
  );

  return (
    <div className={className}>
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={() => onDirection(fromAirport ? "to_airport" : "from_airport")}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-white/60 transition hover:text-gold"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          {dict.panel.swap}
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {fromAirport ? <AirportField label={dict.panel.from} /> : picker(dict.panel.from)}
        {fromAirport ? picker(dict.panel.to) : <AirportField label={dict.panel.to} />}
      </div>
    </div>
  );
}
