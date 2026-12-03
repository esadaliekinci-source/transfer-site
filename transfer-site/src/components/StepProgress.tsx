"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Fragment } from "react";
import { cn } from "@/lib/cn";

/** 1 ━━━ 2 ━━━ 3 ━━━ 4 ━━━ 5 */
export default function StepProgress({ current, labels }: { current: number; labels: string[] }) {
  return (
    <div className="mb-8" aria-label={labels[current - 1]}>
      <p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-gold sm:hidden">
        {current}/{labels.length} · {labels[current - 1]}
      </p>
      <ol className="flex items-center">
        {labels.map((label, i) => {
          const n = i + 1;
          const done = current > n;
          const active = current === n;
          return (
            <Fragment key={label}>
              <li className="flex flex-col items-center gap-1.5">
                <motion.span
                  initial={false}
                  animate={{ scale: active ? 1.08 : 1 }}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold transition-colors duration-300",
                    done && "border-gold bg-gold text-ink",
                    active && "border-gold bg-gold/15 text-gold",
                    !done && !active && "border-white/15 text-white/40",
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  {done ? <Check className="h-4 w-4" /> : n}
                </motion.span>
                <span
                  className={cn(
                    "hidden text-xs sm:block",
                    active ? "font-semibold text-white" : "text-white/45",
                  )}
                >
                  {label}
                </span>
              </li>
              {i < labels.length - 1 && (
                <li aria-hidden="true" className="relative mx-1.5 h-0.5 flex-1 rounded bg-white/10 sm:mb-6">
                  <motion.span
                    className="absolute inset-y-0 left-0 rounded bg-gold"
                    initial={false}
                    animate={{ width: current > n ? "100%" : "0%" }}
                    transition={{ duration: 0.5 }}
                  />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
