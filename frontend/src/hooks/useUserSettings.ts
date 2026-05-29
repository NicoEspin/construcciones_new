"use client";

import { useState, useEffect, useCallback } from "react";
import { getUserSettings, type UserSettings } from "@lib/api";
import { useAuthStore } from "@store/authStore";

/** Nombre del evento que se dispara cuando el usuario guarda preferencias (para refrescar header, etc.) */
export const USER_SETTINGS_UPDATED_EVENT = "user-settings-updated";

/** Evento con las nuevas preferencias en event.detail (UserSettings) */
export interface UserSettingsUpdatedEvent extends Event {
  detail?: UserSettings;
}

/**
 * Hook para cargar las configuraciones del usuario (formato de hora, notificaciones, etc.).
 * Al guardar en Configuración se dispara un CustomEvent con las nuevas preferencias
 * para aplicarlas al instante sin depender del refetch.
 */
export function useUserSettings() {
  const { token, isHydrated } = useAuthStore();

  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!isHydrated || !token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getUserSettings();
      if (res.success && res.data) {
        setUserSettings(res.data);
      } else {
        setUserSettings(null);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al cargar preferencias");
      setUserSettings(null);
    } finally {
      setLoading(false);
    }
  }, [isHydrated, token]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  // Escuchar evento cuando se guardan preferencias: aplicar al instante si vienen en detail, sino refetch
  useEffect(() => {
    const onUpdated = (e: Event) => {
      const ev = e as UserSettingsUpdatedEvent;
      if (ev.detail != null) {
        setUserSettings(ev.detail);
      } else {
        refetch();
      }
    };
    window.addEventListener(USER_SETTINGS_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(USER_SETTINGS_UPDATED_EVENT, onUpdated);
  }, [refetch]);

  return { userSettings, loading, error, refetch };
}
