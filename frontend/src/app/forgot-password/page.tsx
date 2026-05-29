"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { forgotPasswordApi } from "@lib/api";
import { useThemeStore } from "@store/themeStore";

const AUTH_BACKGROUND = { dark: "url('/background_sistema.svg')", light: "url('/background_sistema_blanco.svg')" } as const;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const theme = useThemeStore((s) => s.theme);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setResetUrl(null);
    setLoading(true);

    try {
      const res = await forgotPasswordApi(email);
      if (!res.success) {
        throw new Error(res.message ?? "Error al procesar la solicitud");
      }

      setSuccess(true);
      
      // En desarrollo, mostrar el link
      if (res.resetUrl) {
        setResetUrl(res.resetUrl);
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al procesar la solicitud"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div 
      className="min-h-screen flex flex-col justify-center items-center px-5 py-8"
      data-theme={theme}
      style={{
        backgroundImage: AUTH_BACKGROUND[theme],
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat"
      }}
    >
      <div className="muros-app w-full max-w-md space-y-6">
        {/* Logo centrado */}
        <div className="flex justify-center mb-4">
          <Image
            src="/logo04.png"
            alt="MUROS Construcción y Negocios"
            width={220}
            height={53}
            className="object-contain drop-shadow-lg"
            style={{ width: 'auto', height: 'auto' }}
            priority
          />
        </div>

        <div className="text-center">
          <h1 className="text-xl font-semibold text-white drop-shadow-md">
            Recuperar contraseña
          </h1>
          <p className="text-sm text-white/80 mt-1 drop-shadow-sm">
            Ingresa tu email y te enviaremos un enlace para recuperar tu contraseña.
          </p>
        </div>

        {success ? (
          <div className="space-y-4">
            <div className="bg-emerald-500/30 border border-emerald-400/40 rounded-xl px-4 py-3 backdrop-blur-md shadow-lg">
              <p className="text-sm text-emerald-200 drop-shadow-sm">
                ✓ Si el email existe, recibirás un enlace para recuperar tu contraseña.
              </p>
            </div>

            {resetUrl && (
              <div className="bg-white/15 border border-white/30 rounded-xl px-4 py-3 backdrop-blur-md shadow-lg">
                <p className="text-sm text-white/90 mb-2 drop-shadow-sm">
                  <strong>En desarrollo:</strong> Copia este enlace para resetear tu contraseña:
                </p>
                <a
                  href={resetUrl}
                  className="text-sm font-semibold text-orange-400 underline break-all hover:text-orange-300 drop-shadow-md"
                  style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {resetUrl}
                </a>
              </div>
            )}

            <button
              onClick={() => router.push("/login")}
              className="w-full rounded-full bg-muros-orange text-white text-base font-semibold py-3.5 shadow-lg hover:bg-orange-500 transition"
              style={{ boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)' }}
            >
              Volver a login
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-white drop-shadow-sm">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/30 bg-white/15 backdrop-blur-md text-white placeholder:text-white/50 px-3.5 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange shadow-lg"
                  placeholder="usuario@ejemplo.com"
                  required
                />
              </div>

              {error && (
                <p className="text-sm text-red-200 bg-red-500/30 border border-red-400/40 rounded-xl px-4 py-3 backdrop-blur-sm shadow-lg">
                  {error}
                </p>
              )}

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-muros-orange text-white text-base font-semibold py-3.5 shadow-lg hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
                  style={{ boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)' }}
                >
                  {loading ? "Enviando..." : "Enviar enlace de recuperación"}
                </button>
              </div>
            </form>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="w-full text-center mt-3 rounded-full border border-white/30 text-sm font-medium text-white py-3 bg-white/15 backdrop-blur-md hover:bg-white/25 transition shadow-lg"
            >
              Volver a login
            </button>
          </>
        )}
      </div>
    </div>
  );
}

