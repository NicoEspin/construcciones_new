"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PrivateShell } from "@components/layout/PrivateShell";
import { confirmEmailChange } from "@lib/api";
import { useAuthStore } from "@store/authStore";
import { LoadingScreen } from "@components/LoadingScreen";

function ConfirmEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const token = searchParams.get("token");
    
    if (!token) {
      setError("Token de confirmación no proporcionado");
      setLoading(false);
      return;
    }

    handleConfirmEmail(token);
  }, [searchParams]);

  async function handleConfirmEmail(token: string) {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await confirmEmailChange(token);
      if (res.success) {
        setSuccess(true);
        // Actualizar authStore con el nuevo email
        const currentUser = useAuthStore.getState().user;
        if (currentUser) {
          login({
            user: {
              ...currentUser,
              email: res.data.email
            },
            token: useAuthStore.getState().token || ""
          });
        }
        // Redirigir al perfil después de 2 segundos
        setTimeout(() => {
          router.push("/profile");
        }, 2000);
      } else {
        setError(res.message || "Error al confirmar cambio de email");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al confirmar cambio de email");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <PrivateShell>
        <LoadingScreen fullScreen={false} message="Confirmando cambio de email..." />
      </PrivateShell>
    );
  }

  return (
    <PrivateShell>
      <div className="space-y-4 pb-6 pt-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 text-center">
          {success ? (
            <>
              <div className="mb-4">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">
                ¡Email confirmado exitosamente!
              </h1>
              <p className="text-slate-600 mb-4">
                Tu email ha sido actualizado correctamente. Serás redirigido a tu perfil en unos segundos...
              </p>
            </>
          ) : (
            <>
              <div className="mb-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              </div>
              <h1 className="text-xl font-bold text-slate-900 mb-2">
                Error al confirmar email
              </h1>
              <p className="text-slate-600 mb-4">
                {error || "No se pudo confirmar el cambio de email. El enlace puede haber expirado o ser inválido."}
              </p>
              <button
                onClick={() => router.push("/profile")}
                className="rounded-full bg-muros-orange text-white text-base font-semibold px-6 py-3 shadow-sm hover:bg-orange-500 transition"
              >
                Volver al Perfil
              </button>
            </>
          )}
        </div>
      </div>
    </PrivateShell>
  );
}

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={
      <PrivateShell>
        <LoadingScreen fullScreen={false} message="Cargando..." />
      </PrivateShell>
    }>
      <ConfirmEmailContent />
    </Suspense>
  );
}
