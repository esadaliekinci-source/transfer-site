"use client";

import { Car, ClipboardList, Loader2, LogOut, MapPinned, Plus, Save, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { ApiError, api } from "@/lib/client-api";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/datetime";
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
                      {b.vehicleName} · {b.passengerCount} yolcu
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
  image: "/vehicles/megane.jpg",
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
        <img src={v.image} alt="" className="h-12 w-20 shrink-0 rounded-lg object-cover" />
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

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

// ------------------------------------------------------------------ Routes & prices

type AdminDestination = {
  id: string;
  name: string;
  active: boolean;
  sortOrder: number;
  prices: Record<string, number>;
};

type PriceInputs = Record<string, string>;

const toInputs = (prices: Record<string, number>): PriceInputs =>
  Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, String(v)]));

function DestinationRow({
  destination,
  vehicles,
  isNew,
  onSaved,
}: {
  destination: AdminDestination;
  vehicles: AdminVehicle[];
  isNew?: boolean;
  onSaved: () => void;
}) {
  const [name, setName] = useState(destination.name);
  const [active, setActive] = useState(destination.active);
  const [inputs, setInputs] = useState<PriceInputs>(toInputs(destination.prices));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const saved = toInputs(destination.prices);
  const dirty =
    isNew ||
    name !== destination.name ||
    active !== destination.active ||
    vehicles.some((v) => (inputs[v.id] ?? "") !== (saved[v.id] ?? ""));

  function payload() {
    const prices: Record<string, number | null> = {};
    for (const v of vehicles) {
      const raw = (inputs[v.id] ?? "").trim();
      prices[v.id] = raw === "" ? null : Number(raw);
    }
    return { name, active, sortOrder: destination.sortOrder, prices };
  }

  function invalid(): string | null {
    if (name.trim().length < 2) return "Bölge adı en az 2 karakter olmalı.";
    for (const v of vehicles) {
      const raw = (inputs[v.id] ?? "").trim();
      if (raw !== "" && (!/^\d+$/.test(raw) || Number(raw) < 1)) return `${v.name}: fiyat tam sayı (TL) olmalı.`;
    }
    return null;
  }

  async function save() {
    const problem = invalid();
    if (problem) return setMessage({ ok: false, text: problem });
    setBusy(true);
    setMessage(null);
    try {
      if (isNew) {
        await api("/api/admin/destinations", { method: "POST", body: JSON.stringify(payload()) });
        setName("");
        setInputs({});
      } else {
        await api(`/api/admin/destinations/${destination.id}`, { method: "PATCH", body: JSON.stringify(payload()) });
      }
      setMessage({ ok: true, text: "Kaydedildi" });
      onSaved();
    } catch (e) {
      setMessage({
        ok: false,
        text: e instanceof ApiError && e.code === "duplicate_name" ? "Bu isimde bir bölge zaten var." : describeError(e),
      });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`"${destination.name}" bölgesi ve fiyatları silinsin mi? Eski rezervasyonlar korunur.`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/destinations/${destination.id}`, { method: "DELETE" });
      onSaved();
    } catch (e) {
      setMessage({ ok: false, text: describeError(e) });
      setBusy(false);
    }
  }

  return (
    <tr className={cn("border-t border-white/10 align-top", !active && !isNew && "opacity-60", isNew && "bg-gold/[0.04]")}>
      <td className="p-2">
        <input
          aria-label="Bölge adı"
          value={name}
          placeholder={isNew ? "Yeni bölge adı" : ""}
          onChange={(e) => setName(e.target.value)}
          className="field !py-2.5"
        />
      </td>
      {vehicles.map((v) => (
        <td key={v.id} className="p-2">
          <input
            aria-label={`${v.name} fiyatı (TL)`}
            inputMode="numeric"
            value={inputs[v.id] ?? ""}
            placeholder="—"
            onChange={(e) => setInputs((p) => ({ ...p, [v.id]: e.target.value }))}
            className="field !w-28 !py-2.5 text-right"
          />
        </td>
      ))}
      <td className="p-2 text-center">
        <input
          type="checkbox"
          aria-label="Aktif"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="mt-3 h-4 w-4 accent-[#D4AF5A]"
        />
      </td>
      <td className="whitespace-nowrap p-2">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => void save()} disabled={busy || !dirty} className="btn-gold !px-4 !py-2.5">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : isNew ? <Plus className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {isNew ? "Ekle" : "Kaydet"}
          </button>
          {!isNew && (
            <button type="button" aria-label="Sil" onClick={() => void remove()} disabled={busy} className="btn-ghost !px-3 !py-2.5 text-red-300">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
        {message && (
          <p role="status" className={cn("mt-1.5 max-w-[14rem] text-xs", message.ok ? "text-emerald-300" : "text-red-300")}>
            {message.text}
          </p>
        )}
      </td>
    </tr>
  );
}

function RoutesTab() {
  const [destinations, setDestinations] = useState<AdminDestination[] | null>(null);
  const [vehicles, setVehicles] = useState<AdminVehicle[] | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [d, v] = await Promise.all([
        api<{ destinations: AdminDestination[] }>("/api/admin/destinations"),
        api<{ vehicles: AdminVehicle[] }>("/api/admin/vehicles"),
      ]);
      setDestinations(d.destinations);
      setVehicles(v.vehicles);
      setError(null);
    } catch (e) {
      setError(describeError(e));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const q = search.trim().toLocaleLowerCase("tr");
  const rows = (destinations ?? []).filter((d) => !q || d.name.toLocaleLowerCase("tr").includes(q));
  const empty: AdminDestination = { id: "new", name: "", active: true, sortOrder: (destinations?.length ?? 0) + 1, prices: {} };

  return (
    <div>
      <p className="text-sm leading-relaxed text-white/60">
        Fiyatlar İzmir Havalimanı ile bölge arasındaki <strong className="text-white/80">sabit transfer ücretidir</strong> ve iki yön için de geçerlidir.
        Bir aracın fiyatı boş bırakılırsa müşteri o güzergahta o aracı online seçemez, “fiyat için iletişime geçin” görür.
      </p>

      <label htmlFor="route-search" className="sr-only">Bölge ara</label>
      <input
        id="route-search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Bölge ara…"
        className="field mt-5 max-w-sm"
      />

      {error && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p>}

      {destinations === null || vehicles === null ? (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-gold" /></div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wider text-white/50">
                <th className="p-3 font-semibold">Bölge</th>
                {vehicles.map((v) => (
                  <th key={v.id} className="p-3 font-semibold">{v.name} (TL)</th>
                ))}
                <th className="p-3 text-center font-semibold">Aktif</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              <DestinationRow
                key={`new-${destinations.length}`}
                destination={empty}
                vehicles={vehicles}
                isNew
                onSaved={() => void load()}
              />
              {rows.map((d) => (
                // key includes the saved values so the row resets after a successful save
                <DestinationRow key={`${d.id}-${JSON.stringify(d)}`} destination={d} vehicles={vehicles} onSaved={() => void load()} />
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-6 text-center text-white/50">Sonuç yok.</p>}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Shell

export default function AdminDashboard() {
  const [tab, setTab] = useState<"bookings" | "routes" | "vehicles">("bookings");

  async function logout() {
    try {
      await api("/api/admin/logout", { method: "POST" });
    } finally {
      window.location.href = "/admin/login";
    }
  }

  const tabs = [
    { id: "bookings" as const, label: "Rezervasyonlar", icon: ClipboardList },
    { id: "routes" as const, label: "Güzergahlar & Fiyatlar", icon: MapPinned },
    { id: "vehicles" as const, label: "Araçlar", icon: Car },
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

      <main className="container-x max-w-6xl py-8">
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

        {tab === "bookings" ? <BookingsTab /> : tab === "routes" ? <RoutesTab /> : <VehiclesTab />}
      </main>
    </div>
  );
}
