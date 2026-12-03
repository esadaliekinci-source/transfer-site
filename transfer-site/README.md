# Meltem VIP Transfer

Next.js 15 + React 19 + TypeScript + Tailwind + Framer Motion + Google Maps + Prisma + PostgreSQL ile hazırlanmış, VIP transfer rezervasyon sitesi.
Dil: Türkçe (kök dizin), ayrıca `/en`, `/de`, `/ru`.

> Marka adı "Meltem VIP Transfer" geçici bir isimdir. `src/lib/config.ts` ve `src/components/Logo.tsx` içinden değiştirin.

## Hızlı kurulum

```bash
cp .env.example .env          # değerleri düzenleyin (Google anahtarları, WhatsApp numarası, AUTH_SECRET)
docker compose up -d          # yerel PostgreSQL (Supabase kullanacaksanız gerekmez)
npm install
npm run dev                   # önce migrasyonları uygular ve 3 aracı seed eder, sonra başlar
```

Site: http://localhost:3000 · Admin: http://localhost:3000/admin
`.env.example` içindeki geliştirme şifresi `admin12345` (e-posta: `ADMIN_EMAIL`). **Canlıya almadan önce mutlaka değiştirin.**

## Admin şifresi ve gizli anahtar

```bash
npm run hash-password -- "yeni-sifreniz"      # çıktıyı ADMIN_PASSWORD_HASH olarak yazın
openssl rand -base64 48                       # çıktıyı AUTH_SECRET olarak yazın
```

## Google Cloud kurulumu

Projede etkinleştirin: **Places API (New)**, **Routes API**, **Maps JavaScript API**.

| Anahtar | Kullanım | Kısıtlama |
|---|---|---|
| `GOOGLE_MAPS_SERVER_API_KEY` | Adres arama + gerçek yol mesafesi (sunucuda) | Yalnızca Places API (New) + Routes API; mümkünse IP kısıtı |
| `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY` | Haritanın tarayıcıda çizilmesi | Yalnızca Maps JavaScript API; HTTP referrer kısıtı (alan adınız) |
| `NEXT_PUBLIC_GOOGLE_MAP_ID` | Gelişmiş işaretçiler için Map ID | Cloud Console → Map Management |

Tarayıcı anahtarı olmadan fiyat/rezervasyon çalışır, yalnızca etkileşimli harita yerine çizim gösterilir.

## Fiyatlandırma

`fiyat = taban + km × km başı`, ardından `PRICE_ROUNDING` (varsayılan 10 TL) katına yukarı yuvarlanır ve minimum fiyat uygulanır.
Başlangıç değerleri (seed): Megane 500/30, Vito 700/40, Sprinter 1000/50, minimum 1500 TL. Hepsi `/admin` içinden düzenlenir.
Mesafe sunucuda Routes API ile hesaplanır ve imzalı (30 dk) bir token ile rezervasyona taşınır; fiyat rezervasyon anında veritabanındaki değerlerle yeniden hesaplanır. İstemciden gelen fiyat dikkate alınmaz.

## Klasör yapısı

```
prisma/            schema, migrations, seed (3 araç)
public/vehicles/   araç SVG çizimleri (kendi çizimimiz)
scripts/           hash-password
tests/             fiyat hesabı testleri (npm test)
src/
  middleware.ts    dil yönlendirme + /admin koruması
  app/
    [locale]/      /, /transfer, /vehicles, /about, /faq, /contact, /booking
    admin/         /admin ve /admin/login
    api/           places/autocomplete, quote, bookings, admin/*
    robots.ts, sitemap.ts
  components/      sihirbaz, harita, formlar, admin paneli ...
  lib/             pricing, maps, auth, validation, i18n (tr/en/de/ru) ...
```

## Rezervasyon akışı

1. Nereden → 2. Nereye → 3. Tarih/saat → 4. Yolcu sayısı → 5. Araç seçimi (mesafe + fiyat + harita) → 6. Bilgiler ve onay.
Kayıt veritabanına yazılır, ardından müşteri sabit formatlı Türkçe mesajla `NEXT_PUBLIC_WHATSAPP_NUMBER` numarasına yönlendirilir.
Megane 5 yolcunun üzerinde devre dışı kalır; 13 yolcunun üzerinde uyarı gösterilir.

## Vercel'e yayınlama

1. Supabase (veya başka bir PostgreSQL) açın; `DATABASE_URL` (pooler) ve `DIRECT_URL` (doğrudan bağlantı) değerlerini alın.
2. Depoyu Vercel'e bağlayın ve `.env.example` içindeki tüm değişkenleri Environment Variables'a girin (`NEXT_PUBLIC_SITE_URL` canlı adresiniz olsun).
3. Veritabanına bir kez migrasyon + seed uygulayın:
   ```bash
   npx prisma migrate deploy && npx prisma db seed
   ```
4. Deploy edin.

## Yayından önce kontrol listesi

- Araç görsellerini lisanslı gerçek fotoğraflarla değiştirin (`public/vehicles`, admin panelinden görsel yolu).
- Ana sayfa, SSS ve çeviri metinlerini (`src/lib/i18n/dictionaries`) müşteriyle birlikte gözden geçirin; EN/DE/RU çevirileri ana dil konuşuru tarafından kontrol edilmelidir.
- İletişim bilgileri, WhatsApp numarası, şirket unvanı, KVKK/gizlilik ve mesafeli satış metinleri.
- Varsayılan admin şifresi ve `AUTH_SECRET` değiştirilmiş olmalı.
- Google anahtarlarına kısıtlama ve bütçe uyarısı koyun.

## Komutlar

`npm run dev` · `npm run build` · `npm start` · `npm test` · `npx prisma studio`
