"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { loginApi } from "@lib/api";
import { useAuthStore, type AuthState } from "@store/authStore";
import { useThemeStore } from "@store/themeStore";
import { LoadingScreen } from "@components/LoadingScreen";

const AUTH_BACKGROUND = { dark: "url('/background_sistema.svg')", light: "url('/background_sistema_blanco.svg')" } as const;

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s: AuthState) => s.login);
  const theme = useThemeStore((s) => s.theme);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const startTime = Date.now();
    
    try {
      const res = await loginApi({ email, password });
      if (!res.success) {
        throw new Error(res.message ?? "Credenciales inválidas");
      }
      login({
        user: res.data.user,
        token: res.data.token
      });
      
      // Asegurar que el logo se vea al menos 2 segundos
      const minDisplayTime = 2000;
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minDisplayTime - elapsed);
      
      setTimeout(() => {
        router.replace("/dashboard");
      }, remaining);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Error al iniciar sesión";
      const isNetwork =
        err?.code === "ERR_NETWORK" ||
        (typeof err?.message === "string" &&
          err.message.toLowerCase().includes("network"));
      setError(
        isNetwork
          ? "No hay conexión con el servidor. Comprobá que el backend esté en marcha (puerto 3001) y reiniciá el frontend tras cambiar .env."
          : msg
      );
      setLoading(false);
    }
  }

  // Mostrar pantalla de carga completa durante el login
  if (loading) {
    return <LoadingScreen message="Iniciando sesión..." />;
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
            Iniciar sesión
          </h1>
          <p className="text-sm text-white/80 mt-1 drop-shadow-sm">
            Acceso privado para control de gastos.
          </p>
        </div>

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

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white drop-shadow-sm">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/30 bg-white/15 backdrop-blur-md text-white placeholder:text-white/50 px-3.5 py-2.5 pr-12 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange shadow-lg"
                placeholder="••••••••"
                required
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
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-sm font-semibold text-orange-400 hover:text-orange-300 underline drop-shadow-md"
                style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-200 bg-red-500/30 border border-red-400/40 rounded-xl px-4 py-3 backdrop-blur-sm shadow-lg">
              {error}
            </p>
          )}

          <div className="pt-4 space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-muros-orange text-white text-base font-semibold py-3.5 shadow-lg hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
              style={{ boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)' }}
            >
              {loading ? "Ingresando..." : "Ingresar"}
            </button>
          </div>
        </form>

        <button
          type="button"
          onClick={() => router.push("/register")}
          className="w-full text-center mt-3 rounded-full border border-white/30 text-sm font-medium text-white py-3 bg-white/15 backdrop-blur-md hover:bg-white/25 transition shadow-lg"
        >
          Crear cuenta
        </button>
      </div>
    </div>
  );
}


