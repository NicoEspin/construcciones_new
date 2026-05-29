"use client";

import { useState, useEffect, useCallback } from "react";
import { getSystemSettings, type SystemSettings } from "@lib/api";
import { useAuthStore } from "@store/authStore";

/**
 * Hook para cargar las configuraciones del sistema (solo disponibles para admin).
 * Devuelve systemSettings cuando el usuario es admin; si no, systemSettings queda null.
 */
export function useSystemSettings() {
  const { user, token, isHydrated } = useAuthStore();
  const isAdmin = user?.role === "admin";

  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!isHydrated || !token || !isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getSystemSettings();
      if (res.success && res.data) {
        setSystemSettings(res.data);
      } else {
        setSystemSettings(null);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al cargar configuraciones");
      setSystemSettings(null);
    } finally {
      setLoading(false);
    }
  }, [isHydrated, token, isAdmin]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { systemSettings, loading, error, refetch };
}
