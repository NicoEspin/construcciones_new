"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@store/authStore";
import {
  DashboardIcon,
  ProjectsIcon,
  ExpensesIcon,
  ReportsIcon,
  SettingsIcon,
  LogoutIcon,
  InvitationIcon,
  UsersIcon,
  ProfileIcon,
  InventoryIcon,
  TasksIcon
} from "@components/icons/MenuIcons";
import clsx from "clsx";
import { useState } from "react";
import { ComingSoonPopup } from "./ComingSoonPopup";

interface MenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { href: "/dashboard", label: "Dashboard", Icon: DashboardIcon },
  { href: "/projects", label: "Obras", Icon: ProjectsIcon },
  { href: "/expenses", label: "Gastos", Icon: ExpensesIcon },
  { href: "/reports", label: "Reportes", Icon: ReportsIcon, comingSoon: false },
  { href: "/inventory", label: "Inventario", Icon: InventoryIcon, comingSoon: true },
  { href: "/tasks", label: "Tareas", Icon: TasksIcon },
  { href: "/invitations", label: "Invitaciones", Icon: InvitationIcon, adminOnly: true },
  { href: "/users", label: "Usuarios", Icon: UsersIcon, adminOnly: true },
  { href: "/profile", label: "Mi Perfil", Icon: ProfileIcon },
  { href: "/settings", label: "Configuración", Icon: SettingsIcon }
];

export function MenuDrawer({ isOpen, onClose }: MenuDrawerProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [comingSoonTitle, setComingSoonTitle] = useState("Próximamente");

  const handleLogout = () => {
    logout();
    router.replace("/login");
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={clsx(
          "fixed top-0 left-0 h-full w-72 bg-white/95 backdrop-blur-md shadow-xl z-50 transform transition-transform duration-300 ease-in-out md:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header del drawer */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-white/20">
            <Link href="/dashboard" onClick={onClose} className="flex items-center">
              <Image
                src="/logo.png"
                alt="MUROS Construcción y Negocios"
                width={165}
                height={40}
                className="object-contain"
                style={{ width: 'auto', height: 'auto' }}
                priority
              />
            </Link>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-700 p-2"
            >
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* User info */}
          <div className="px-4 py-3 border-b border-white/20 bg-white/30">
            <p className="text-sm text-slate-500 mb-1">Usuario</p>
            <p className="text-base font-medium text-slate-900 truncate">
              {user?.nombre && user?.apellido 
                ? `${user.nombre} ${user.apellido}`.trim()
                : user?.nombre || user?.email}
              {user?.role && (
                <span className="ml-2 text-sm font-normal text-slate-500">
                  ({user.role === 'admin' ? 'Admin' : 'Usuario'})
                </span>
              )}
            </p>
          </div>

          {/* Menu items */}
          <nav className="flex-1 overflow-y-auto py-2">
            {menuItems.map((item) => {
              const active = pathname.startsWith(item.href);
              const isComingSoon = item.comingSoon;
              const isAdminOnly = item.adminOnly;
              const isAdmin = user?.role === 'admin';

              // Ocultar items solo para admin si el usuario no es admin
              if (isAdminOnly && !isAdmin) {
                return null;
              }

              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    if (isComingSoon) {
                      setComingSoonTitle(item.label);
                      setShowComingSoon(true);
                      onClose();
                    } else {
                      router.push(item.href);
                      onClose();
                    }
                  }}
                  className={clsx(
                    "w-full flex items-center gap-3 px-4 py-3 mx-2 rounded-xl transition text-left",
                    active && !isComingSoon
                      ? "bg-muros-orange/10 text-muros-orange"
                      : isComingSoon
                      ? "text-slate-500 hover:bg-slate-100"
                      : "text-slate-700 hover:bg-slate-100"
                  )}
                >
                  <item.Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-base font-medium">{item.label}</span>
                  {isComingSoon && (
                    <span className="text-xs text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full">
                      Próximamente
                    </span>
                  )}
                  {active && !isComingSoon && (
                    <div className="w-1.5 h-1.5 rounded-full bg-muros-orange" />
                  )}
                </button>
              );
            })}
          </nav>

          <ComingSoonPopup
            isOpen={showComingSoon}
            onClose={() => setShowComingSoon(false)}
            title={comingSoonTitle}
          />

          {/* Logout button */}
          <div className="border-t border-white/20 p-4">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition"
            >
              <LogoutIcon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-base font-medium text-left">
                Cerrar Sesión
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

