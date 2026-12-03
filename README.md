# İzmir Fly VIP Transfer

Next.js 15 + React 19 + TypeScript + Tailwind + Framer Motion + Prisma + PostgreSQL ile hazırlanmış, VIP transfer rezervasyon sitesi.
Dil: Türkçe (kök dizin), ayrıca `/en`, `/de`, `/ru`.

> Marka adı `src/lib/config.ts` ve `src/components/Logo.tsx` içinden değiştirin.

## Hızlı kurulum

```bash
cp .env.example .env          # değerleri düzenleyin (WhatsApp numarası, AUTH_SECRET)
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

## Fiyatlandırma (sabit güzergah fiyatları)

Fiyatlar kilometreye göre **hesaplanmaz** (Google API'si kullanılmaz, anahtar gerekmez). Her fiyat, müşterinin verdiği listedeki gibi
**İzmir Adnan Menderes Havalimanı ↔ bölge** için sabit bir tutardır ve veritabanında saklanır.

- İlk kurulumda 48 bölge ve **Mercedes Vito** fiyatları otomatik yüklenir (`src/lib/routes-data.ts`).
- Renault Megane ve Mercedes Sprinter için henüz fiyat yoktur: müşteri bu araçlarda “Fiyat Sor” (WhatsApp) görür.
  Fiyatı girdiğiniz anda o araç o güzergahta online seçilebilir hale gelir.
- Fiyat iki yön için de aynıdır (havalimanı → bölge ve bölge → havalimanı).
- **/admin → Güzergahlar & Fiyatlar** sekmesinden bölge ekleyip silebilir, adını değiştirebilir, her araç için fiyat girebilirsiniz (boş = online fiyat yok).
- Güvenlik: rezervasyonda fiyat sunucuda veritabanından okunur; tarayıcıdan gelen fiyat dikkate alınmaz.
- Listede olmayan bölgeler için sihirbazda “WhatsApp'tan fiyat sorun” bağlantısı vardır.

Mevcut kurulumunuzu güncellerken `npm run dev` (veya `npx prisma migrate deploy`) yeni tabloları oluşturur ve eski km tabanlı sütunları kaldırır.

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
  components/      sihirbaz, rota çizimi, formlar, admin paneli ...
  lib/             pricing, maps, auth, validation, i18n (tr/en/de/ru) ...
```

## Rezervasyon akışı

1. Güzergah (havalimanı ↔ bölge) → 2. Tarih, saat ve yolcu sayısı → 3. Araç seçimi → 4. Sabit fiyat özeti → 5. Bilgiler ve onay.
Kayıt veritabanına yazılır, ardından müşteri sabit formatlı Türkçe mesajla `NEXT_PUBLIC_WHATSAPP_NUMBER` numarasına yönlendirilir.
Megane 5 yolcunun üzerinde devre dışı kalır; 13 yolcunun üzerinde uyarı gösterilir.

## Yayına alma, adım adım (Vercel + Supabase)

Müşteri ve ziyaretçiler Docker kullanmaz; Docker yalnızca kendi bilgisayarınızda test içindir.

1. **Veritabanı:** supabase.com → New project. Şifreyi not edin. Connect → iki bağlantı adresini kopyalayın:
   *Transaction pooler* (port 6543, sonuna `?pgbouncer=true`) → `DATABASE_URL`, *Direct connection* (port 5432) → `DIRECT_URL`.
2. **Tabloları ve fiyatları yükleyin** (kendi bilgisayarınızda, `.env` içinde Supabase adresleri varken):
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```
3. **Kodu GitHub'a yükleyin** (github.com → yeni özel depo → proje dosyalarını yükleyin; `.env` ve `node_modules` yüklenmez).
4. **Vercel:** vercel.com → Add New → Project → GitHub deponuzu seçin → Environment Variables bölümüne `.env` içindeki tüm değişkenleri girin
   (`DATABASE_URL`, `DIRECT_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` = canlı adres, WhatsApp/iletişim değerleri) → Deploy.
5. **Alan adı:** Vercel → Project → Settings → Domains → alan adınızı ekleyin, Vercel'in gösterdiği DNS kayıtlarını alan adı sağlayıcınızda girin.
   Sonra `NEXT_PUBLIC_SITE_URL` değerini gerçek adresle güncelleyip yeniden deploy edin.
6. `/admin` adresinden giriş yapın, şifrenizi değiştirdiğinizden emin olun, Megane ve Sprinter fiyatlarını girin.

## Yayından önce kontrol listesi

- Araç görsellerini lisanslı gerçek fotoğraflarla değiştirin (`public/vehicles`, admin panelinden görsel yolu).
- Ana sayfa, SSS ve çeviri metinlerini (`src/lib/i18n/dictionaries`) müşteriyle birlikte gözden geçirin; EN/DE/RU çevirileri ana dil konuşuru tarafından kontrol edilmelidir.
- İletişim bilgileri, WhatsApp numarası, şirket unvanı, KVKK/gizlilik ve mesafeli satış metinleri.
- Varsayılan admin şifresi ve `AUTH_SECRET` değiştirilmiş olmalı.
- Megane ve Sprinter için güzergah fiyatlarını /admin'den girin.

## Komutlar

`npm run dev` · `npm run build` · `npm start` · `npm test` · `npx prisma studio`
