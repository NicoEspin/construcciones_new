"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuthStore } from "@store/authStore";
import { MenuDrawer } from "./MenuDrawer";
import { BottomNavigation } from "./BottomNavigation";
import { LoadingScreen } from "@components/LoadingScreen";
import { getGreeting } from "@utils/greeting";
import { formatTime } from "@utils/dateFormat";
import { useUserSettings } from "../../hooks/useUserSettings";
import { useThemeStore } from "@store/themeStore";
import { getMyNotifications, getUnreadNotificationCount, markNotificationAsRead, markAllNotificationsAsRead, type Notification } from "@lib/api";
import clsx from "clsx";
import { DesktopShellLayout } from "./DesktopShellLayout";
import { OverlayPortal } from "./OverlayPortal";

// Función helper para obtener el título de la página según la ruta
function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Dashboard";
  if (pathname === "/projects") return "Obras";
  if (pathname.startsWith("/projects/")) return "Detalle de Obra";
  if (pathname === "/expenses") return "Gastos";
  if (pathname === "/inventory") return "Inventario";
  if (pathname === "/tasks") return "Tareas";
  if (pathname === "/reports") return "Reportes";
  if (pathname === "/profile") return "Mi Perfil";
  if (pathname === "/users") return "Usuarios";
  if (pathname === "/invitations") return "Invitaciones";
  if (pathname === "/settings") return "Configuración";
  return "MUROS";
}

