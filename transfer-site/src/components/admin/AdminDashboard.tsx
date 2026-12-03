"use client";

import { Car, ClipboardList, Loader2, LogOut, Plus, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { ApiError, api } from "@/lib/client-api";
import { cn } from "@/lib/cn";
import { formatDate, formatDuration } from "@/lib/datetime";
import { formatPrice } from "@/lib/pricing";

type Status = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

type AdminBooking = {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  fromAddress: string;
  toAddress: string;
  pickupAddress: string;
  dropoffAddress: string;
  distanceKm: number;
  durationSeconds: number;
  date: string;
  time: string;
  passengerCount: number;
  luggageCount: number;
  vehicleName: string;
  price: number;
  status: Status;
  flightNumber: string;
  note: string;
  locale: string;
  createdAt: string;
};

type AdminVehicle = {
  id: string;
  name: string;
  capacity: number;
  luggageCapacity: number;
  basePrice: number;
  pricePerKm: number;
  minimumPrice: number;
  image: string;
  active: boolean;
  sortOrder: number;
};

const STATUS_LABELS: Record<Status, string> = {
  PENDING: "Bekliyor",
  CONFIRMED: "Onaylandı",
  COMPLETED: "Tamamlandı",
  CANCELLED: "İptal",
};

const STATUS_STYLES: Record<Status, string> = {
  PENDING: "bg-amber-400/15 text-amber-200 border-amber-400/30",
  CONFIRMED: "bg-sky-400/15 text-sky-200 border-sky-400/30",
  COMPLETED: "bg-emerald-400/15 text-emerald-200 border-emerald-400/30",
  CANCELLED: "bg-red-400/15 text-red-200 border-red-400/30",
};

const STATUSES = Object.keys(STATUS_LABELS) as Status[];

/** Redirects to the login page when the session has expired. Returns a readable message otherwise. */
function describeError(e: unknown): string {
  if (e instanceof ApiError && e.status === 401) {
    window.location.href = "/admin/login";
    return "Oturum süresi doldu.";
  }
  if (e instanceof ApiError && e.code === "invalid_request") return "Girilen değerler geçersiz. Lütfen kontrol edin.";
  return "İşlem başarısız oldu. Lütfen tekrar deneyin.";
}

// ------------------------------------------------------------------ Bookings

function BookingsTab() {
  const [bookings, setBookings] = useState<AdminBooking[] | null>(null);
  const [filter, setFilter] = useState<"" | Status>("");
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<{ bookings: AdminBooking[] }>(
        `/api/admin/bookings${filter ? `?status=${filter}` : ""}`,
      );
      setBookings(data.bookings);
      setError(null);
    } catch (e) {
      setError(describeError(e));
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(id: string, status: Status) {
    setBookings((prev) => prev?.map((b) => (b.id === id ? { ...b, status } : b)) ?? null);
    try {
      await api(`/api/admin/bookings/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    } catch (e) {
      setError(describeError(e));
      void load();
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Duruma göre filtrele">
        {([["", "Tümü"], ...STATUSES.map((s) => [s, STATUS_LABELS[s]])] as [string, string][]).map(([value, label]) => (
          <button
            key={value || "all"}
            type="button"
            onClick={() => setFilter(value as "" | Status)}
            className={cn(
              "rounded-xl border px-4 py-2 text-sm transition",
              filter === value ? "border-gold bg-gold/15 font-semibold text-gold" : "border-white/15 text-white/70 hover:bg-white/10",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}

      {bookings === null ? (
        <div className="mt-8 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-gold" /></div>
      ) : bookings.length === 0 ? (
        <p className="mt-10 text-center text-white/50">Henüz rezervasyon yok.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {bookings.map((b) => {
            const open = openId === b.id;
            return (
              <li key={b.id} className="card p-4 sm:p-5">
                <div className="grid gap-4 lg:grid-cols-[150px_1fr_auto_170px] lg:items-center">
                  <div>
                    <p className="font-semibold">{formatDate(b.date)}</p>
                    <p className="text-sm text-white/55">{b.time}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold">{b.customerName}</p>
                    <p className="truncate text-sm text-white/60">
                      {b.fromAddress} → {b.toAddress}
                    </p>
                    <p className="text-xs text-white/40">
                      {b.vehicleName} · {b.passengerCount} yolcu · {b.distanceKm} km
                    </p>
                  </div>
                  <p className="font-semibold text-gold">{formatPrice(b.price)}</p>
                  <select
                    aria-label="Rezervasyon durumu"
                    value={b.status}
                    onChange={(e) => void changeStatus(b.id, e.target.value as Status)}
                    className={cn("rounded-xl border px-3 py-2.5 text-sm font-semibold outline-none", STATUS_STYLES[b.status])}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} className="bg-navy-800 text-white">
                        {STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : b.id)}
                  className="mt-3 text-xs text-white/50 underline-offset-4 hover:text-gold hover:underline"
                >
                  {open ? "Detayı gizle" : "Detayları göster"}
                </button>

                {open && (
                  <dl className="mt-4 grid gap-x-8 gap-y-3 border-t border-white/10 pt-4 text-sm sm:grid-cols-2">
                    <Detail label="Rezervasyon No" value={b.id.slice(-8).toUpperCase()} />
                    <Detail label="Oluşturulma" value={new Date(b.createdAt).toLocaleString("tr-TR")} />
                    <Detail label="Telefon" value={<a className="text-gold" href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}>{b.phone}</a>} />
                    <Detail label="E-posta" value={<a className="text-gold" href={`mailto:${b.email}`}>{b.email}</a>} />
                    <Detail label="Alınış adresi" value={b.pickupAddress} />
                    <Detail label="Bırakılacak adres" value={b.dropoffAddress} />
                    <Detail label="Süre" value={formatDuration(b.durationSeconds, { hour: "sa", minute: "dk" })} />
                    <Detail label="Bavul" value={String(b.luggageCount)} />
                    <Detail label="Uçuş No" value={b.flightNumber || "-"} />
                    <Detail label="Dil" value={b.locale.toUpperCase()} />
                    <div className="sm:col-span-2"><Detail label="Not" value={b.note || "-"} /></div>
                  </dl>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="label !mb-0.5">{label}</dt>
      <dd className="break-words text-white/85">{value}</dd>
    </div>
  );
}

// ------------------------------------------------------------------ Vehicles

const NEW_VEHICLE: AdminVehicle = {
  id: "",
  name: "",
  capacity: 4,
  luggageCapacity: 4,
  basePrice: 500,
  pricePerKm: 30,
  minimumPrice: 1500,
  image: "/vehicles/sedan.svg",
  active: true,
  sortOrder: 10,
};

function VehicleForm({
  vehicle,
  isNew,
  onSaved,
  onDeleted,
}: {
  vehicle: AdminVehicle;
  isNew?: boolean;
  onSaved: () => void;
  onDeleted?: () => void;
}) {
  const [v, setV] = useState(vehicle);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const dirty = isNew || JSON.stringify(v) !== JSON.stringify(vehicle);

  const num = (key: keyof AdminVehicle) => (e: ChangeEvent<HTMLInputElement>) =>
    setV((prev) => ({ ...prev, [key]: e.target.value === "" ? 0 : Number(e.target.value) }));

  const payload = () => ({
    name: v.name,
    capacity: v.capacity,
    luggageCapacity: v.luggageCapacity,
    basePrice: v.basePrice,
    pricePerKm: v.pricePerKm,
    minimumPrice: v.minimumPrice,
    image: v.image,
    active: v.active,
    sortOrder: v.sortOrder,
  });

  async function save() {
    setBusy(true);
    setMessage(null);
    try {
      if (isNew) {
        await api("/api/admin/vehicles", { method: "POST", body: JSON.stringify(payload()) });
        setV(NEW_VEHICLE);
      } else {
        await api(`/api/admin/vehicles/${v.id}`, { method: "PATCH", body: JSON.stringify(payload()) });
      }
      setMessage({ ok: true, text: "Kaydedildi" });
      onSaved();
    } catch (e) {
      setMessage({ ok: false, text: describeError(e) });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`"${vehicle.name}" aracı silinsin mi? Eski rezervasyonlar korunur.`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/vehicles/${v.id}`, { method: "DELETE" });
      onDeleted?.();
    } catch (e) {
      setMessage({ ok: false, text: describeError(e) });
      setBusy(false);
    }
  }

  const field = (label: string, id: string, input: ReactNode) => (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {input}
    </div>
  );
  const key = isNew ? "new" : v.id;

  return (
    <div className={cn("card p-5", !v.active && "opacity-70")}>
      <div className="flex items-center gap-4">
        <img src={v.image} alt="" className="h-12 w-20 shrink-0 object-contain" />
        <h3 className="flex-1 text-lg font-semibold">{isNew ? "Yeni araç ekle" : vehicle.name}</h3>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-white/70">
          <input
            type="checkbox"
            checked={v.active}
            onChange={(e) => setV((p) => ({ ...p, active: e.target.checked }))}
            className="h-4 w-4 accent-[#D4AF5A]"
          />
          Aktif
        </label>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {field("Araç adı", `${key}-name`, (
          <input id={`${key}-name`} value={v.name} onChange={(e) => setV((p) => ({ ...p, name: e.target.value }))} className="field" />
        ))}
        {field("Yolcu kapasitesi", `${key}-cap`, (
          <input id={`${key}-cap`} type="number" min={1} value={v.capacity} onChange={num("capacity")} className="field" />
        ))}
        {field("Bavul kapasitesi", `${key}-lug`, (
          <input id={`${key}-lug`} type="number" min={0} value={v.luggageCapacity} onChange={num("luggageCapacity")} className="field" />
        ))}
        {field("Sıra", `${key}-ord`, (
          <input id={`${key}-ord`} type="number" min={0} value={v.sortOrder} onChange={num("sortOrder")} className="field" />
        ))}
        {field("Başlangıç ücreti (TL)", `${key}-base`, (
          <input id={`${key}-base`} type="number" min={0} value={v.basePrice} onChange={num("basePrice")} className="field" />
        ))}
        {field("Km başına ücret (TL)", `${key}-km`, (
          <input id={`${key}-km`} type="number" min={0} step="0.5" value={v.pricePerKm} onChange={num("pricePerKm")} className="field" />
        ))}
        {field("Minimum ücret (TL)", `${key}-min`, (
          <input id={`${key}-min`} type="number" min={0} value={v.minimumPrice} onChange={num("minimumPrice")} className="field" />
        ))}
        {field("Görsel (/yol veya https://)", `${key}-img`, (
          <input id={`${key}-img`} value={v.image} onChange={(e) => setV((p) => ({ ...p, image: e.target.value }))} className="field" />
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void save()} disabled={busy || !dirty} className="btn-gold !py-2.5">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : isNew ? <Plus className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {isNew ? "Aracı ekle" : "Kaydet"}
        </button>
        {!isNew && (
          <button type="button" onClick={() => void remove()} disabled={busy} className="btn-ghost !py-2.5 text-red-300">
            <Trash2 className="h-4 w-4" />
            Sil
          </button>
        )}
        {message && (
          <span role="status" className={cn("text-sm", message.ok ? "text-emerald-300" : "text-red-300")}>
            {message.text}
          </span>
        )}
      </div>
    </div>
  );
}

function VehiclesTab() {
  const [vehicles, setVehicles] = useState<AdminVehicle[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<{ vehicles: AdminVehicle[] }>("/api/admin/vehicles");
      setVehicles(data.vehicles);
      setError(null);
    } catch (e) {
      setError(describeError(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      {error && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      <VehicleForm vehicle={NEW_VEHICLE} isNew onSaved={() => void load()} />
      {vehicles === null ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-gold" /></div>
      ) : (
        vehicles.map((v) => (
          // key includes the saved values so the form resets after a successful save
          <VehicleForm key={`${v.id}-${JSON.stringify(v)}`} vehicle={v} onSaved={() => void load()} onDeleted={() => void load()} />
        ))
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Shell

export default function AdminDashboard() {
  const [tab, setTab] = useState<"bookings" | "vehicles">("bookings");

  async function logout() {
    try {
      await api("/api/admin/logout", { method: "POST" });
    } finally {
      window.location.href = "/admin/login";
    }
  }

  const tabs = [
    { id: "bookings" as const, label: "Rezervasyonlar", icon: ClipboardList },
    { id: "vehicles" as const, label: "Araçlar & Fiyatlar", icon: Car },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-navy to-ink">
      <header className="border-b border-white/10 bg-ink/70 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between">
          <h1 className="text-lg font-semibold">Transfer Yönetim Paneli</h1>
          <button type="button" onClick={() => void logout()} className="btn-ghost !px-4 !py-2">
            <LogOut className="h-4 w-4" />
            Çıkış
          </button>
        </div>
      </header>

      <main className="container-x max-w-5xl py-8">
        <div className="mb-8 flex gap-2" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition",
                tab === t.id ? "border-gold bg-gold/15 text-gold" : "border-white/15 text-white/70 hover:bg-white/10",
              )}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {tab === "bookings" ? <BookingsTab /> : <VehiclesTab />}
      </main>
    </div>
  );
}
