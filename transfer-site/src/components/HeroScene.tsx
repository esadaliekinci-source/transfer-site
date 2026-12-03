/** Decorative hero background: glow, skyline, a gently floating car on a moving road. Pure CSS/SVG. */
export default function HeroScene() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(1100px_560px_at_78%_8%,rgba(212,175,90,0.20),transparent_62%),radial-gradient(900px_520px_at_8%_95%,rgba(48,82,180,0.28),transparent_62%)]" />

      <svg
        className="absolute inset-x-0 bottom-40 w-full opacity-[0.18]"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
      >
        <path
          fill="#9FB4E8"
          d="M0 240V170h70v-50h60v70h50V90h80v100h60v-60h70v80h60V110h90v90h70v-40h60v60h80V70h70v140h60v-70h80v90h70V120h60v100h80v-60h70v80h70V100h80v140z"
        />
      </svg>

      <div className="absolute inset-x-0 bottom-40 top-24 flex items-end justify-end overflow-hidden lg:left-auto lg:w-[54%]">
        <div className="relative w-[86%] sm:w-[68%] lg:w-full">
          <img
            src="/vehicles/sedan.svg"
            alt=""
            className="relative mx-auto block w-full animate-float opacity-35 drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)] sm:opacity-70 lg:opacity-100"
          />
          <div className="absolute inset-x-[-50%] bottom-[6%] h-[3px] animate-road road-lines opacity-60" />
          <div className="absolute inset-x-[-50%] bottom-[6%] h-px translate-y-[-8px] bg-gold/20" />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
    </div>
  );
}
