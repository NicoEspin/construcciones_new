"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@store/authStore";
import { LoadingScreen } from "@components/LoadingScreen";

export default function Home() {
  const router = useRouter();
  const { token, isHydrated, hydrate } = useAuthStore();
  const [startTime] = useState(Date.now());
  const [canRedirect, setCanRedirect] = useState(false);

  useEffect(() => {
    // Ejecutar hydrate() para verificar si hay sesión válida
    const hydratePromise = hydrate().then(() => {
      // hydrate() completa, verificar estado
      const state = useAuthStore.getState();
      if (state.token) {
        // Hay token válido → redirigir a dashboard
        // console.log("[Home] Sesión válida detectada - Redirigiendo a dashboard");
        return "/dashboard";
      } else {
        // No hay token → redirigir a login
        // console.log("[Home] No hay sesión válida - Redirigiendo a login");
        return "/login";
      }
    }).catch((error) => {
      console.error("[Home] Error en hydrate:", error);
      return "/login";
    });

    // Asegurar que el logo se vea al menos 2 segundos
    const minDisplayTime = 2000;
    Promise.all([
      hydratePromise,
      new Promise(resolve => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minDisplayTime - elapsed);
        setTimeout(resolve, remaining);
      })
    ]).then(([path]) => {
      setCanRedirect(true);
      router.replace(path as string);
    });
  }, [router, hydrate, startTime]);

  // Mostrar loading mientras se verifica la sesión (mínimo 2 segundos)
  return <LoadingScreen message="Verificando sesión..." />;
}


