"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PrivateShell } from "@components/layout/PrivateShell";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  type Project,
  type CreateProjectPayload
} from "@lib/api";
import { EditIcon, DeleteIcon } from "@components/icons";
import { Input, CustomSelect } from "@components/ui";
import { useAuthStore } from "@store/authStore";

export default function ProjectsPage() {
  const router = useRouter();
  const { user, token, isHydrated } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [filter, setFilter] = useState<"all" | "activa" | "finalizada">("all");

  const [formData, setFormData] = useState<CreateProjectPayload>({
    nombre: "",
    cliente: "",
    direccion: "",
    estado: "activa"
  });

  useEffect(() => {
    // Solo cargar proyectos cuando isHydrated=true Y token existe
    if (!isHydrated || !token) {
      // console.log("[Projects] Esperando hydrate() o token - No cargando proyectos");
      return;
    }
    
    // console.log("[Projects] isHydrated=true y token disponible - Cargando proyectos");
    loadProjects();
  }, [filter, isHydrated, token]);

  async function loadProjects() {
    setLoading(true);
    setError(null);
    try {
      const res = await getProjects({
        estado: filter === "all" ? undefined : filter
      });
      if (!res.success) throw new Error(res.message);
      setProjects(res.data || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al cargar obras"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editing) {
        await updateProject(editing._id, formData);
      } else {
        await createProject(formData);
      }
      setShowForm(false);
      setEditing(null);
      setFormData({ nombre: "", cliente: "", direccion: "", estado: "activa" });
      loadProjects();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al guardar obra"
      );
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar esta obra?")) return;
    try {
      await deleteProject(id);
      loadProjects();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al eliminar obra"
      );
    }
  }

  function startEdit(project: Project) {
    setEditing(project);
    setFormData({
      nombre: project.nombre,
      cliente: project.cliente || "",
      direccion: project.direccion || "",
      estado: project.estado
    });
    setShowForm(true);
  }

  return (
    <PrivateShell>
      <div className="space-y-4 pb-6 pt-4">
        {/* Filtros */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              filter === "all"
                ? "bg-muros-orange text-white"
                : "bg-white/15 backdrop-blur-lg text-white/90"
            }`}
          >
            Todas
          </button>
          <button
            onClick={() => setFilter("activa")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              filter === "activa"
                ? "bg-muros-orange text-white"
                : "bg-white/15 backdrop-blur-lg text-white/90"
            }`}
          >
            Activas
          </button>
          <button
            onClick={() => setFilter("finalizada")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
              filter === "finalizada"
                ? "bg-muros-orange text-white"
                : "bg-white/15 backdrop-blur-lg text-white/90"
            }`}
          >
            Finalizadas
          </button>
        </div>

        {/* Botón crear */}
        {!showForm && (
          <button
            onClick={() => {
              setEditing(null);
              setFormData({
                nombre: "",
                cliente: "",
                direccion: "",
                estado: "activa"
              });
              setShowForm(true);
            }}
            className="w-full rounded-full bg-muros-orange text-white text-center font-semibold py-3.5 text-base shadow-sm hover:bg-orange-500 transition"
          >
            + Nueva Obra
          </button>
        )}

        {/* Modal crear/editar */}
        {showForm && (
          <>
            <div
              className="fixed inset-0 bg-black/60 z-[100]"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
                setFormData({ nombre: "", cliente: "", direccion: "", estado: "activa" });
              }}
            />
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="muros-modal-panel bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg w-full max-w-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white">
                    {editing ? "Editar Obra" : "Nueva Obra"}
                  </h2>
                  <button
                    onClick={() => {
                      setShowForm(false);
                      setEditing(null);
                      setFormData({ nombre: "", cliente: "", direccion: "", estado: "activa" });
                    }}
                    className="text-white/70 text-xl hover:text-white"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Nombre *
                    </label>
                    <Input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) =>
                        setFormData({ ...formData, nombre: e.target.value })
                      }
                      required
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Cliente
                    </label>
                    <Input
                      type="text"
                      value={formData.cliente}
                      onChange={(e) =>
                        setFormData({ ...formData, cliente: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Dirección
                    </label>
                    <Input
                      type="text"
                      value={formData.direccion}
                      onChange={(e) =>
                        setFormData({ ...formData, direccion: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Estado
                    </label>
                    <CustomSelect
                      value={formData.estado}
                      onChange={(v) => setFormData({ ...formData, estado: v as "activa" | "finalizada" })}
                      options={[
                        { value: "activa", label: "Activa" },
                        { value: "finalizada", label: "Finalizada" },
                      ]}
                      placeholder="Estado"
                    />
                  </div>

                  {error && (
                    <p className="text-sm text-red-300 bg-red-500/20 border border-red-500/30 rounded-xl px-4 py-3">
                      {error}
                    </p>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditing(null);
                        setFormData({ nombre: "", cliente: "", direccion: "", estado: "activa" });
                      }}
                      className="flex-1 rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm text-white py-3 px-4 text-base font-medium hover:bg-white/20 transition"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-muros-orange text-white py-3 px-4 text-base font-semibold hover:bg-orange-500 transition"
                    >
                      {editing ? "Guardar" : "Crear"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* Lista de obras */}
        {loading ? (
          <div className="text-center py-8 text-white/70 text-base md:text-sm">
            Cargando...
          </div>
        ) : error && !showForm ? (
          <div className="text-center py-8 text-red-300 text-base md:text-sm">
            {error}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-8 text-white/60 text-base md:text-sm">
            No hay obras registradas
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <div
                key={project._id}
                className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-3 hover:bg-white/20 transition cursor-pointer relative"
                onClick={() => router.push(`/projects/${project._id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-16">
                    <h3 className="text-base md:text-sm font-semibold text-white">
                      {project.nombre}
                    </h3>
                    {project.cliente && (
                      <p className="text-sm text-white/80 mt-1">
                        Cliente: {project.cliente}
                      </p>
                    )}
                    {project.direccion && (
                      <p className="text-sm text-white/70 mt-1">
                        {project.direccion}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          project.estado === "activa"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-white/20 text-white/80"
                        }`}
                      >
                        {project.estado === "activa" ? "Activa" : "Finalizada"}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 ml-2 absolute top-4 right-4" onClick={(e) => e.stopPropagation()}>
                    {/* Solo mostrar botón editar si es admin o si es el creador */}
                    {(isAdmin || (project.creadoPor && project.creadoPor._id === user?.id)) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(project);
                        }}
                        className="text-white/70 hover:text-white p-2"
                        title="Editar"
                      >
                        <EditIcon className="w-5 h-5" />
                      </button>
                    )}
                    {isAdmin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(project._id);
                        }}
                        className="text-red-500 hover:text-red-700 p-2"
                        title="Eliminar"
                      >
                        <DeleteIcon className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="absolute bottom-4 right-4 flex items-center gap-1 text-sm text-white/60">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                  <span>Ver detalles</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PrivateShell>
  );
}

