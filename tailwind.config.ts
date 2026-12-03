import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#060A14",
        navy: { DEFAULT: "#0B1226", 800: "#101A33", 700: "#17233F" },
        gold: { DEFAULT: "#D4AF5A", light: "#F0DCA0", dark: "#A77F2E" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      boxShadow: {
        glow: "0 12px 40px -12px rgba(212,175,90,.55)",
        card: "0 24px 60px -24px rgba(0,0,0,.65)",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        road: {
          from: { backgroundPosition: "0 0" },
          to: { backgroundPosition: "-120px 0" },
        },
        shimmer: {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(100%)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        road: "road 1.4s linear infinite",
        shimmer: "shimmer 2.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
