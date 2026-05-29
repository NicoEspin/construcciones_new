"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getTasks, toggleTask, type Task } from "@lib/api";

export function TasksWidget() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();

    // Escuchar eventos de actualización de tareas
    const handleTaskUpdate = () => {
      loadTasks();
    };
    window.addEventListener('task-updated', handleTaskUpdate);
    
    return () => {
      window.removeEventListener('task-updated', handleTaskUpdate);
    };
  }, []);

  async function loadTasks() {
    try {
      setLoading(true);
      // Obtener todas las tareas (pendientes y completadas), sin límite para saber si hay más
      const res = await getTasks('all');
      if (res.success && res.data) {
        // Ordenar: pendientes primero, luego completadas
        const sortedTasks = [...res.data].sort((a, b) => {
          if (a.completed === b.completed) return 0;
          return a.completed ? 1 : -1;
        });
        setTasks(sortedTasks);
      }
    } catch (error) {
      console.error("Error al cargar tareas:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleTask(taskId: string, currentCompleted: boolean) {
    try {
      const res = await toggleTask(taskId);
      if (res.success) {
        // Recargar tareas para actualizar la lista
        loadTasks();
      }
    } catch (error) {
      console.error("Error al cambiar estado de tarea:", error);
    }
  }

  if (loading) {
    return (
      <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg pt-4 px-4 pb-6 md:pt-6 md:px-6 md:pb-8 h-[230px] md:h-[250px] flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <h3 className="text-lg font-semibold text-white">Tareas</h3>
        </div>
        <div className="text-center py-4 text-white/60 text-sm flex-1 flex items-center justify-center">
          Cargando...
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg pt-4 px-4 pb-6 md:pt-6 md:px-6 md:pb-8 h-[230px] md:h-[250px] flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <h3 className="text-lg font-semibold text-white">Tareas</h3>
          <button
            onClick={() => router.push("/tasks")}
            className="group w-8 h-8 rounded-full bg-muros-orange flex items-center justify-center transition hover:bg-orange-500"
            aria-label="Ver todas las tareas"
          >
            <svg
              className="w-4 h-4 text-white transform transition-transform duration-200 group-hover:rotate-12 group-active:rotate-12"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M7 17L17 7M7 7h10v10"
              />
            </svg>
          </button>
        </div>
        <div className="text-center py-4 text-white/60 text-sm flex-1 flex items-center justify-center">
          No hay tareas
        </div>
      </div>
    );
  }

  const hasMoreTasks = tasks.length > 3;
  // Mostrar 3 tareas cuando hay más, para dejar espacio al indicador
  const displayedTasks = tasks.slice(0, 3);
  const remainingCount = tasks.length - 3;

  return (
    <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg pt-4 px-4 pb-6 md:pt-6 md:px-6 md:pb-8 h-[230px] md:h-[250px] flex flex-col min-w-0">
      <div className="flex items-center justify-between mb-3 flex-shrink-0">
        <h3 className="text-lg font-semibold text-white">Tareas</h3>
        <button
          onClick={() => router.push("/tasks")}
          className="group w-8 h-8 rounded-full bg-muros-orange flex items-center justify-center transition hover:bg-orange-500"
          aria-label="Ver todas las tareas"
        >
          <svg
            className="w-4 h-4 text-white transform transition-transform duration-200 group-hover:rotate-12 group-active:rotate-12"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M7 17L17 7M7 7h10v10"
            />
          </svg>
        </button>
      </div>

      {/* Contenido principal del widget: lista de tareas + indicador */}
      <div className="flex-1 flex flex-col min-h-0 pb-4">
        <div className="space-y-2">
          {displayedTasks.map((task) => (
            <button
              key={task._id}
              onClick={() => router.push("/tasks")}
              className="w-full flex items-center gap-2 text-left hover:bg-white/5 rounded-lg px-1 py-1.5 transition"
            >
              <input
                type="checkbox"
                checked={task.completed}
                onChange={(e) => {
                  e.stopPropagation();
                  handleToggleTask(task._id, task.completed);
                }}
                onClick={(e) => e.stopPropagation()}
                className="w-3.5 h-3.5 rounded border-white/30 bg-white/10 text-muros-orange focus:ring-muros-orange focus:ring-offset-0 cursor-pointer flex-shrink-0"
              />
              <span className={`text-sm flex-shrink-0 ${task.completed ? "text-white/40" : "text-white/80"}`}>•</span>
              <p
                className={`text-sm flex-1 truncate ${
                  task.completed
                    ? "line-through text-white/40"
                    : "text-white/80"
                }`}
              >
                {task.title}
              </p>
            </button>
          ))}
        </div>
        
        {hasMoreTasks && (
          <div className="mt-3 pb-2">
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-xs md:text-sm text-white/70 font-medium">
                +{remainingCount} {remainingCount === 1 ? 'tarea más' : 'tareas más'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
