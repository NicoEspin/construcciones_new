"use client";

import type { ReactNode } from "react";
import { DesktopSidebar } from "./DesktopSidebar";
import { useThemeStore } from "@store/themeStore";

interface DesktopShellLayoutProps {
  children: ReactNode;
}

const BACKGROUND = {
  dark: "url(/background_sistema.svg)",
  light: "url(/background_sistema_blanco.svg)",
} as const;

export function DesktopShellLayout({ children }: DesktopShellLayoutProps) {
  const theme = useThemeStore((s) => s.theme);
  return (
    <div
      className="min-h-screen relative"
      data-theme={theme}
      style={{
        backgroundImage: BACKGROUND[theme],
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="mx-auto flex min-h-screen w-full max-w-7xl">
        {/* Sidebar escritorio / tablet */}
        <DesktopSidebar />

        {/* Contenido principal */}
        <div className="flex-1 flex justify-center md:px-4 md:py-4 lg:px-8 lg:py-6">
          {children}
        </div>
      </div>
    </div>
  );
}

