import { create } from "zustand";

const STORAGE_KEY = "muros_theme";

function getStoredTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : "dark";
}

export type Theme = "dark" | "light";

export interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  /** Sincronizar desde preferencias del usuario (ej. al cargar useUserSettings) */
  syncFromUser: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: "dark",
  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, theme);
    }
  },
  syncFromUser: (theme) => {
    const value = theme === "light" || theme === "dark" ? theme : "dark";
    set({ theme: value });
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, value);
    }
  },
}));

// Hidratar tema desde localStorage al cargar (evita flash)
if (typeof window !== "undefined") {
  const stored = getStoredTheme();
  useThemeStore.setState({ theme: stored });
}
