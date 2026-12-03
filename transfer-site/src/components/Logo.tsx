import { siteConfig } from "@/lib/config";

export default function Logo({ className = "" }: { className?: string }) {
  const [first, ...rest] = siteConfig.brand.split(" ");
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="logo-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F0DCA0" />
            <stop offset="1" stopColor="#A77F2E" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#logo-gold)" />
        <path
          d="M9 25c4-8 9-8 13-4s7 3 9-3"
          stroke="#060A14"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M10 18c3-5 7-5 10-2" stroke="#060A14" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-wide">
        {first} <span className="gold-text">{rest.join(" ")}</span>
      </span>
    </span>
  );
}
