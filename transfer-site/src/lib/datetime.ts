const TZ = "Europe/Istanbul";

/** Current date/time in Turkey as { date: "YYYY-MM-DD", time: "HH:mm" }. */
export function istanbulNow(): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isPast(date: string, time: string): boolean {
  const now = istanbulNow();
  return `${date}T${time}` < `${now.date}T${now.time}`;
}

export function formatDuration(seconds: number, units: { hour: string; minute: string }): string {
  const total = Math.max(1, Math.round(seconds / 60));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return [h ? `${h} ${units.hour}` : "", m ? `${m} ${units.minute}` : ""].filter(Boolean).join(" ");
}

/** "2026-11-27" -> "27.11.2026" */
export function formatDate(date: string): string {
  return date.split("-").reverse().join(".");
}
