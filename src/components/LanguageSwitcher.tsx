"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { LOCALES, LOCALE_LABELS, localePath, stripLocale } from "@/lib/i18n/config";
import { useI18n } from "./I18nProvider";

export default function LanguageSwitcher({ variant = "dropdown" }: { variant?: "dropdown" | "inline" }) {
  const { locale, dict } = useI18n();
  const pathname = usePathname();
  const base = stripLocale(pathname);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  if (variant === "inline") {
    return (
      <div className="flex flex-wrap gap-2" role="group" aria-label={dict.nav.language}>
        {LOCALES.map((l) => (
          <Link
            key={l}
            href={localePath(l, base)}
            hrefLang={l}
            prefetch={false}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-sm transition",
              l === locale
                ? "border-gold bg-gold/15 font-semibold text-gold"
                : "border-white/15 text-white/70 hover:bg-white/10",
            )}
          >
            {LOCALE_LABELS[l]}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={dict.nav.language}
        className="flex h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-sm font-medium text-white/80 transition hover:bg-white/10"
      >
        <Globe className="h-4 w-4 text-gold" />
        {locale.toUpperCase()}
        <ChevronDown className={cn("h-3.5 w-3.5 transition", open && "rotate-180")} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full z-50 mt-2 w-44 rounded-2xl border border-white/10 bg-navy-800/95 p-1.5 shadow-card backdrop-blur-xl"
        >
          {LOCALES.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <Link
                href={localePath(l, base)}
                hrefLang={l}
                prefetch={false}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-white/80 transition hover:bg-white/10"
              >
                {LOCALE_LABELS[l]}
                {l === locale && <Check className="h-4 w-4 text-gold" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
