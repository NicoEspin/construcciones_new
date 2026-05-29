"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@store/authStore";
import { useThemeStore } from "@store/themeStore";
import {
  DashboardIcon,
  ProjectsIcon,
  ExpensesIcon,
  ReportsIcon,
  InvitationIcon,
  UsersIcon,
  TasksIcon,
  ProfileIcon,
  InventoryIcon,
  SettingsIcon,
  LogoutIcon
} from "@components/icons/MenuIcons";
import clsx from "clsx";
import { ComingSoonPopup } from "./ComingSoonPopup";

interface NavItem {
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const mainNavItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
  { href: "/projects", label: "Obras", Icon: ProjectsIcon },
  { href: "/expenses", label: "Gastos", Icon: ExpensesIcon },
  { href: "/reports", label: "Reportes", Icon: ReportsIcon }
];

const moreNavItems: NavItem[] = [
  { href: "/inventory", label: "Inventario", Icon: InventoryIcon },
  { href: "/tasks", label: "Tareas", Icon: TasksIcon },
  { href: "/invitations", label: "Invitaciones", Icon: InvitationIcon, adminOnly: true },
  { href: "/users", label: "Usuarios", Icon: UsersIcon, adminOnly: true },
  { href: "/profile", label: "Mi Perfil", Icon: ProfileIcon },
  { href: "/settings", label: "Configuración", Icon: SettingsIcon }
];

