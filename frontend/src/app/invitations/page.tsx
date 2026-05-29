"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  sendInvitationApi, 
  listInvitationsApi, 
  revokeInvitationApi,
  deleteInvitationApi,
  type Invitation 
} from "@lib/api";
import { useAuthStore } from "@store/authStore";
import { PrivateShell } from "@components/layout/PrivateShell";
import { Input } from "@components/ui";

export default function InvitationsPage() {
  const router = useRouter();
  const { user, isHydrated } = useAuthStore();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [invitationLink, setInvitationLink] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [filterEstado, setFilterEstado] = useState<string>("");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  });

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
      loadInvitations();
    }
  }, [isHydrated, user, filterEstado, pagination.page]);

  async function loadInvitations() {
    try {
      setLoading(true);
      const res = await listInvitationsApi({
        estado: filterEstado || undefined,
        page: pagination.page,
        limit: pagination.limit
      });
      
      if (res.success) {
        // Asegurar que invitations sea un array
        const invitationsData = res.data?.invitations || res.data || [];
        const invitationsArray = Array.isArray(invitationsData) ? invitationsData : [];
        
        setInvitations(invitationsArray);
        setPagination(res.data?.pagination || {
          page: 1,
          limit: 20,
          total: invitationsArray.length,
          pages: 1
        });
      } else {
        // Si no hay success, intentar usar res.data directamente
        const invitationsData = res.data?.invitations || res.data || [];
        const invitationsArray = Array.isArray(invitationsData) ? invitationsData : [];
        setInvitations(invitationsArray);
      }
    } catch (err: any) {
      setError("Error al cargar invitaciones");
      console.error("Error loading invitations:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendInvitation(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setInvitationLink(null);
    setSending(true);

    try {
      const res = await sendInvitationApi(email, nombre || undefined);
      if (res.success) {
        setSuccess("Invitación enviada exitosamente");
        setEmail("");
        setNombre("");
        setShowForm(false);
        loadInvitations();
        if (res.data?.link) {
          setInvitationLink(res.data.link);
        }
      } else {
        throw new Error(res.message || "Error al enviar invitación");
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || "Error al enviar invitación";
      setError(errorMessage);
    } finally {
      setSending(false);
    }
  }

  function copyInvitationLink() {
    if (!invitationLink) return;
    navigator.clipboard.writeText(invitationLink);
    setSuccess("Link copiado. Abrí el link en otra pestaña o ventana de incógnito para completar el registro.");
    setInvitationLink(null);
  }

  function copyLinkToClipboard(link: string) {
    navigator.clipboard.writeText(link);
    setSuccess("Link copiado. Abrí el link en otra pestaña o ventana de incógnito para completar el registro.");
  }

  async function handleRevoke(id: string) {
    if (!confirm("¿Estás seguro de revocar esta invitación?")) {
      return;
    }

    try {
      const res = await revokeInvitationApi(id);
      if (res.success) {
        setSuccess("Invitación revocada exitosamente");
        loadInvitations();
      }
    } catch (err: any) {
      setError("Error al revocar invitación");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar esta invitación? Esta acción no se puede deshacer.")) {
      return;
    }

    try {
      const res = await deleteInvitationApi(id);
      if (res.success) {
        setSuccess("Invitación eliminada exitosamente");
        loadInvitations();
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "Error al eliminar invitación";
      setError(errorMessage);
    }
  }

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pending':
        return 'bg-yellow-500/30 text-yellow-200';
      case 'accepted':
        return 'bg-green-500/30 text-green-200';
      case 'expired':
        return 'bg-red-500/30 text-red-200';
      case 'revoked':
        return 'bg-white/20 text-white/80';
      default:
        return 'bg-white/20 text-white/80';
    }
  };

  const getEstadoLabel = (estado: string) => {
    switch (estado) {
      case 'pending':
        return 'Pendiente';
      case 'accepted':
        return 'Aceptada';
      case 'expired':
        return 'Expirada';
      case 'revoked':
        return 'Revocada';
      default:
        return estado;
    }
  };

  // Mostrar loading mientras se hidrata el store
  if (!isHydrated) {
    return (
      <PrivateShell>
        <div className="flex items-center justify-center py-12">
          <p className="text-base text-white/70">Cargando...</p>
        </div>
      </PrivateShell>
    );
  }

  // Si no es admin, mostrar nada (ya se redirigió en useEffect)
  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <PrivateShell>
      <div className="space-y-6 pt-4">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-4">
          <h1 className="text-2xl font-bold text-white">Invitaciones</h1>
          <p className="text-sm text-white/70 mt-1">
            Gestiona las invitaciones para nuevos usuarios
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setError(null);
            setSuccess(null);
            setInvitationLink(null);
            if (!showForm) {
              setEmail("");
              setNombre("");
            }
          }}
          className="w-full md:w-auto rounded-full bg-muros-orange text-white text-base font-semibold px-6 py-3 shadow-sm hover:bg-orange-500 transition"
        >
          {showForm ? "Cancelar" : "+ Nueva Invitación"}
        </button>
      </div>

      {/* Mensajes y link de registro (desarrollo) - visibles fuera del modal */}
      {error && (
        <div className="rounded-xl bg-red-500/20 border border-red-500/30 px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-sm text-red-200">{error}</p>
          <button type="button" onClick={() => setError(null)} className="text-red-300 hover:text-white text-sm font-medium">Cerrar</button>
        </div>
      )}
      {success && !invitationLink && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-500/30 px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-sm text-emerald-200">{success}</p>
          <button type="button" onClick={() => setSuccess(null)} className="text-emerald-300 hover:text-white text-sm font-medium">Cerrar</button>
        </div>
      )}
      {invitationLink && (
        <div className="rounded-xl bg-amber-500/20 border border-amber-500/30 px-4 py-3 space-y-2">
          <p className="text-sm text-amber-200 font-medium">Modo desarrollo: link para aceptar la invitación (el correo es ficticio)</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              readOnly
              value={invitationLink}
              className="flex-1 rounded-lg bg-black/30 border border-white/20 text-white text-sm px-3 py-2 font-mono truncate"
            />
            <button
              type="button"
              onClick={copyInvitationLink}
              className="rounded-lg bg-muros-orange text-white text-sm font-semibold px-4 py-2 hover:bg-orange-500 transition whitespace-nowrap"
            >
              Copiar link
            </button>
          </div>
          <p className="text-xs text-amber-200/80">Abrí el link en otra pestaña o en ventana de incógnito para completar el registro.</p>
        </div>
      )}

      {/* Modal crear invitación */}
      {showForm && (
        <>
          <div
            className="fixed inset-0 bg-black/60 z-[100]"
            onClick={() => {
              setShowForm(false);
              setEmail("");
              setNombre("");
              setError(null);
              setSuccess(null);
            }}
          />
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="muros-modal-panel bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">
                  Enviar Nueva Invitación
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEmail("");
                    setNombre("");
                    setError(null);
                    setSuccess(null);
                  }}
                  className="text-white/70 text-xl hover:text-white"
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleSendInvitation} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Email <span className="text-red-300">*</span>
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@ejemplo.com"
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Nombre (opcional)
                  </label>
                  <Input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Nombre del usuario"
                  />
                </div>
            {error && (
              <p className="text-sm text-red-300 bg-red-500/20 border border-red-500/30 rounded-xl px-4 py-3">
                {error}
              </p>
            )}
            {success && (
              <p className="text-sm text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 rounded-xl px-4 py-3">
                {success}
              </p>
            )}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEmail("");
                      setNombre("");
                      setError(null);
                      setSuccess(null);
                    }}
                    className="flex-1 rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm text-white py-3 px-4 text-base font-medium hover:bg-white/20 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex-1 rounded-xl bg-muros-orange text-white py-3 px-4 text-base font-semibold hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
                  >
                    {sending ? "Enviando..." : "Enviar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Filtros */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setFilterEstado("")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            filterEstado === ""
              ? "bg-muros-orange text-white"
              : "bg-white/15 backdrop-blur-lg text-white/90"
          }`}
        >
          Todas
        </button>
        <button
          onClick={() => setFilterEstado("pending")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            filterEstado === "pending"
              ? "bg-muros-orange text-white"
              : "bg-white/15 backdrop-blur-lg text-white/90"
          }`}
        >
          Pendientes
        </button>
        <button
          onClick={() => setFilterEstado("accepted")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            filterEstado === "accepted"
              ? "bg-muros-orange text-white"
              : "bg-white/15 backdrop-blur-lg text-white/90"
          }`}
        >
          Aceptadas
        </button>
        <button
          onClick={() => setFilterEstado("expired")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
            filterEstado === "expired"
              ? "bg-muros-orange text-white"
              : "bg-white/15 backdrop-blur-lg text-white/90"
          }`}
        >
          Expiradas
        </button>
      </div>

      {/* Lista de invitaciones - Sin card, solo divisores */}
      {loading ? (
        <div className="p-8 text-center text-white/70 text-base">
          Cargando invitaciones...
        </div>
      ) : invitations.length === 0 ? (
        <div className="p-8 text-center text-white/70 text-base">
          No hay invitaciones {filterEstado ? `con estado "${getEstadoLabel(filterEstado)}"` : ""}
        </div>
      ) : (
        <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg overflow-hidden">
          {/* Vista mobile: Lista vertical sin card */}
          <div className="md:hidden divide-y divide-white/10">
            {invitations.map((inv) => (
              <div key={inv.id} className="py-4 px-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-medium text-white truncate">{inv.email}</p>
                    {inv.nombre && (
                      <p className="text-sm text-white/80 mt-0.5">
                        <span className="font-medium">Nombre:</span> {inv.nombre}
                      </p>
                    )}
                    <div className="mt-1.5 space-y-0.5">
                      <p className="text-sm text-white/70">
                        <span className="font-medium">Invitado por:</span> {inv.invitadoPor?.nombre || inv.invitadoPor?.email || "-"}
                      </p>
                      <p className="text-sm text-white/70">
                        <span className="font-medium">Fecha:</span> {new Date(inv.createdAt).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${getEstadoColor(
                        inv.estado
                      )}`}
                    >
                      {getEstadoLabel(inv.estado)}
                    </span>
                    <div className="flex flex-col gap-2">
                      {inv.estado === 'pending' && inv.link && (
                        <button
                          onClick={() => copyLinkToClipboard(inv.link!)}
                          className="rounded-full border border-muros-orange/50 bg-muros-orange/20 text-muros-orange text-sm font-medium px-4 py-1.5 hover:bg-muros-orange/30 transition"
                        >
                          Copiar link
                        </button>
                      )}
                      {inv.estado === 'pending' && (
                        <button
                          onClick={() => handleRevoke(inv.id)}
                          className="rounded-full border border-red-500/30 bg-red-500/20 text-red-300 text-sm font-medium px-4 py-1.5 hover:bg-red-500/30 transition"
                        >
                          Revocar
                        </button>
                      )}
                      {(inv.estado === 'revoked' || inv.estado === 'expired') && (
                        <button
                          onClick={() => handleDelete(inv.id)}
                          className="rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-white text-sm font-medium px-4 py-1.5 hover:bg-white/20 transition"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Vista desktop: Lista vertical sin card */}
          <div className="hidden md:block divide-y divide-white/10">
            {invitations.map((inv) => (
              <div key={inv.id} className="py-4 px-4 hover:bg-white/10 transition">
                <div className="grid grid-cols-6 gap-4 items-center">
                    <div className="col-span-2">
                      <p className="text-base font-medium text-white">{inv.email}</p>
                      {inv.nombre && (
                        <p className="text-sm text-white/80 mt-0.5">
                          <span className="font-medium">Nombre:</span> {inv.nombre}
                        </p>
                      )}
                    </div>
                  <div>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-sm font-medium ${getEstadoColor(
                        inv.estado
                      )}`}
                    >
                      {getEstadoLabel(inv.estado)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">
                      {inv.invitadoPor?.nombre || inv.invitadoPor?.email || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-white/70">
                      {new Date(inv.createdAt).toLocaleDateString('es-AR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex flex-col gap-2 items-end">
                      {inv.estado === 'pending' && inv.link && (
                        <button
                          onClick={() => copyLinkToClipboard(inv.link!)}
                          className="text-muros-orange hover:text-orange-400 text-sm font-medium"
                        >
                          Copiar link
                        </button>
                      )}
                      {inv.estado === 'pending' && (
                        <button
                          onClick={() => handleRevoke(inv.id)}
                          className="text-red-300 hover:text-red-200 text-sm font-medium"
                        >
                          Revocar
                        </button>
                      )}
                      {(inv.estado === 'revoked' || inv.estado === 'expired') && (
                        <button
                          onClick={() => handleDelete(inv.id)}
                          className="text-white/70 hover:text-white text-sm font-medium"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Paginación */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-white/70">
            Página {pagination.page} de {pagination.pages} ({pagination.total} total)
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              disabled={pagination.page === 1}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-white/10 backdrop-blur-sm border border-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20"
            >
              Anterior
            </button>
            <button
              onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              disabled={pagination.page === pagination.pages}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-white/10 backdrop-blur-sm border border-white/20 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
      </div>
    </PrivateShell>
  );
}

