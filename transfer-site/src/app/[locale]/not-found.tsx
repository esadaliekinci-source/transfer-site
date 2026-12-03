"use client";

import Link from "next/link";
import { useI18n } from "@/components/I18nProvider";
import { localePath } from "@/lib/i18n/config";

export default function NotFound() {
  const { dict, locale } = useI18n();
  return (
    <section className="container-x flex min-h-[75vh] flex-col items-center justify-center pt-24 text-center">
      <p className="gold-text font-display text-8xl font-semibold">404</p>
      <h1 className="mt-4 font-display text-3xl font-semibold">{dict.notFound.title}</h1>
      <p className="mt-3 max-w-md text-white/60">{dict.notFound.text}</p>
      <Link href={localePath(locale, "/")} className="btn-gold mt-8">
        {dict.notFound.home}
      </Link>
    </section>
  );
}
