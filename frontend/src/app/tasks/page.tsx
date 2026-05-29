"use client";

import React, { useEffect, useState, FormEvent } from "react";
import { PrivateShell } from "@components/layout/PrivateShell";
import { Input, DatePicker, CustomSelect } from "@components/ui";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
  getProjects,
  type Task,
  type Project,
} from "@lib/api";
import { useAuthStore } from "@store/authStore";

export default function TasksPage() {
  const { isHydrated, token } = useAuthStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    dueDate: "",
    relatedProject: "",
  });

  useEffect(() => {
    if (!isHydrated || !token) return;
    void loadTasks();
    void loadProjects();
  }, [isHydrated, token, filter]);

  async function loadTasks() {
    try {
      setLoading(true);
      const res = await getTasks(filter);
      if (res.success && res.data) {
        setTasks(res.data);
      }
    } catch (error) {
      console.error("Error al cargar tareas:", error);
    } finally {
      setLoading(false);
    }
  }

  async function loadProjects() {
    try {
      const res = await getProjects({ limit: 100 });
      if (res.success && res.data) {
        setProjects(res.data);
      }
    } catch (error) {
      console.error("Error al cargar obras:", error);
    }
  }

  function openCreateModal() {
    setFormData({ title: "", dueDate: "", relatedProject: "" });
    setEditingTask(null);
    setShowCreateModal(true);
  }

  function openEditModal(task: Task) {
    setFormData({
      title: task.title,
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : "",
      relatedProject: task.relatedProject?._id || "",
    });
    setEditingTask(task);
    setShowCreateModal(true);
  }

  function closeModal() {
    setShowCreateModal(false);
    setEditingTask(null);
    setFormData({ title: "", dueDate: "", relatedProject: "" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      if (editingTask) {
        const res = await updateTask(editingTask._id, {
          title: formData.title.trim(),
          dueDate: formData.dueDate || null,
          relatedProject: formData.relatedProject || null,
        });
        if (res.success) {
          await loadTasks();
          closeModal();
          window.dispatchEvent(new Event("task-updated"));
        }
      } else {
        const res = await createTask({
          title: formData.title.trim(),
          dueDate: formData.dueDate || null,
          relatedProject: formData.relatedProject || null,
        });
        if (res.success) {
          await loadTasks();
          closeModal();
          window.dispatchEvent(new Event("task-updated"));
        }
      }
    } catch (error) {
      console.error("Error al guardar tarea:", error);
    }
  }

  async function handleToggle(taskId: string) {
    try {
      const res = await toggleTask(taskId);
      if (res.success) {
        await loadTasks();
        window.dispatchEvent(new Event("task-updated"));
      }
    } catch (error) {
      console.error("Error al cambiar estado:", error);
    }
  }

  async function handleDelete(taskId: string) {
    if (!confirm("¿Estás seguro de eliminar esta tarea?")) return;

    try {
      const res = await deleteTask(taskId);
      if (res.success) {
        await loadTasks();
        window.dispatchEvent(new Event("task-updated"));
      }
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
    }
  }

  if (!isHydrated) {
    return (
      <PrivateShell>
        <div className="text-center py-8 text-white/70">Cargando...</div>
      </PrivateShell>
    );
  }

  return (
    <PrivateShell>
      <div className="pb-6 pt-4 px-2 md:px-0">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-2 gap-3">
            <div>
              <h1 className="text-lg md:text-xl font-semibold text-white -ml-2 md:ml-0">
                Tareas
              </h1>
              <p className="text-[14px] text-white/60 mt-1">
                Organiza tus pendientes diarios y los de cada obra en un solo
                lugar.
              </p>
            </div>
            <button
              onClick={openCreateModal}
              className="self-end md:self-auto rounded-full bg-muros-orange text-white px-5 py-2.5 text-sm font-semibold hover:bg-orange-500 transition flex items-center gap-2"
            >
              <svg
                className="w-[18px] h-[18px]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Nueva
            </button>
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-2">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filter === "all"
                  ? "bg-muros-orange text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilter("pending")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filter === "pending"
                  ? "bg-muros-orange text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Pendientes
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filter === "completed"
                  ? "bg-muros-orange text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Completadas
            </button>
          </div>

          {/* Lista de tareas */}
          {loading ? (
            <div className="text-center py-8 text-white/60 text-sm">
              Cargando tareas...
            </div>
          ) : tasks.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="w-16 h-16 text-white/20 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
              <p className="text-sm text-white/60">
                {filter === "all"
                  ? "No hay tareas"
                  : filter === "pending"
                  ? "No hay tareas pendientes"
                  : "No hay tareas completadas"}
              </p>
            </div>
          ) : (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-lg border border-white/10">
              <div className="divide-y divide-white/10">
                {tasks.map((task) => (
                  <div
                    key={task._id}
                    className="flex items-start gap-3 md:gap-4 px-4 md:px-5 py-3 md:py-3.5 hover:bg-white/5 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggle(task._id)}
                      className="mt-0.5 w-4 h-4 rounded border-white/30 bg-white/10 text-muros-orange focus:ring-muros-orange focus:ring-offset-0 cursor-pointer flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm md:text-base ${
                          task.completed
                            ? "line-through text-white/50"
                            : "text-white"
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                        {task.dueDate && (
                          <span className="text-[11px] md:text-xs text-white/60">
                            📅{" "}
                            {new Date(task.dueDate).toLocaleDateString(
                              "es-AR",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </span>
                        )}
                        {task.relatedProject && (
                          <span className="text-[11px] md:text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/80">
                            {task.relatedProject.nombre}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
                      <button
                        onClick={() => openEditModal(task)}
                        className="p-1.5 md:p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition"
                        aria-label="Editar tarea"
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
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(task._id)}
                        className="p-1.5 md:p-2 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                        aria-label="Eliminar tarea"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal crear/editar */}
          {showCreateModal && (
            <>
              <div
                className="fixed inset-0 bg-black/60 z-[100]"
                onClick={closeModal}
              />
              <div
                className="fixed inset-0 z-[110] flex items-center justify-center p-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="muros-modal-panel bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg w-full max-w-md p-6">
                  <h2 className="text-lg font-semibold text-white mb-4">
                    {editingTask ? "Editar Tarea" : "Nueva Tarea"}
                  </h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Título *
                      </label>
                      <Input
                        type="text"
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                        placeholder="Ej: Pago sueldos"
                        required
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Fecha de vencimiento
                      </label>
                      <DatePicker
                        value={formData.dueDate}
                        onChange={(dueDate) =>
                          setFormData({ ...formData, dueDate })
                        }
                        placeholder="Sin vencimiento"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Obra relacionada
                      </label>
                      <CustomSelect
                        value={formData.relatedProject}
                        onChange={(v) => setFormData({ ...formData, relatedProject: v })}
                        options={[
                          { value: "", label: "Ninguna" },
                          ...projects.map((p) => ({ value: p._id, label: p.nombre })),
                        ]}
                        placeholder="Seleccionar obra"
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={closeModal}
                        className="flex-1 rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm text-white py-3 px-4 text-base font-medium hover:bg-white/20 transition"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="flex-1 rounded-xl bg-muros-orange text白 py-3 px-4 text-base font-semibold hover:bg-orange-500 transition"
                      >
                        {editingTask ? "Guardar" : "Crear"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </PrivateShell>
  );
}