import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";
import SiteBackground from "@/components/SiteBackground";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { I18nProvider } from "@/components/I18nProvider";
import WhatsAppFab from "@/components/WhatsAppFab";
import { siteConfig } from "@/lib/config";
import { getDictionary } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/config";
import { resolveLocale, type LocaleParams } from "@/lib/seo";
import "../globals.css";

const sans = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-sans", display: "swap" });
const display = Playfair_Display({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-display",
  display: "swap",
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#060A14",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(_props: LocaleParams): Promise<Metadata> {
  return {
    metadataBase: new URL(siteConfig.siteUrl),
    applicationName: siteConfig.brand,
    title: { default: siteConfig.brand, template: `%s | ${siteConfig.brand}` },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: LocaleParams["params"];
}) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return (
    <html lang={locale} className={`${sans.variable} ${display.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
        >
          {dict.common.skip}
        </a>
        <SiteBackground />
        <div className="relative z-10">
          <I18nProvider locale={locale} dict={dict}>
            <Header />
            <main id="main">{children}</main>
            <Footer locale={locale} dict={dict} />
            <WhatsAppFab label={dict.contact.whatsapp} />
          </I18nProvider>
        </div>
      </body>
    </html>
  );
}
