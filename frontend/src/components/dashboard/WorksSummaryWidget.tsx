"use client";

import { useRouter } from "next/navigation";
import { type Project } from "@lib/api";

interface WorksSummaryWidgetProps {
  projects: Project[];
  loading?: boolean;
}

export function WorksSummaryWidget({
  projects,
  loading
}: WorksSummaryWidgetProps) {
  const router = useRouter();

  if (loading) {
    return (
      <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-6">
        <div className="h-32 flex items-center justify-center text-white/60">
          Cargando...
        </div>
      </div>
    );
  }

  // Mostrar proyectos con formato "Nombre: estado"
  const displayedProjects = projects.slice(0, 2);

  return (
    <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-[15.3px] relative w-[186px] h-[154px]">
      <div className="flex items-center justify-between mb-[30px]">
        <h3 className="text-[24px] font-bold text-white font-satoshi">Obras</h3>
        <button
          onClick={() => router.push("/projects")}
          className="w-[34.38px] h-[34.38px] rounded-full bg-muros-orange flex items-center justify-center hover:bg-orange-500 transition-colors"
          aria-label="Ver más obras"
          title="Ver más obras"
        >
          <svg
            className="w-[13px] h-[13px] text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M7 17l10-10M17 7H7m10 0v10"
            />
          </svg>
        </button>
      </div>
      <div className="space-y-[30px]">
        {displayedProjects.length > 0 ? (
          displayedProjects.map((project) => {
            const estadoMap: Record<string, string> = {
              activa: "activo",
              pausada: "pausada",
              finalizada: "finalizada"
            };
            const estadoTexto = estadoMap[project.estado] || project.estado;
            return (
              <div key={project._id} className="text-[18px] font-medium text-white font-satoshi">
                {project.nombre}: {estadoTexto}
              </div>
            );
          })
        ) : (
          <div className="text-sm text-white/60 text-center py-2">
            No hay obras registradas
          </div>
        )}
      </div>
    </div>
  );
}
