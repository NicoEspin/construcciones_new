"use client";

import { FormEvent, useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { registerApi, validateInvitationToken, checkUsersApi, type InvitationValidation } from "@lib/api";
import { useThemeStore } from "@store/themeStore";

const AUTH_BACKGROUND = { dark: "url('/background_sistema.svg')", light: "url('/background_sistema_blanco.svg')" } as const;

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = useThemeStore((s) => s.theme);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [invitationToken, setInvitationToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [invitationInfo, setInvitationInfo] = useState<InvitationValidation | null>(null);

  // Leer token de query params y verificar si hay usuarios
  useEffect(() => {
    const token = searchParams.get("token");
    
    async function checkIfUsersExist() {
      try {
        const res = await checkUsersApi();
        const hasUsers = res.success && res.data?.hasUsers;
        const requireInvitationCode = res.data?.requireInvitationCode !== false;
        if (hasUsers && requireInvitationCode && !token) {
          // Ya hay usuarios, se exige invitación y no hay token → redirigir a login
          setError("Ya existen usuarios en el sistema. Debes tener una invitación válida para registrarte.");
          setTimeout(() => {
            router.replace("/login");
          }, 2000);
          setValidating(false);
          return;
        }
      } catch (err) {
        console.error("Error al verificar usuarios:", err);
      }
      
      // Si hay token, validarlo
      if (token) {
        setInvitationToken(token);
        validateToken(token);
      } else {
        // Si no hay token y no hay usuarios, permitir registro (será el primer usuario)
        setValidating(false);
      }
    }
    
    checkIfUsersExist();
  }, [searchParams, router]);

  async function validateToken(token: string) {
    try {
      const res = await validateInvitationToken(token);
      if (res.success && res.data) {
        setInvitationInfo(res.data);
        setEmail(res.data.email); // Pre-llenar email de la invitación
        if (res.data.nombre) {
          setNombre(res.data.nombre); // Pre-llenar nombre si está en la invitación
        }
      } else {
        setError("Token de invitación inválido o expirado. Solicita una nueva invitación.");
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "Token de invitación inválido o expirado";
      setError(errorMessage);
    } finally {
      setValidating(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      // Enviar invitationToken solo si existe (el backend decide si es requerido)
      const res = await registerApi({ 
        email, 
        password, 
        nombre: nombre || undefined,
        apellido: apellido || undefined,
        invitationToken: invitationToken || undefined
      });
      
      if (!res.success) {
        throw new Error(res.message ?? "Error al registrar usuario");
      }
      
      setSuccess("Usuario creado exitosamente. Redirigiendo...");
      setTimeout(() => {
        router.replace("/login");
      }, 1500);
    } catch (err: any) {
      const backendMessage = err?.response?.data?.message || "";
      const errorMessage = err?.response?.data?.message || err?.message || "Error al registrar usuario";
      
      let specificError = errorMessage;
      
      // Error de email inválido
      if (backendMessage.includes("Email inválido") || (backendMessage.includes("email") && backendMessage.includes("inválido"))) {
        specificError = "El email ingresado no es válido. Verifica el formato (ej: usuario@ejemplo.com)";
      }
      // Error de contraseña corta
      else if (backendMessage.includes("6 caracteres") || (backendMessage.includes("contraseña") && backendMessage.includes("6"))) {
        specificError = "La contraseña debe tener al menos 6 caracteres";
      }
      // Error de email ya registrado
      else if (backendMessage.includes("ya está registrado") || backendMessage.includes("ya existe")) {
        specificError = "Este email ya está registrado. Intenta iniciar sesión";
      }
      // Error de token inválido
      else if (backendMessage.includes("invitación") || backendMessage.includes("token") || backendMessage.includes("inválido") || backendMessage.includes("expirado")) {
        specificError = "Token de invitación inválido o expirado. Solicita una nueva invitación.";
      }
      // Error de email no coincide
      else if (backendMessage.includes("no coincide")) {
        specificError = "El email no coincide con el de la invitación. Usa el email de la invitación.";
      }
      
      setError(specificError);
    } finally {
      setLoading(false);
    }
  }

  if (validating) {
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
        <div className="muros-app w-full max-w-md space-y-4">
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
            <p className="text-sm text-white/80 drop-shadow-sm">Validando invitación...</p>
          </div>
        </div>
      </div>
    );
  }

  // Solo mostrar error de token inválido si hay token pero es inválido
  if (error && !invitationInfo && invitationToken) {
    return (
      <div 
        className="min-h-screen flex flex-col justify-center items-center px-6 py-8"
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
              style={{ width: 'auto', height: 'auto' }}
              priority
            />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold text-white drop-shadow-md">Invitación Inválida</h1>
            <p className="text-sm text-white/80 mt-1 drop-shadow-sm">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full rounded-full bg-muros-orange text-white text-base font-semibold py-3.5 shadow-lg hover:bg-orange-500 transition"
            style={{ boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)' }}
          >
            Ir a Login
          </button>
        </div>
      </div>
    );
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
            priority
          />
        </div>

        <div className="text-center">
          <h1 className="text-xl font-semibold text-white drop-shadow-md">
            Registrar nuevo usuario
          </h1>
          <p className="text-sm text-white/80 mt-1 drop-shadow-sm">
            {invitationInfo?.invitadoPor 
              ? `Invitado por ${invitationInfo.invitadoPor.nombre || invitationInfo.invitadoPor.email}`
              : invitationToken
              ? "Completa tus datos para crear tu cuenta"
              : "Crea el primer usuario administrador del sistema"}
          </p>
        </div>

        {invitationInfo && (
          <div className="bg-muros-orange/25 border border-muros-orange/40 rounded-xl p-4 backdrop-blur-md shadow-lg">
            <p className="text-sm text-white drop-shadow-sm">
              <strong>Email de invitación:</strong> {invitationInfo.email}
            </p>
            {invitationInfo.nombre && (
              <p className="text-sm text-white mt-1 drop-shadow-sm">
                <strong>Nombre sugerido:</strong> {invitationInfo.nombre}
              </p>
            )}
            {invitationInfo.invitadoPor && (
              <p className="text-sm text-white mt-1 drop-shadow-sm">
                <strong>Invitado por:</strong> {invitationInfo.invitadoPor.nombre || invitationInfo.invitadoPor.email}
              </p>
            )}
          </div>
        )}


        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white drop-shadow-sm">Nombre</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-xl border border-white/30 bg-white/15 backdrop-blur-md text-white placeholder:text-white/50 px-3.5 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange shadow-lg"
                placeholder="Tu nombre"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-white drop-shadow-sm">Apellido</label>
              <input
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="w-full rounded-xl border border-white/30 bg-white/15 backdrop-blur-md text-white placeholder:text-white/50 px-3.5 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange shadow-lg"
                placeholder="Tu apellido"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-white drop-shadow-sm">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/30 bg-white/15 backdrop-blur-md text-white placeholder:text-white/50 px-3.5 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-muros-orange/70 focus:border-muros-orange disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              placeholder="usuario@ejemplo.com"
              required
              disabled={!!invitationInfo} // Deshabilitar si viene de invitación
            />
            {invitationInfo && (
              <p className="text-xs text-white/70 drop-shadow-sm">
                El email está predefinido por tu invitación
              </p>
            )}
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
            <p className="text-xs text-white/70 mt-1 drop-shadow-sm">
              Mínimo 6 caracteres
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-200 bg-red-500/30 border border-red-400/40 rounded-xl px-4 py-3 backdrop-blur-sm shadow-lg">
              {error}
            </p>
          )}

          {success && (
            <p className="text-sm text-emerald-200 bg-emerald-500/30 border border-emerald-400/40 rounded-xl px-4 py-3 backdrop-blur-sm shadow-lg">
              {success}
            </p>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading || validating}
              className="w-full rounded-full bg-muros-orange text-white text-base font-semibold py-3.5 shadow-lg hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
              style={{ boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)' }}
            >
              {loading ? "Registrando..." : "Registrar"}
            </button>
          </div>
        </form>

        <button
          type="button"
          onClick={() => router.push("/login")}
          className="w-full mt-3 rounded-full border border-white/30 text-sm font-medium text-white py-3 bg-white/15 backdrop-blur-md hover:bg-white/25 transition shadow-lg"
        >
          Volver a login
        </button>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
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
        <div className="muros-app w-full max-w-md space-y-4">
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
            <p className="text-sm text-white/80 drop-shadow-sm">Cargando...</p>
          </div>
        </div>
      </div>
    }>
      <RegisterForm />
    </Suspense>
  );
}
