"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Flag, Loader2, MapPin } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { errorMessage, fmt } from "@/lib/i18n";
import { PRESET_PLACES } from "@/lib/presets";
import type { Place } from "@/lib/types";
import { useI18n } from "./I18nProvider";

type Suggestion = { placeId: string; main: string; secondary: string; text: string };

type Props = {
  label: string;
  placeholder: string;
  value: Place | null;
  onChange: (place: Place | null) => void;
  kind: "from" | "to";
  error?: string | null;
};

function Option({
  active,
  main,
  secondary,
  onPick,
}: {
  active: boolean;
  main: string;
  secondary?: string;
  onPick: () => void;
}) {
  return (
    <li role="option" aria-selected={active}>
      <button
        type="button"
        onClick={onPick}
        className={cn(
          "flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/10",
          active && "bg-white/10",
        )}
      >
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-white">{main}</span>
          {secondary && <span className="block truncate text-xs text-white/50">{secondary}</span>}
        </span>
      </button>
    </li>
  );
}

export default function PlaceInput({ label, placeholder, value, onChange, kind, error }: Props) {
  const { dict, locale } = useI18n();
  const uid = useId();
  const listId = `${uid}-list`;

  const [text, setText] = useState(value?.label ?? "");
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const sessionToken = useRef("");
  const root = useRef<HTMLDivElement>(null);

  // When the parent sets a place (preset chip, swap, restored draft) show its label.
  useEffect(() => {
    if (value) setText(value.label);
  }, [value]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const query = text.trim();
  const selected = value !== null && value.label === text;
  const showingPresets = query.length < 2;

  useEffect(() => {
    if (!open || selected || query.length < 2) {
      setItems([]);
      setLoading(false);
      setFailure(null);
      return;
    }
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        if (!sessionToken.current) sessionToken.current = crypto.randomUUID();
        const res = await fetch(
          `/api/places/autocomplete?q=${encodeURIComponent(query)}&lang=${locale}&token=${sessionToken.current}`,
          { signal: controller.signal },
        );
        const data = (await res.json()) as { suggestions?: Suggestion[]; error?: string };
        if (!res.ok) throw new Error(data.error ?? "generic");
        setItems(data.suggestions ?? []);
        setFailure(null);
        setActive(-1);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setItems([]);
        setFailure((e as Error).message || "generic");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open, selected, locale]);

  function pick(place: Place) {
    onChange(place);
    setText(place.label);
    setOpen(false);
    setItems([]);
    sessionToken.current = "";
  }

  function onType(next: string) {
    setText(next);
    setOpen(true);
    if (value && next !== value.label) onChange(null);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const count = showingPresets ? PRESET_PLACES.length : items.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(count - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (active >= 0) {
        if (showingPresets) pick(PRESET_PLACES[active]);
        else if (items[active]) pick({ label: items[active].text, placeId: items[active].placeId });
      } else if (query.length >= 3 && !selected) {
        pick({ label: query });
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const Icon = kind === "from" ? MapPin : Flag;

  return (
    <div ref={root} className="relative">
      <label htmlFor={uid} className="label">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" />
        <input
          id={uid}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          value={text}
          placeholder={placeholder}
          onChange={(e) => onType(e.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn("field pl-11", error && "border-red-400/70")}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      )}

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-auto rounded-2xl border border-white/10 bg-navy-800/95 p-1.5 shadow-card backdrop-blur-xl"
          >
            {showingPresets ? (
              <>
                <li className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-white/40">
                  {dict.panel.quickPicks}
                </li>
                {PRESET_PLACES.map((p, i) => (
                  <Option key={p.label} active={active === i} main={p.label} onPick={() => pick(p)} />
                ))}
              </>
            ) : (
              <>
                {loading && (
                  <li className="flex items-center gap-2 px-3 py-3 text-sm text-white/60">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {dict.panel.searching}
                  </li>
                )}
                {!loading && failure && (
                  <li className="px-3 py-3 text-sm text-amber-300">{errorMessage(dict, failure)}</li>
                )}
                {!loading &&
                  items.map((s, i) => (
                    <Option
                      key={s.placeId}
                      active={active === i}
                      main={s.main}
                      secondary={s.secondary}
                      onPick={() => pick({ label: s.text, placeId: s.placeId })}
                    />
                  ))}
                {!loading && !failure && items.length === 0 && (
                  <li className="px-3 py-3 text-sm text-white/50">{dict.panel.noResults}</li>
                )}
                {query.length >= 3 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => pick({ label: query })}
                      className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-gold transition hover:bg-white/10"
                    >
                      {fmt(dict.panel.useTyped, { text: query })}
                    </button>
                  </li>
                )}
              </>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
