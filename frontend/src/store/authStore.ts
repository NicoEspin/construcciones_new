import { create } from "zustand";
import { deleteCookie } from "@lib/cookies";
import { refreshTokenApi } from "@lib/api";

// Variables para hacer hydrate() singleton (idempotente)
let isHydrating = false;
let hydratePromise: Promise<void> | null = null;

interface User {
  id: string;
  email: string;
  nombre?: string;
  apellido?: string;
  role?: 'admin' | 'user';
  avatarUrl?: string | null;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isHydrated: boolean;
  login: (data: { user: User; token: string }) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isHydrated: false,
  login: ({ user, token }) => {
    // Guardar solo en memoria (no cookies ni localStorage)
    // El refresh token está en cookie HTTP-only (manejado por backend)
    set({ user, token });

    // En desarrollo, guardar también en localStorage como respaldo
    if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
      try {
        const payload = JSON.stringify({ user, token });
        window.localStorage.setItem("muros_dev_auth", payload);
      } catch (e) {
        // Ignorar errores de localStorage en desarrollo
      }
    }
  },
  logout: () => {
    if (typeof window !== "undefined") {
      // Llamar a API de logout para revocar refresh token en BD (fire and forget)
      import("@lib/api").then(({ logoutApi }) => {
        logoutApi().catch((error) => {
          // Ignorar errores de logout API (puede fallar si no hay conexión)
        });
      });

      // Limpiar solo refresh token cookie (HTTP-only, manejado por backend)
      deleteCookie("refreshToken");
    }
    
    // Limpiar estado en memoria
    set({ user: null, token: null });

    // En desarrollo, limpiar respaldo de localStorage
    if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
      try {
        window.localStorage.removeItem("muros_dev_auth");
      } catch (e) {
        // Ignorar errores
      }
    }
  },
  hydrate: async () => {
    if (typeof window === "undefined") {
      set({ isHydrated: true });
      return;
    }

    // Si ya está en proceso, retornar la misma Promise (singleton)
    if (isHydrating && hydratePromise) {
      return hydratePromise;
    }

    // Si ya está hidratado, no hacer nada
    const currentState = get();
    if (currentState.isHydrated) {
      return Promise.resolve();
    }

    // En desarrollo: intentar restaurar desde localStorage como respaldo
    if (process.env.NODE_ENV !== "production") {
      try {
        const stored = window.localStorage.getItem("muros_dev_auth");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.token && parsed?.user) {
            set({
              token: parsed.token,
              user: parsed.user,
              isHydrated: true,
            });
            // Evitar llamar al backend si ya restauramos sesión en dev
            return;
          }
        }
      } catch (e) {
        // Si falla, seguimos con el flujo normal de refresh
      }
    }

    // Marcar como en proceso
    isHydrating = true;

    // Crear Promise única para este proceso de hydrate
    hydratePromise = (async () => {
      try {
        // Llamar directamente a /api/auth/refresh
        // El refresh token está en cookie HTTP-only (enviado automáticamente)
        const refreshResponse = await refreshTokenApi();

        if (refreshResponse.success && refreshResponse.data?.token && refreshResponse.data?.user) {
          const { token, user } = refreshResponse.data;
          
          // Guardar token y usuario solo en memoria
          set({ 
            token, 
            user, 
            isHydrated: true 
          });
        } else {
          throw new Error("Refresh falló: respuesta inválida");
        }
      } catch (error) {
        // Refresh falló → usuario deslogueado
        set({ 
          user: null, 
          token: null, 
          isHydrated: true 
        });
      } finally {
        // Limpiar flags
        isHydrating = false;
        hydratePromise = null;
      }
    })();

    return hydratePromise;
  },
  isAdmin: () => {
    const state = get();
    return state.user?.role === 'admin';
  }
}));