export function BottomNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const theme = useThemeStore((s) => s.theme);

  const handleLogout = () => {
    logout();
    router.replace("/login");
    setShowMoreMenu(false);
  };
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);
  const isAdmin = user?.role === 'admin';

  // Filtrar items "más" según permisos
  const availableMoreItems = moreNavItems.filter(item => !item.adminOnly || isAdmin);

  // Verificar si hay items en "Más"
  const hasMoreItems = availableMoreItems.length > 0;

  // Layout 2-1-2: Dashboard y Obras a la izquierda, Gastos y Más a la derecha
  const leftItems = [
    mainNavItems.find(item => item.href === "/dashboard"),
    mainNavItems.find(item => item.href === "/projects")
  ].filter(Boolean) as NavItem[];

  const rightItems = [
    mainNavItems.find(item => item.href === "/expenses"),
    // "Más" se maneja separadamente
  ].filter(Boolean) as NavItem[];

  const handleAddExpense = () => {
    router.push("/expenses?new=true");
  };

  const handleNavClick = (href: string) => {
    if (href === "/inventory") {
      setShowComingSoon(true);
      setShowMoreMenu(false);
      return;
    }
    router.push(href);
    setShowMoreMenu(false);
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Bottom Navigation Bar - Solo visible en mobile */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden z-50 bg-black/40 backdrop-blur-lg border-t border-white/10 shadow-[0_-2px_10px_rgba(0,0,0,0.3)]" data-theme={theme}>
        <div className="relative flex items-center justify-around h-[72px] px-2 max-w-screen-sm mx-auto">
          {/* Items izquierda: Dashboard y Obras */}
          <div className="flex items-center justify-around flex-1">
            {leftItems.map((item) => {
              const active = isActive(item.href);
              return (
                <button
                  key={item.href}
                  onClick={() => handleNavClick(item.href)}
                  className={clsx(
                    "flex flex-col items-center justify-center gap-0.5 w-[74px] h-full transition-colors",
                    active
                      ? "text-muros-orange"
                      : "text-white"
                  )}
                  aria-label={item.label}
                >
                  <div className={clsx(
                    "relative flex items-center justify-center",
                    active && "bg-muros-orange/10 rounded-full p-2"
                  )}>
                    <item.Icon className="w-6 h-6" />
                  </div>
                  <span className={clsx(
                    "text-[12px] font-medium leading-tight",
                    active ? "text-muros-orange" : "text-white"
                  )}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Botón central (FAB) - Cargar Gasto - Con efecto de "corte" en la barra */}
          <div className="relative flex items-center justify-center mx-2">
            {/* Corte en la barra - crea el efecto visual de que la barra se curva alrededor del botón */}
            {/* Círculo transparente que "corta" la barra, creando el efecto de recorte como en la referencia */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[72px] h-[72px] bg-transparent rounded-full -mb-12 z-10" />
            
            {/* Botón circular que sobresale - estilo moderno y futurista con efecto flotante */}
            <button
              onClick={handleAddExpense}
              className="relative w-[64px] h-[64px] rounded-full bg-muros-orange text-white flex items-center justify-center -mt-8 z-20 hover:scale-110 active:scale-105 transition-all duration-300"
              style={{
                boxShadow: `
                  0 8px 16px rgba(0, 0, 0, 0.12),
                  0 16px 32px rgba(0, 0, 0, 0.08),
                  0 24px 48px rgba(0, 0, 0, 0.04),
                  0 0 0 0.5px rgba(0, 0, 0, 0.05),
                  inset 0 1px 0 rgba(255, 255, 255, 0.1)
                `
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = `
                  0 12px 24px rgba(0, 0, 0, 0.15),
                  0 24px 48px rgba(0, 0, 0, 0.1),
                  0 36px 72px rgba(0, 0, 0, 0.06),
                  0 0 0 0.5px rgba(0, 0, 0, 0.08),
                  inset 0 1px 0 rgba(255, 255, 255, 0.15)
                `;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = `
                  0 8px 16px rgba(0, 0, 0, 0.12),
                  0 16px 32px rgba(0, 0, 0, 0.08),
                  0 24px 48px rgba(0, 0, 0, 0.04),
                  0 0 0 0.5px rgba(0, 0, 0, 0.05),
                  inset 0 1px 0 rgba(255, 255, 255, 0.1)
                `;
              }}
              aria-label="Cargar Gasto"
            >
              {/* Icono: $ grande - siempre blanco (no cambia con tema) */}
              <span className="text-3xl font-bold leading-none text-white keep-fab-white">$</span>
              <span className="absolute -top-0.5 -right-0.5 text-xs font-bold bg-white text-muros-orange rounded-full w-5 h-5 flex items-center justify-center leading-none shadow-md">+</span>
            </button>
          </div>

          {/* Items derecha: Gastos y Más */}
          <div className="flex items-center justify-around flex-1">
            {/* Gastos */}
            {rightItems.map((item) => {
              const active = isActive(item.href);
              return (
                <button
                  key={item.href}
                  onClick={() => handleNavClick(item.href)}
                  className={clsx(
                    "flex flex-col items-center justify-center gap-0.5 w-[74px] h-full transition-colors",
                    active
                      ? "text-muros-orange"
                      : "text-white"
                  )}
                  aria-label={item.label}
                >
                  <div className={clsx(
                    "relative flex items-center justify-center",
                    active && "bg-muros-orange/10 rounded-full p-2"
                  )}>
                    <item.Icon className="w-6 h-6" />
                  </div>
                  <span className={clsx(
                    "text-[12px] font-medium leading-tight",
                    active ? "text-muros-orange" : "text-white"
                  )}>
                    {item.label}
                  </span>
                </button>
              );
            })}
            
            {/* Botón "Más" con icono de 3 barras */}
            {hasMoreItems && (
              <button
                onClick={() => setShowMoreMenu(!showMoreMenu)}
                className={clsx(
                  "flex flex-col items-center justify-center gap-0.5 w-[74px] h-full transition-colors",
                  showMoreMenu
                    ? "text-muros-orange"
                    : "text-white"
                )}
                aria-label="Más opciones"
              >
                <div className={clsx(
                  "relative flex items-center justify-center",
                  showMoreMenu && "bg-muros-orange/10 rounded-full p-2"
                )}>
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                </div>
                <span className={clsx(
                  "text-[12px] font-medium leading-tight",
                  showMoreMenu ? "text-muros-orange" : "text-white"
                )}>
                  Más
                </span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Menú \"Más\" en modo slide desde la derecha */}
      {showMoreMenu && (
        <>
          {/* Overlay semitransparente */}
          <div
            className="fixed inset-0 bg-black/60 z-[60] md:hidden"
            data-theme={theme}
            onClick={() => setShowMoreMenu(false)}
          />

          {/* Panel deslizante desde la derecha (ocupa toda la pantalla en mobile) */}
          <div className="fixed inset-0 z-[70] md:hidden flex justify-end" data-theme={theme}>
            <div className="muros-app relative h-full w-full bg-black border-l border-white/10 flex flex-col">
              {/* Header con flecha de volver */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <button
                  onClick={() => setShowMoreMenu(false)}
                  className="flex items-center justify-center w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 transition"
                  aria-label="Volver"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                </button>
                <h3 className="text-base font-semibold text-white">
                  Más opciones
                </h3>
                {/* Espaciador para balancear el header */}
                <div className="w-9 h-9" />
              </div>
              {/* Línea/acento naranja bajo el header */}
              <div className="h-[2px] bg-gradient-to-r from-transparent via-muros-orange/70 to-transparent" />

              {/* Items del menú */}
              <div className="flex-1 overflow-y-auto py-2">
                {availableMoreItems.map((item) => {
                  const active = item.href !== "/inventory" && isActive(item.href);
                  return (
                    <button
                      key={item.href}
                      onClick={() => handleNavClick(item.href)}
                      className={clsx(
                        "w-full flex items-center gap-3 pl-6 pr-4 py-3 transition-colors",
                        active
                          ? "bg-muros-orange/20 text-muros-orange"
                          : "text-white/80 hover:bg-white/10"
                      )}
                    >
                      <item.Icon
                        className={clsx(
                          "w-5 h-5 flex-shrink-0",
                          active ? "text-muros-orange" : "text-white"
                        )}
                      />
                      <span className="flex-1 text-base font-medium text-left">
                        {item.label}
                      </span>
                      {active && (
                        <div className="w-1.5 h-1.5 rounded-full bg-muros-orange" />
                      )}
                    </button>
                  );
                })}

                {availableMoreItems.length === 0 && (
                  <div className="px-4 py-6 text-center text-base text-white/60">
                    No hay opciones adicionales disponibles.
                  </div>
                )}
              </div>

              {/* Cerrar sesión — abajo, rojo */}
              <div className="flex-shrink-0 border-t border-white/10 pt-1 pb-3 px-0">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 pl-6 pr-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
                >
                  <LogoutIcon className="w-5 h-5 flex-shrink-0" />
                  <span className="text-base font-medium">Cerrar Sesión</span>
                </button>
              </div>

              {/* Acento sutil de gradiente naranja en la esquina inferior derecha */}
              <div className="pointer-events-none absolute bottom-0 right-0 w-40 h-32 bg-gradient-to-tl from-muros-orange/30 via-transparent to-transparent" />
            </div>
          </div>
        </>
      )}

      <ComingSoonPopup
        isOpen={showComingSoon}
        onClose={() => setShowComingSoon(false)}
        title="Inventario"
      />

      {/* Spacer para evitar que el contenido quede oculto detrás de la barra */}
      <div className="h-[72px] md:hidden" />
    </>
  );
}

