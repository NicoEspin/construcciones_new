"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProjects, getFinancialSummary, type Project, type FinancialSummary } from "@lib/api";

interface ProjectWithSummary extends Project {
  financialSummary?: FinancialSummary;
}

export function ProjectsWidget() {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectWithSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      setLoading(true);
      // Obtener obras activas
      const res = await getProjects({ estado: "activa", limit: 10 });
      if (res.success && res.data) {
        const projectsWithSummary = await Promise.all(
          res.data.map(async (project: Project) => {
            try {
              const summaryRes = await getFinancialSummary(project._id);
              return {
                ...project,
                financialSummary: summaryRes.success ? summaryRes.data : undefined
              };
            } catch (error) {
              return { ...project, financialSummary: undefined };
            }
          })
        );
        setProjects(projectsWithSummary);
      }
    } catch (error) {
      console.error("Error al cargar obras:", error);
    } finally {
      setLoading(false);
    }
  }

  const calculateBudgetPercentage = (project: ProjectWithSummary): number | null => {
    if (!project.financialSummary) return null;
    const { budgetTotal, actualExpenses } = project.financialSummary;
    if (!budgetTotal || budgetTotal === 0) return null;
    return Math.min((actualExpenses / budgetTotal) * 100, 100);
  };

  const getProgressColor = (percentage: number | null): string => {
    if (percentage === null) return "bg-white/20";
    if (percentage >= 90) return "bg-red-500";
    if (percentage >= 75) return "bg-yellow-500";
    return "bg-emerald-500";
  };

  const getStatusIndicator = (estado: string) => {
    switch (estado) {
      case "activa":
        return "bg-emerald-500";
      case "pausada":
        return "bg-yellow-500";
      case "finalizada":
        return "bg-white/30";
      default:
        return "bg-white/20";
    }
  };

  if (loading) {
    return (
      <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg pt-4 px-4 pb-6 md:pt-6 md:px-6 md:pb-8 h-[230px] md:h-[250px] flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <h3 className="text-lg font-semibold text-white">Obras</h3>
        </div>
        <div className="text-center py-4 text-white/60 text-sm flex-1 flex items-center justify-center">
          Cargando...
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg pt-4 px-4 pb-6 md:pt-6 md:px-6 md:pb-8 h-[230px] md:h-[250px] flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-3 flex-shrink-0">
          <h3 className="text-lg font-semibold text-white">Obras</h3>
          <button
            onClick={() => router.push("/projects")}
            className="group w-8 h-8 rounded-full bg-muros-orange flex items-center justify-center transition hover:bg-orange-500"
            aria-label="Ver todas las obras"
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
          No hay obras activas actualmente
        </div>
      </div>
    );
  }

  const hasMoreProjects = projects.length > 2;
  const displayedProjects = projects.slice(0, 2);
  const remainingCount = projects.length - 2;

  return (
    <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg pt-4 px-4 pb-6 md:pt-6 md:px-6 md:pb-8 h-[230px] md:h-[250px] flex flex-col min-w-0">
      <div className="flex items-center justify-between mb-3 flex-shrink-0">
        <h3 className="text-lg font-semibold text-white">Obras</h3>
        <button
          onClick={() => router.push("/projects")}
          className="group w-8 h-8 rounded-full bg-muros-orange flex items-center justify-center transition hover:bg-orange-500"
          aria-label="Ver todas las obras"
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

      {/* Contenido principal del widget de obras */}
      <div className="flex-1 flex flex-col min-h-0 pb-4">
        <div className="space-y-3">
          {displayedProjects.map((project) => {
            const budgetPercentage = calculateBudgetPercentage(project);
            return (
              <button
                key={project._id}
                onClick={() => router.push(`/projects/${project._id}`)}
                className="w-full text-left hover:bg-white/5 rounded-lg px-1 py-1.5 transition"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${getStatusIndicator(project.estado)}`} />
                  <p className="text-[15px] md:text-sm flex-1 truncate text-white/80 font-medium">
                    {project.nombre}
                  </p>
                </div>
                {budgetPercentage !== null ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] md:text-sm text-white/55">Presupuesto usado</span>
                      <span className="text-[13px] md:text-sm text-white/80 font-medium">
                        {budgetPercentage.toFixed(0)}%
                      </span>
                    </div>
                    <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getProgressColor(budgetPercentage)} transition-all`}
                        style={{ width: `${budgetPercentage}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="text-xs md:text-sm text-white/55">Sin presupuesto definido</div>
                )}
              </button>
            );
          })}
        </div>
        
        {hasMoreProjects && (
          <div className="mt-3 pb-2">
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-[13px] md:text-sm text-white/75 font-medium">
                +{remainingCount} {remainingCount === 1 ? 'obra más' : 'obras más'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
