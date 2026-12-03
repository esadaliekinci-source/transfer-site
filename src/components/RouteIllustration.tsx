"use client";

import { motion, useReducedMotion } from "framer-motion";

const ROUTE = "M96 246 C 210 70, 310 290, 410 150 S 520 78, 548 92";

/**
 * Animated route drawing: the line draws itself and a vehicle drives from A to B.
 * Decorative (the route is a fixed-price transfer, not a live map).
 */
export default function RouteIllustration({
  from,
  to,
  badge,
}: {
  from?: string;
  to?: string;
  /** Short text in the chip at the top, e.g. the price. */
  badge?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <div className="relative">
      <svg viewBox="0 0 640 320" className="h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id="route-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#A77F2E" />
            <stop offset="1" stopColor="#F0DCA0" />
          </linearGradient>
          <pattern id="route-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="rgba(255,255,255,0.05)" />
          </pattern>
        </defs>
        <rect width="640" height="320" rx="28" fill="#0B1226" />
        <rect width="640" height="320" rx="28" fill="url(#route-grid)" />

        <path d={ROUTE} stroke="#000" strokeOpacity="0.4" strokeWidth="11" fill="none" strokeLinecap="round" />
        <motion.path
          d={ROUTE}
          stroke="url(#route-gold)"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />

        <g>
          <circle cx="96" cy="246" r="15" fill="#F0DCA0" />
          <circle cx="96" cy="246" r="6" fill="#060A14" />
          <circle cx="548" cy="92" r="15" fill="#D4AF5A" />
          <circle cx="548" cy="92" r="6" fill="#060A14" />
        </g>

        {!reduce && (
          <g>
            <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE} />
            <circle r="9" fill="#fff" stroke="#D4AF5A" strokeWidth="3" />
          </g>
        )}

        {badge && (
          <g transform="translate(248 28)">
            <rect width="144" height="44" rx="14" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.15)" />
            <text x="72" y="28" textAnchor="middle" fill="#F0DCA0" fontSize="17" fontWeight="700">
              {badge}
            </text>
          </g>
        )}
      </svg>

      {from && (
        <span className="absolute bottom-3 left-3 max-w-[46%] truncate rounded-lg bg-ink/70 px-2.5 py-1 text-xs text-white/85 backdrop-blur">
          <span className="font-bold text-gold-light">A</span> {from}
        </span>
      )}
      {to && (
        <span className="absolute right-3 top-3 max-w-[46%] truncate rounded-lg bg-ink/70 px-2.5 py-1 text-xs text-white/85 backdrop-blur">
          <span className="font-bold text-gold">B</span> {to}
        </span>
      )}
    </div>
  );
}
