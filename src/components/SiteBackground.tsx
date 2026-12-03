/**
 * Fixed backdrop: many small, softly floating "islands" (blob-shaped photo tiles of Izmir landmarks)
 * scattered over a dark navy sea. Positions/sizes come from a seeded generator, so server and client match.
 * Pure CSS animation; hidden tiles on phones keep it light.
 */
const PHOTOS = {
  efes: "/bg/efes.jpg",
  tower: "/bg/saat-kulesi.jpg",
  alacati: "/bg/alacati.jpg",
} as const;

/** Different crops of each photo so the islands do not look like copies. [photo, zoom %, x %, y %] */
const CROPS: [keyof typeof PHOTOS, number, number, number][] = [
  ["efes", 260, 18, 32], ["tower", 220, 50, 12], ["alacati", 250, 12, 22], ["efes", 300, 82, 40],
  ["tower", 240, 50, 52], ["alacati", 280, 62, 8], ["efes", 240, 50, 72], ["tower", 300, 40, 82],
  ["alacati", 230, 88, 70], ["efes", 320, 68, 12], ["tower", 200, 55, 30], ["alacati", 300, 28, 82],
  ["efes", 220, 34, 92], ["alacati", 260, 52, 52], ["tower", 260, 62, 66],
];

/** Organic blob outlines (border-radius) */
const BLOBS = [
  "42% 58% 63% 37% / 45% 40% 60% 55%",
  "58% 42% 38% 62% / 55% 60% 40% 45%",
  "63% 37% 54% 46% / 39% 55% 45% 61%",
  "37% 63% 46% 54% / 58% 42% 58% 42%",
  "50% 50% 36% 64% / 62% 38% 62% 38%",
];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLS = 8;
const ROWS = 6;

const ISLANDS = (() => {
  const r = rng(20261203);
  const out: {
    left: number; top: number; size: number; ratio: number; blob: string; crop: (typeof CROPS)[number];
    dur: number; delay: number; rot: number; opacity: number; mobile: boolean;
  }[] = [];
  let n = 0;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const left = ((col + 0.15 + r() * 0.7) / COLS) * 100;
      const top = ((row + 0.15 + r() * 0.7) / ROWS) * 100;
      out.push({
        left, top,
        size: 4.5 + r() * 4.5, // vw
        ratio: 0.75 + r() * 0.5,
        blob: BLOBS[Math.floor(r() * BLOBS.length)],
        crop: CROPS[n % CROPS.length],
        dur: 9 + r() * 9,
        delay: -r() * 14,
        rot: (r() - 0.5) * 8,
        opacity: 0.55 + r() * 0.3,
        mobile: (row + col) % 2 === 0,
      });
      n++;
    }
  }
  return out;
})();

export default function SiteBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-ink">
      {/* the "sea" */}
      <div className="absolute inset-0 bg-[radial-gradient(900px_600px_at_15%_10%,rgba(30,50,100,0.45),transparent),radial-gradient(800px_600px_at_90%_85%,rgba(60,45,15,0.35),transparent)]" />

      {ISLANDS.map((it, i) => {
        const [photo, zoom, x, y] = it.crop;
        return (
          <div
            key={i}
            className={`island absolute ${it.mobile ? "" : "max-sm:hidden"}`}
            style={{
              left: `${it.left}%`,
              top: `${it.top}%`,
              width: `max(54px, ${it.size}vw)`,
              aspectRatio: String(it.ratio),
              borderRadius: it.blob,
              backgroundImage: `url(${PHOTOS[photo]})`,
              backgroundSize: `${zoom}%`,
              backgroundPosition: `${x}% ${y}%`,
              opacity: it.opacity,
              ["--dur" as string]: `${it.dur}s`,
              ["--delay" as string]: `${it.delay}s`,
              ["--rot" as string]: `${it.rot}deg`,
            }}
          />
        );
      })}

      {/* keeps text readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-ink/10 to-ink/55" />
    </div>
  );
}
