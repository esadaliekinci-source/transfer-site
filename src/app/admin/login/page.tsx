"use client";

import { Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError, api } from "@/lib/client-api";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "E-posta veya şifre hatalı.",
  rate_limited: "Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyin.",
  admin_not_configured: "ADMIN_EMAIL ve ADMIN_PASSWORD_HASH değerleri .env dosyasında tanımlı değil.",
  auth_secret_invalid: "AUTH_SECRET değeri .env dosyasında tanımlı değil veya 32 karakterden kısa.",
  invalid_request: "Lütfen e-posta ve şifrenizi girin.",
  generic: "Bir hata oluştu. Lütfen tekrar deneyin.",
};

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email, password }) });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      const code = err instanceof ApiError ? err.code : "generic";
      setError(MESSAGES[code] ?? MESSAGES.generic);
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-navy to-ink px-4">
      <form onSubmit={submit} className="card w-full max-w-sm p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/15 text-gold">
          <Lock className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold">Admin Girişi</h1>
        <p className="mt-1 text-sm text-white/50">Transfer yönetim paneli</p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="label">
              E-posta
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="password" className="label">
              Şifre
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn-gold mt-6 w-full">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Giriş Yap
        </button>
      </form>
    </main>
  );
}
