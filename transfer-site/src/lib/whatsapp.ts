import { formatDate } from "./datetime";
import { formatPrice } from "./pricing";

export type WhatsAppBooking = {
  reference: string;
  from: string;
  to: string;
  pickupAddress: string;
  dropoffAddress: string;
  date: string;
  time: string;
  distanceKm: number;
  vehicle: string;
  passengers: number;
  luggage: number;
  price: number;
  name: string;
  phone: string;
  flightNumber?: string;
  note?: string;
};

/** The operator-facing message is always Turkish, whatever language the customer used. */
export function buildWhatsAppMessage(b: WhatsAppBooking): string {
  const lines = [
    "VIP Transfer Rezervasyon Talebi",
    `Rezervasyon No: ${b.reference}`,
    "",
    `Nereden: ${b.from}`,
    `Nereye: ${b.to}`,
    `Tarih: ${formatDate(b.date)}`,
    `Saat: ${b.time}`,
    `Mesafe: ${b.distanceKm} km`,
    `Araç: ${b.vehicle}`,
    `Yolcu: ${b.passengers}`,
    `Bavul: ${b.luggage}`,
    `Toplam Fiyat: ${formatPrice(b.price)}`,
  ];
  if (b.pickupAddress && b.pickupAddress !== b.from) lines.push(`Alınış adresi: ${b.pickupAddress}`);
  if (b.dropoffAddress && b.dropoffAddress !== b.to) lines.push(`Bırakılacak adres: ${b.dropoffAddress}`);
  if (b.flightNumber) lines.push(`Uçuş No: ${b.flightNumber}`);
  if (b.note) lines.push(`Not: ${b.note}`);
  lines.push("", `Ad Soyad: ${b.name}`, `Telefon: ${b.phone}`);
  return lines.join("\n");
}

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
