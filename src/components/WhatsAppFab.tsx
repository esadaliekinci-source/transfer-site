import { Instagram, MessageCircle } from "lucide-react";
import { siteConfig } from "@/lib/config";

/** Floating contact bubbles (bottom right): Instagram page and WhatsApp chat. */
export default function WhatsAppFab({ label }: { label: string }) {
  const base =
    "flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg shadow-black/40 ring-1 ring-white/20 transition duration-300 hover:scale-110";
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-3">
      <a
        href={siteConfig.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className={`${base} bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)]`}
      >
        <Instagram className="h-7 w-7" />
      </a>
      <a
        href={`https://wa.me/${siteConfig.whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className={`${base} bg-[#25D366]`}
      >
        <MessageCircle className="h-7 w-7" />
      </a>
    </div>
  );
}
