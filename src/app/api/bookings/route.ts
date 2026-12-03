import { prisma } from "@/lib/db";
import { json } from "@/lib/api";
import { siteConfig } from "@/lib/config";
import { isPast } from "@/lib/datetime";
import { routeLabels } from "@/lib/pricing";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { verifyToken } from "@/lib/session";
import { bookingSchema } from "@/lib/validation";
import { buildWhatsAppMessage, whatsappUrl } from "@/lib/whatsapp";

export const runtime = "nodejs";

type QuotePayload = {
  destinationId: string;
  direction: "from_airport" | "to_airport";
};

export async function POST(req: Request) {
  if (!rateLimit(`booking:${clientIp(req)}`, 8, 10 * 60_000)) {
    return json({ error: "rate_limited" }, 429);
  }

  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "invalid_request" }, 400);
  const b = parsed.data;

  // The route comes from our own signed quote, never from the browser.
  const quote = await verifyToken<QuotePayload>(b.quoteToken, "quote");
  if (!quote) return json({ error: "quote_expired" }, 410);

  const destination = await prisma.destination.findFirst({ where: { id: quote.destinationId, active: true } });
  if (!destination) return json({ error: "route_unavailable" }, 422);

  if (isPast(b.date, b.time)) return json({ error: "past_date" }, 422);

  const vehicle = await prisma.vehicle.findFirst({ where: { id: b.vehicleId, active: true } });
  if (!vehicle) return json({ error: "vehicle_unavailable" }, 422);
  if (b.passengerCount > vehicle.capacity) return json({ error: "capacity_exceeded" }, 422);
  if (b.luggageCount > vehicle.luggageCapacity) return json({ error: "luggage_exceeded" }, 422);

  // The price is looked up here from the database, never taken from the browser.
  const row = await prisma.routePrice.findUnique({
    where: { destinationId_vehicleId: { destinationId: destination.id, vehicleId: vehicle.id } },
  });
  if (!row) return json({ error: "price_unavailable" }, 422);
  const price = row.price;
  const labels = routeLabels(quote.direction, destination.name);

  const booking = await prisma.booking.create({
    data: {
      customerName: b.customerName,
      phone: b.phone,
      email: b.email,
      fromAddress: labels.from,
      toAddress: labels.to,
      pickupAddress: b.pickupAddress,
      dropoffAddress: b.dropoffAddress,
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
    from: labels.from,
    to: labels.to,
    pickupAddress: b.pickupAddress,
    dropoffAddress: b.dropoffAddress,
    date: b.date,
    time: b.time,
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
