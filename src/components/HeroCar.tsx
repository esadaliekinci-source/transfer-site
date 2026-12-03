"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * The hero Vito: drives in from the right on load and settles, then idles with a light suspension bob.
 * The road marking under it keeps scrolling and speed streaks sweep past while it arrives.
 */
export default function HeroCar() {
  const reduce = useReducedMotion();
  const streaks = [
    { top: "22%", w: "38%", d: 0.0 },
    { top: "40%", w: "52%", d: 0.12 },
    { top: "58%", w: "44%", d: 0.06 },
    { top: "74%", w: "60%", d: 0.18 },
  ];

  return (
    <div className="relative w-[92%] sm:w-[72%] lg:w-full">
      {!reduce &&
        streaks.map((s) => (
          <motion.span
            key={s.top}
            className="absolute right-0 h-px bg-gradient-to-l from-transparent via-white/50 to-transparent"
            style={{ top: s.top, width: s.w }}
            initial={{ x: "-120%", opacity: 0 }}
            animate={{ x: "160%", opacity: [0, 0.9, 0] }}
            transition={{ duration: 1.6, delay: s.d, ease: "easeOut" }}
          />
        ))}

      <motion.div
        initial={reduce ? false : { x: "70%", opacity: 0, filter: "blur(10px)" }}
        animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="animate-float">
          <img
            src="/vehicles/vito.jpg"
            alt="Mercedes Vito VIP"
            width={1334}
            height={750}
            fetchPriority="high"
            className="relative mx-auto block w-full rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] [mask-image:radial-gradient(ellipse_at_center,#000_62%,transparent_100%)]"
          />
        </div>
      </motion.div>

      <div className="absolute inset-x-[-50%] bottom-[3%] h-[3px] animate-road road-lines opacity-70 [animation-direction:reverse]" />
      <div className="absolute inset-x-[-50%] bottom-[3%] h-px translate-y-[-8px] bg-gold/20" />
    </div>
  );
}
