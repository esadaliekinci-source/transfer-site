/**
 * Soft, shady backdrop for the reservation pages: the Vito's starry-ceiling interior,
 * faded in from the right edge. Decorative only; the parent section must be `relative isolate`.
 */
export default function ReservationBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <img
        src="/vehicles/vito-interior.jpg"
        alt=""
        className="absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-[0.16] blur-[3px] sm:w-3/4 sm:opacity-[0.26] lg:w-1/2 [mask-image:linear-gradient(to_left,#000_35%,transparent_100%)]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink/60" />
    </div>
  );
}
