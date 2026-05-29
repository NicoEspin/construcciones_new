"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  getUsersApi, 
  updateUserRoleApi,
  deleteUserApi,
  type User 
} from "@lib/api";
import { useAuthStore } from "@store/authStore";
import { PrivateShell } from "@components/layout/PrivateShell";
import { CustomSelect } from "@components/ui";

export default function UsersPage() {
  const router = useRouter();
  const { user, isHydrated } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState<string>("");
  const [changingRole, setChangingRole] = useState<string | null>(null);
  const [deletingUser, setDeletingUser] = useState<string | null>(null);

  // Esperar a que el store esté hidratado antes de verificar
  useEffect(() => {
    if (!isHydrated) return;
    
    if (!user) {
      router.replace('/login');
      return;
    }
    
    if (user.role !== 'admin') {
      router.replace('/dashboard');
    }
  }, [user, isHydrated, router]);

  useEffect(() => {
    if (isHydrated && user?.role === 'admin') {
      loadUsers();
    }
  }, [isHydrated, user, filterRole]);

  async function loadUsers() {
    try {
      setLoading(true);
      const res = await getUsersApi();
      
      if (res.success) {
        let filteredUsers = res.data;
        
        // Filtrar por rol si hay filtro
        if (filterRole) {
          filteredUsers = filteredUsers.filter((u: User) => u.role === filterRole);
        }
        
        setUsers(filteredUsers);
      }
    } catch (err: any) {
      setError("Error al cargar usuarios");
    } finally {
      setLoading(false);
    }
  }

  async function handleChangeRole(userId: string, newRole: 'admin' | 'user') {
    if (changingRole || !userId || userId === 'undefined') {
      setError("ID de usuario inválido");
      return;
    }
    
    setError(null);
    setSuccess(null);
    setChangingRole(userId);

    try {
      const res = await updateUserRoleApi(userId, newRole);
      if (res.success) {
        setSuccess(`Rol actualizado a ${newRole === 'admin' ? 'Administrador' : 'Usuario'}`);
        loadUsers();
      } else {
        throw new Error(res.message || "Error al actualizar rol");
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || "Error al actualizar rol";
      setError(errorMessage);
    } finally {
      setChangingRole(null);
    }
  }

  async function handleDeleteUser(userId: string) {
    if (deletingUser) return;
    
    if (!confirm("¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer.")) {
      return;
    }

    setError(null);
    setSuccess(null);
    setDeletingUser(userId);

    try {
      const res = await deleteUserApi(userId);
      if (res.success) {
        setSuccess("Usuario eliminado exitosamente");
        loadUsers();
      } else {
        throw new Error(res.message || "Error al eliminar usuario");
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || "Error al eliminar usuario";
      setError(errorMessage);
    } finally {
      setDeletingUser(null);
    }
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-AR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function formatLastLogin(lastLoginAt: string | null | undefined): string {
    if (!lastLoginAt) return "Nunca";
    const date = new Date(lastLoginAt);
    const formatted = date.toLocaleString('es-AR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false // Argentina: formato 24 hs
    });
    return `${formatted} hs`;
  }

  function getRoleLabel(role: string) {
    return role === 'admin' ? 'Administrador' : 'Usuario';
  }

  function getRoleBadgeColor(role: string) {
    return role === 'admin' 
      ? 'bg-muros-orange/30 text-muros-orange border-muros-orange/40' 
      : 'bg-white/20 text-white/80 border-white/30';
  }

  if (!isHydrated || !user || user.role !== 'admin') {
    return (
      <PrivateShell>
        <div className="min-h-screen flex items-center justify-center">
          <span className="text-sm text-white/70">Cargando...</span>
        </div>
      </PrivateShell>
    );
  }

  return (
    <PrivateShell>
      <div className="pt-4 px-3 pb-6 w-full max-w-[100rem] mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white mb-2">Gestión de Usuarios</h1>
          <p className="text-sm text-white/70">
            Administra los usuarios del sistema y sus roles
          </p>
        </div>

        {/* Mensajes */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-sm text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-sm text-emerald-300">
            {success}
          </div>
        )}

        {/* Filtros */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="w-full sm:max-w-xs">
            <label className="block text-sm font-medium text-white mb-1.5">
              Filtrar por rol
            </label>
            <CustomSelect
              value={filterRole}
              onChange={setFilterRole}
              options={[
                { value: "", label: "Todos los roles" },
                { value: "admin", label: "Administradores" },
                { value: "user", label: "Usuarios" },
              ]}
              placeholder="Filtrar por rol"
            />
          </div>
        </div>

        {/* Lista de usuarios */}
        {loading ? (
          <div className="text-center py-12">
            <span className="text-sm text-white/70">Cargando usuarios...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 border border-white/10 rounded-lg bg-white/5">
            <p className="text-sm text-white/70">No hay usuarios para mostrar</p>
          </div>
        ) : (
          <>
            {/* Listado por bloques: info en vertical para que respire (desktop y móvil) */}
            <div className="divide-y divide-white/10 border border-white/10 rounded-lg bg-white/5 overflow-hidden max-w-4xl">
              {users.map((u) => {
                if (!u.id || u.id === 'undefined') return null;
                const isCurrentUser = u.id === user.id;
                const isFirstAdmin = u.email === 'elrikiido@gmail.com';
                const canChangeRole = !isCurrentUser && !isFirstAdmin;
                const canDelete = !isCurrentUser && !isFirstAdmin;
                const invitadoPorLabel = u.invitadoPor
                  ? (u.invitadoPor.nombre && u.invitadoPor.apellido
                      ? `${u.invitadoPor.nombre} ${u.invitadoPor.apellido}`.trim()
                      : u.invitadoPor.email)
                  : "—";
                return (
                  <div
                    key={u.id}
                    className="px-5 py-4 bg-transparent hover:bg-white/[0.04] transition-colors"
                  >
                    {/* Fila 1: nombre + rol + acciones */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-white">
                          {u.nombre && u.apellido ? `${u.nombre} ${u.apellido}`.trim() : u.nombre || u.email}
                          {isCurrentUser && <span className="ml-2 text-white/50 font-normal text-sm">(Tú)</span>}
                        </h3>
                        <p className="mt-0.5 text-sm text-white/70 break-all">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {canChangeRole ? (
                          <CustomSelect
                            value={u.role}
                            onChange={(v) => handleChangeRole(u.id, v as 'admin' | 'user')}
                            options={[
                              { value: "user", label: "Usuario" },
                              { value: "admin", label: "Administrador" },
                            ]}
                            placeholder="Rol"
                            disabled={changingRole === u.id}
                            className="w-[140px] py-2 text-sm disabled:opacity-50"
                          />
                        ) : (
                          <span className={`px-2.5 py-1 rounded-md text-xs font-medium border ${getRoleBadgeColor(u.role)}`}>
                            {getRoleLabel(u.role)}
                          </span>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            disabled={deletingUser === u.id}
                            className="px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20 rounded-md border border-red-500/30 transition disabled:opacity-50"
                          >
                            {deletingUser === u.id ? "..." : "Eliminar"}
                          </button>
                        )}
                      </div>
                    </div>
                    {/* Meta apilada: invitado, registro, último acceso */}
                    <div className="mt-3 text-sm text-white/70 border-t border-white/5 pt-3 space-y-1">
                      {invitadoPorLabel !== "—" && (
                        <p>Invitado por: {invitadoPorLabel}</p>
                      )}
                      <p>Registro: {formatDate(u.createdAt)}</p>
                      <p>Último acceso: {formatLastLogin(u.lastLoginAt)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </PrivateShell>
  );
}

