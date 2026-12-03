import { prisma } from "@/lib/db";
import { json } from "@/lib/api";
import { siteConfig } from "@/lib/config";
import { isPast } from "@/lib/datetime";
import { calculatePrice } from "@/lib/pricing";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { verifyToken } from "@/lib/session";
import { bookingSchema } from "@/lib/validation";
import { buildWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";

export const runtime = "nodejs";

type QuotePayload = {
  fromLabel: string;
  toLabel: string;
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  distanceKm: number;
  durationSeconds: number;
};

export async function POST(req: Request) {
  if (!rateLimit(`booking:${clientIp(req)}`, 8, 10 * 60_000)) {
    return json({ error: "rate_limited" }, 429);
  }

  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request" }, 400);
  const b = parsed.data;

  // Distance and route come from our own signed quote, never from the browser.
  const quote = await verifyToken<QuotePayload>(b.quoteToken, "quote");
  if (!quote) return json({ error: "quote_expired" }, 410);

  if (isPast(b.date, b.time)) return json({ error: "past_date" }, 422);

  const vehicle = await prisma.vehicle.findFirst({ where: { id: b.vehicleId, active: true } });
  if (!vehicle) return json({ error: "vehicle_unavailable" }, 422);
  if (b.passengerCount > vehicle.capacity) return json({ error: "capacity_exceeded" }, 422);
  if (b.luggageCount > vehicle.luggageCapacity) return json({ error: "luggage_exceeded" }, 422);

  // The price is recalculated here from the database values.
  const price = calculatePrice(vehicle, quote.distanceKm, siteConfig.priceRounding);

  const booking = await prisma.booking.create({
    data: {
      customerName: b.customerName,
      phone: b.phone,
      email: b.email,
      fromAddress: quote.fromLabel,
      toAddress: quote.toLabel,
      fromLat: quote.fromLat,
      fromLng: quote.fromLng,
      toLat: quote.toLat,
      toLng: quote.toLng,
      pickupAddress: b.pickupAddress,
      dropoffAddress: b.dropoffAddress,
      distanceKm: quote.distanceKm,
      durationSeconds: quote.durationSeconds,
      date: b.date,
      time: b.time,
      passengerCount: b.passengerCount,
      luggageCount: b.luggageCount,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      price,
      flightNumber: b.flightNumber,
      note: b.note,
      locale: b.locale,
    },
  });

  const reference = booking.id.slice(-8).toUpperCase();
  const message = buildWhatsAppMessage({
    reference,
    from: quote.fromLabel,
    to: quote.toLabel,
    pickupAddress: b.pickupAddress,
    dropoffAddress: b.dropoffAddress,
    date: b.date,
    time: b.time,
    distanceKm: quote.distanceKm,
    vehicle: vehicle.name,
    passengers: b.passengerCount,
    luggage: b.luggageCount,
    price,
    name: b.customerName,
    phone: b.phone,
    flightNumber: b.flightNumber,
    note: b.note,
  });

  return json(
    { id: booking.id, reference, price, whatsappUrl: whatsappUrl(siteConfig.whatsappNumber, message) },
    201,
  );
}
