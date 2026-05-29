"use client";

import { FormEvent, useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { resetPasswordApi } from "@lib/api";
import { useThemeStore } from "@store/themeStore";

const AUTH_BACKGROUND = { dark: "url('/background_sistema.svg')", light: "url('/background_sistema_blanco.svg')" } as const;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = useThemeStore((s) => s.theme);
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    if (tokenParam) {
      setToken(tokenParam);
    } else {
      setError("Token no válido. Solicita un nuevo enlace de recuperación.");
    }
  }, [searchParams]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    if (!token) {
      setError("Token no válido");
      return;
    }

    setLoading(true);

    try {
      const res = await resetPasswordApi(token, password);
      if (!res.success) {
        throw new Error(res.message ?? "Error al actualizar la contraseña");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al actualizar la contraseña"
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
            Nueva contraseña
          </h1>
          <p className="text-sm text-white/80 mt-1 drop-shadow-sm">
            Ingresa tu nueva contraseña.
          </p>
        </div>

        {success ? (
          <div className="space-y-4">
            <div className="bg-emerald-500/30 border border-emerald-400/40 rounded-xl px-4 py-3 backdrop-blur-md shadow-lg">
              <p className="text-sm text-emerald-200 drop-shadow-sm">
                ✓ Contraseña actualizada exitosamente. Redirigiendo al login...
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white drop-shadow-sm">
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/30 bg-white/15 backdrop-blur-md text-white placeholder:text-white/50 px-3.5 py-2.5 pr-12 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange shadow-lg"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white/80 hover:text-white focus:outline-none touch-manipulation"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="text-xs text-white/70 drop-shadow-sm">
                Mínimo 6 caracteres
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white drop-shadow-sm">
                Confirmar contraseña
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/30 bg-white/15 backdrop-blur-md text-white placeholder:text-white/50 px-3.5 py-2.5 pr-12 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange shadow-lg"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-white/80 hover:text-white focus:outline-none touch-manipulation"
                  aria-label={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showConfirmPassword ? (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-200 bg-red-500/30 border border-red-400/40 rounded-xl px-4 py-3 backdrop-blur-sm shadow-lg">
                {error}
              </p>
            )}

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading || !token}
                className="w-full rounded-full bg-muros-orange text-white text-base font-semibold py-3.5 shadow-lg hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
                style={{ boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)' }}
              >
                {loading ? "Actualizando..." : "Actualizar contraseña"}
              </button>
            </div>
          </form>
        )}

        {!success && (
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full text-center mt-3 rounded-full border border-white/30 text-sm font-medium text-white py-3 bg-white/15 backdrop-blur-md hover:bg-white/25 transition shadow-lg"
          >
            Volver a login
          </button>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  const theme = useThemeStore((s) => s.theme);
  return (
    <Suspense fallback={
      <div 
        className="min-h-screen flex justify-center items-center px-3"
        data-theme={theme}
        style={{
          backgroundImage: AUTH_BACKGROUND[theme],
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat"
        }}
      >
        <div className="muros-app w-full max-w-md space-y-4">
          <div className="flex justify-center mb-4">
            <Image
              src="/logo04.png"
              alt="MUROS Construcción y Negocios"
              width={220}
              height={53}
              className="object-contain drop-shadow-lg"
              priority
            />
          </div>
          <div className="text-center">
            <p className="text-sm text-white/80 drop-shadow-sm">Cargando...</p>
          </div>
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
