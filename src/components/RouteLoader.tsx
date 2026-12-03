"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useI18n } from "./I18nProvider";

/** Loading state while the real road distance and prices are calculated. */
export default function RouteLoader() {
  const { dict } = useI18n();
  const reduce = useReducedMotion();

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center" role="status" aria-live="polite">
      <div className="relative h-16 w-72 overflow-hidden">
        <div className="absolute inset-x-0 bottom-3 h-[3px] animate-road road-lines opacity-70" />
        <motion.img
          src="/vehicles/sedan.svg"
          alt=""
          className="absolute bottom-3 h-12 w-auto"
          initial={{ x: -70 }}
          animate={reduce ? { x: 110 } : { x: [-70, 250] }}
          transition={{ duration: 2.2, repeat: reduce ? 0 : Infinity, ease: "easeInOut" }}
        />
      </div>
      <p className="mt-6 font-display text-xl font-semibold">{dict.wizard.calculating}</p>
      <p className="mt-1 text-sm text-white/50">{dict.wizard.calculatingHint}</p>
    </div>
  );
}