export function PrivateShell({ children }: { children: ReactNode }): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, isHydrated, hydrate } = useAuthStore();
  const { userSettings } = useUserSettings();
  const dateFormat = userSettings?.dateFormat ?? "24hs";
  const theme = useThemeStore((s) => s.theme);
  const syncThemeFromUser = useThemeStore((s) => s.syncFromUser);
  const [now, setNow] = useState(() => new Date());

  // Sincronizar tema desde preferencias del usuario cuando cargan
  useEffect(() => {
    if (userSettings?.theme) syncThemeFromUser(userSettings.theme);
  }, [userSettings?.theme, syncThemeFromUser]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // Actualizar la hora mostrada cada minuto
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    hydrate()
      .then(() => {})
      .catch((error) => {
        console.error("[PrivateShell] Error en hydrate:", error);
      });
  }, []);

  useEffect(() => {
    if (isHydrated && !token) {
      router.replace("/login");
    }
  }, [isHydrated, token, router]);

  useEffect(() => {
    if (!isHydrated || !token) return;

    const updateNotificationCount = async () => {
      try {
        const res = await getUnreadNotificationCount();
        if (res.success && res.data?.count !== undefined) {
          setNotificationCount(res.data.count);
        }
      } catch (error) {
        // Silenciar errores de notificaciones (no crítico)
      }
    };

    updateNotificationCount();
    const interval = setInterval(updateNotificationCount, 30000);
    
    // Escuchar eventos personalizados para actualización inmediata
    const handleNotificationUpdate = () => {
      updateNotificationCount();
    };
    window.addEventListener('notification-update', handleNotificationUpdate);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('notification-update', handleNotificationUpdate);
    };
  }, [isHydrated, token]);

  if (!isHydrated) {
    return <LoadingScreen message="Cargando..." />;
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="text-sm text-slate-500">Redirigiendo...</span>
      </div>
    );
  }

  return (
    <>
      <MenuDrawer isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      <DesktopShellLayout>
        <div className="w-full md:max-w-2xl lg:max-w-4xl md:rounded-3xl overflow-hidden md:overflow-visible flex flex-col min-h-screen md:min-h-0 relative" data-theme={theme}>
          <header className="flex items-center justify-between px-4 py-3 max-[400px]:py-2.5 md:py-1.5 border-b border-white/10 bg-black/40 backdrop-blur-md fixed top-0 left-0 right-0 md:sticky md:top-0 z-30 shadow-[0_2px_8px_rgba(0,0,0,0.3)] md:shadow-none" data-theme={theme}>
            {/* Logo */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <Link href="/dashboard" className="flex items-center justify-center w-12 h-12 md:w-16 md:h-16 hover:opacity-80 transition-opacity">
                <Image
                  src="/favIcon.png"
                  alt="MUROS"
                  width={96}
                  height={96}
                  className="object-contain"
                  style={{ width: 'auto', height: 'auto' }}
                  priority
                />
              </Link>
            </div>
            
            {/* Centro: Saludo + hora (mobile y desktop) */}
            <div className="flex-1 flex items-center justify-center px-2 min-w-0">
              <div className="flex flex-col items-center w-full">
                <h1 className="text-base max-[400px]:text-sm md:text-base font-semibold text-white drop-shadow-sm leading-tight">
                  {getGreeting(user?.nombre || "")}
                </h1>
                <span className="text-xs max-[400px]:text-[11px] md:text-xs text-white/80 mt-0.5">
                  {formatTime(now, dateFormat)}
                </span>
              </div>
            </div>

            {/* Desktop: Título de página a la derecha | Mobile: Notificaciones y perfil */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <h1 className="hidden md:block text-lg font-medium text-white/90 drop-shadow-sm">
                {getPageTitle(pathname)}
              </h1>
            <div className="flex items-center gap-4 flex-shrink-0 md:hidden">
              <div className="relative">
                <button
                  onClick={async () => {
                    const willOpen = !notificationsOpen;
                    setNotificationsOpen(willOpen);
                    
                    if (willOpen && isHydrated && token) {
                      setLoadingNotifications(true);
                      try {
                        const res = await getMyNotifications(20, false);
                        if (res.success && res.data?.notifications) {
                          setNotifications(res.data.notifications);
                        }
                      } catch (error) {
                        console.error("Error al cargar notificaciones:", error);
                      } finally {
                        setLoadingNotifications(false);
                      }
                    }
                  }}
                  className="w-10 h-10 flex items-center justify-center text-white hover:text-white/80 hover:bg-white/10 rounded-lg transition-colors relative"
                  aria-label="Notificaciones"
                  title="Notificaciones"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full border-2 border-white">
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </button>
                
                {notificationsOpen && (
                  <OverlayPortal>
                    <>
                      <div
                        className="fixed inset-0 bg-black/50 z-[100]"
                        onClick={() => setNotificationsOpen(false)}
                      />
                      <div 
                        className="fixed top-[82px] right-14 z-[110] bg-white rounded-xl shadow-lg w-80 border border-white/30 max-h-96 overflow-y-auto animate-slide-down"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
                          <h3 className="text-lg font-semibold text-slate-900">Notificaciones</h3>
                          {notifications.length > 0 && (
                            <button
                              onClick={async () => {
                                try {
                                  await markAllNotificationsAsRead();
                                  setNotificationCount(0);
                                  setNotifications(prev =>
                                    prev.map(n => ({ ...n, leida: true }))
                                  );
                                } catch (error) {
                                  console.error("Error al marcar todas como leídas:", error);
                                }
                              }}
                              className="text-sm text-muros-orange hover:text-orange-600 font-medium"
                            >
                              Marcar como leídas
                            </button>
                          )}
                        </div>
                        <div className="max-h-[320px] overflow-y-auto">
                          {loadingNotifications ? (
                            <div className="p-4 text-center">
                              <p className="text-sm text-slate-500">Cargando...</p>
                            </div>
                          ) : notifications.length === 0 ? (
                            <div className="p-4 text-center py-8">
                              <svg className="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                              </svg>
                              <p className="text-sm text-slate-500">No hay notificaciones nuevas</p>
                              <p className="text-xs text-slate-400 mt-1">Te avisaremos cuando haya algo importante</p>
                            </div>
                          ) : (
                            <div className="py-2">
                              {notifications.map((notification) => (
                                <button
                                  key={notification._id}
                                  onClick={async () => {
                                    if (!notification.leida) {
                                      try {
                                        await markNotificationAsRead(notification._id);
                                        setNotifications(prev => prev.map(n => 
                                          n._id === notification._id ? { ...n, leida: true } : n
                                        ));
                                        setNotificationCount(prev => Math.max(0, prev - 1));
                                      } catch (error) {
                                        console.error("Error al marcar notificación como leída:", error);
                                      }
                                    }
                                    if (notification.metadata?.href) {
                                      router.push(notification.metadata.href);
                                      setNotificationsOpen(false);
                                    }
                                  }}
                                  className={clsx(
                                    "w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0",
                                    !notification.leida && "bg-teal-500/20"
                                  )}
                                >
                                  <div className="flex items-start gap-3">
                                    <div className={clsx(
                                      "w-2 h-2 rounded-full mt-2 flex-shrink-0",
                                      !notification.leida ? "bg-teal-500" : "bg-transparent"
                                    )} />
                                    <div className="flex-1 min-w-0">
                                      <p className={clsx(
                                        "text-sm font-medium",
                                        !notification.leida ? "text-slate-900" : "text-slate-600"
                                      )}>
                                        {notification.titulo}
                                      </p>
                                      <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">
                                        {notification.mensaje}
                                      </p>
                                      <p className="text-xs text-slate-400 mt-1">
                                        {new Date(notification.createdAt).toLocaleString('es-AR', {
                                          day: '2-digit',
                                          month: '2-digit',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        })}
                                      </p>
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </>
                  </OverlayPortal>
                )}
              </div>

              <Link
                href="/profile"
                className="w-10 h-10 rounded-full bg-muros-orange/10 flex items-center justify-center hover:bg-muros-orange/20 transition-colors overflow-hidden border border-muros-orange/20"
                aria-label="Ir a Mi Perfil"
              >
                {user?.avatarUrl ? (
                  <Image
                    key={user.avatarUrl}
                    src={user.avatarUrl.startsWith('http') ? user.avatarUrl : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${user.avatarUrl}`}
                    alt={user?.nombre || user?.email || "Usuario"}
                    width={40}
                    height={40}
                    className="w-full h-full object-cover"
                    style={{ width: 'auto', height: 'auto' }}
                    unoptimized
                  />
                ) : (
                  <span className="text-base font-semibold text-muros-orange">
                    {user?.nombre?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
                  </span>
                )}
              </Link>
            </div>
            </div>
          </header>

          {/* Spacer para compensar el header fixed en mobile */}
          <div className="h-[73px] max-[400px]:h-[64px] md:hidden" />

          <main className="muros-app flex-1 px-4 md:px-6 lg:px-8 pb-20 md:pb-4 overflow-y-auto bg-transparent">
            {children}
          </main>
        </div>

        <div className="md:hidden">
          <BottomNavigation />
        </div>
      </DesktopShellLayout>
    </>
  );
}
