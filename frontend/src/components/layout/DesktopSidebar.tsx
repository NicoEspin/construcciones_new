import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { TasksIcon } from "@components/icons/MenuIcons";
import { useAuthStore } from "@store/authStore";
import { getMyNotifications, getUnreadNotificationCount, markNotificationAsRead, markAllNotificationsAsRead, type Notification } from "@lib/api";
import { OverlayPortal } from "./OverlayPortal";
import { ComingSoonPopup } from "./ComingSoonPopup";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/projects", label: "Obras", icon: "projects" },
  { href: "/expenses", label: "Gastos", icon: "expenses" },
  { href: "/reports", label: "Reportes", icon: "reports" },
  { href: "/inventory", label: "Inventario", icon: "inventory" },
  { href: "/tasks", label: "Tareas", icon: "tasks" },
  { href: "/invitations", label: "Invitaciones", icon: "invitations", adminOnly: true },
  { href: "/users", label: "Usuarios", icon: "users", adminOnly: true },
  { href: "/profile", label: "Mi Perfil", icon: "profile" },
  { href: "/settings", label: "Configuración", icon: "settings" },
];

function NavIcon({ type }: { type: string }) {
  switch (type) {
    case "home":
      return (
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
            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6"
          />
        </svg>
      );
    case "projects":
      return (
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
            d="M3 7h18M3 12h18M3 17h18"
          />
        </svg>
      );
    case "expenses":
      return (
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
            d="M12 8c-1.657 0-3 .843-3 1.883C9 11.122 10.343 12 12 12s3 .878 3 2.117C15 15.157 13.657 16 12 16m0-8V7m0 9v1m-9 1h18a2 2 0 002-2V7a2 2 0 00-2-2H3a2 2 0 00-2 2v9a2 2 0 002 2z"
          />
        </svg>
      );
    case "reports":
      return (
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
            d="M9 17v-6a2 2 0 012-2h8m-6 8V7a2 2 0 012-2h4M7 17v-2m0-4V7m0 0V5"
          />
        </svg>
      );
    case "tasks":
      return <TasksIcon className="w-5 h-5" />;
    case "profile":
      return (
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
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      );
    case "inventory":
      return (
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
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      );
    case "invitations":
      return (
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
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      );
    case "users":
      return (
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
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
      );
    case "settings":
      return (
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
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      );
    default:
      return null;
  }
}

export function DesktopSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, token, isHydrated, logout } = useAuthStore();
  const isAdmin = user?.role === "admin";
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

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
    
    const handleNotificationUpdate = () => {
      updateNotificationCount();
    };
    window.addEventListener('notification-update', handleNotificationUpdate);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('notification-update', handleNotificationUpdate);
    };
  }, [isHydrated, token]);

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 xl:w-80 p-3 lg:p-4 md:sticky md:top-4 md:self-start max-h-[calc(90vh+30px)]">
      <div className="flex flex-col rounded-3xl bg-black/40 border border-white/10 backdrop-blur-2xl shadow-[0_18px_60px_rgba(0,0,0,0.5),0_0_50px_rgba(255,255,255,0.06)] text-white min-h-0 max-h-[calc(90vh+30px)] overflow-hidden">
        {/* Perfil del usuario y notificaciones - fijo arriba */}
        <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-white/10 flex-shrink-0">
          <Link 
            href="/profile" 
            className="flex items-center gap-3 hover:opacity-80 transition-opacity flex-1 min-w-0"
          >
            <div className="w-11 h-11 rounded-2xl bg-muros-orange/10 flex items-center justify-center overflow-hidden border border-muros-orange/20 flex-shrink-0">
              {user?.avatarUrl ? (
                <Image
                  key={user.avatarUrl}
                  src={user.avatarUrl.startsWith('http') ? user.avatarUrl : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${user.avatarUrl}`}
                  alt={user?.nombre || user?.email || "Usuario"}
                  width={44}
                  height={44}
                  className="w-full h-full object-cover"
                  style={{ width: 'auto', height: 'auto' }}
                  unoptimized
                />
              ) : (
                <span className="text-base font-semibold text-muros-orange">
                  {user?.nombre?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
                </span>
              )}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-sm font-semibold tracking-wide truncate">
                {user?.nombre && user?.apellido 
                  ? `${user.nombre} ${user.apellido}`.trim()
                  : user?.nombre || user?.email || "Usuario"}
              </span>
              {user?.role && (
                <span className="text-xs text-white/60">
                  {user.role === 'admin' ? 'Administrador' : 'Usuario'}
                </span>
              )}
            </div>
          </Link>
          
          <div className="relative flex-shrink-0">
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
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 flex items-center justify-center bg-red-500 text-white text-xs font-bold rounded-full border-2 border-black/40">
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
                    className="fixed top-[82px] left-[calc(16rem+1rem)] lg:left-[calc(18rem+1rem)] xl:left-[calc(20rem+1rem)] z-[110] bg-white rounded-xl shadow-lg w-80 border border-white/30 max-h-96 overflow-y-auto animate-slide-down"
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
        </div>

        {/* Navegación - solo esta zona hace scroll */}
        <nav className="flex-1 min-h-0 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems
            .filter((item) => !("adminOnly" in item && item.adminOnly) || isAdmin)
            .map((item) => {
            const isInventory = item.href === "/inventory";
            const isActive =
              !isInventory &&
              (item.href === "/dashboard"
                ? pathname === item.href
                : pathname.startsWith(item.href));

            if (isInventory) {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => setShowComingSoon(true)}
                  className={clsx(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left",
                    "text-white/70 hover:text-white hover:bg-white/5"
                  )}
                >
                  <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 text-white/80">
                    <NavIcon type={item.icon} />
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive
                    ? "bg-white/15 text-white border border-white/30 shadow-[0_0_0_1px_rgba(255,255,255,0.25)]"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                )}
              >
                <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/5 text-white/80">
                  <NavIcon type={item.icon} />
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <ComingSoonPopup
          isOpen={showComingSoon}
          onClose={() => setShowComingSoon(false)}
          title="Inventario"
        />

        {/* Pie de sidebar - fijo abajo */}
        <div className="px-4 py-3 border-t border-white/10 flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

