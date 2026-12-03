"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { siteConfig } from "@/lib/config";
import { useI18n } from "./I18nProvider";

/** Opens WhatsApp with the message prefilled. No data is stored on our server. */
export default function ContactForm() {
  const { dict } = useI18n();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const text = `${message.trim()}\n\n${name.trim()}`;
    window.open(
      `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-8">
      <h2 className="font-display text-2xl font-semibold">{dict.contact.formTitle}</h2>
      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="contact-name" className="label">
            {dict.contact.formName}
          </label>
          <input
            id="contact-name"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field"
            autoComplete="name"
          />
        </div>
        <div>
          <label htmlFor="contact-message" className="label">
            {dict.contact.formMessage}
          </label>
          <textarea
            id="contact-message"
            required
            minLength={5}
            maxLength={800}
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="field resize-none"
          />
        </div>
      </div>
      <button type="submit" className="btn-gold mt-6 w-full sm:w-auto">
        <Send className="h-4 w-4" />
        {dict.contact.formSend}
      </button>
      <p className="mt-3 text-xs text-white/45">{dict.contact.formHint}</p>
    </form>
  );
}
