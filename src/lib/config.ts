/**
 * Central site settings. Edit the values here or (preferably) in your .env file.
 * Prices are NOT here: route prices live in the database and are edited in /admin.
 */
/** Uses the .env value unless it is empty or still the old example placeholder. */
function fromEnv(value: string | undefined, fallback: string, placeholders: string[] = []): string {
  const v = value?.trim();
  return v && !placeholders.includes(v) ? v : fallback;
}

export const siteConfig = {
  brand: "İzmir Fly VIP Transfer",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** WhatsApp number, digits only, with country code. */
  whatsappNumber: fromEnv(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, "905528798199", ["905550000000"]).replace(/\D/g, ""),
  phone: fromEnv(process.env.NEXT_PUBLIC_CONTACT_PHONE, "+90 552 879 81 99", ["+90 555 000 00 00"]),
  email: fromEnv(process.env.NEXT_PUBLIC_CONTACT_EMAIL, "izmirflyvip@gmail.com", ["info@example.com"]),
  instagramUrl: fromEnv(process.env.NEXT_PUBLIC_INSTAGRAM_URL, "https://www.instagram.com/izmirflyviptransfer/"),
  instagramHandle: "@izmirflyviptransfer",
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS ?? "İzmir, Türkiye",
  /** All transfers start or end here. */
  airportName: "İzmir Adnan Menderes Havalimanı",
  /** How long a calculated quote stays valid. */
  quoteTtlMinutes: 30,
} as const;

export const phoneHref = () => `tel:${siteConfig.phone.replace(/[^\d+]/g, "")}`;
export const mailHref = () => `mailto:${siteConfig.email}`;
