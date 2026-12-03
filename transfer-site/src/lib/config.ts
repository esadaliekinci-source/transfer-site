/**
 * Central site settings. Edit the values here or (preferably) in your .env file.
 * Vehicle prices are NOT here: they live in the database and are edited in /admin.
 */
export const siteConfig = {
  brand: "Meltem VIP Transfer",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  /** WhatsApp number, digits only, with country code. */
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "905550000000").replace(/\D/g, ""),
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+90 555 000 00 00",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "info@example.com",
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS ?? "İzmir, Türkiye",
  /** Prices are rounded UP to this many TL (1 = no rounding). */
  priceRounding: Math.max(1, Number(process.env.PRICE_ROUNDING ?? 10) || 10),
  /** How long a calculated quote stays valid. */
  quoteTtlMinutes: 30,
  placesRegion: process.env.PLACES_REGION ?? "tr",
  /** Autocomplete results are biased towards this point (İzmir). */
  mapCenter: { lat: 38.4237, lng: 27.1428 },
} as const;

export const phoneHref = () => `tel:${siteConfig.phone.replace(/[^\d+]/g, "")}`;
export const mailHref = () => `mailto:${siteConfig.email}`;
