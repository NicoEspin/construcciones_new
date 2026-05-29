"use client";

import { useState, useEffect, useRef } from "react";
import { PrivateShell } from "@components/layout/PrivateShell";
import { CustomSelect } from "@components/ui";
import { getProjects, generateReport, type Project } from "@lib/api";
import { useAuthStore } from "@store/authStore";
import { useSystemSettings } from "../../hooks/useSystemSettings";

export default function ReportsPage() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportType, setExportType] = useState<"general" | "obra" | null>(null);
  const [selectedObraId, setSelectedObraId] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [format, setFormat] = useState<"csv" | "pdf">("pdf");

  const { systemSettings } = useSystemSettings();
  const appliedDefaultFormat = useRef(false);

  // Aplicar formato por defecto del sistema (solo una vez cuando cargan las config)
  useEffect(() => {
    if (systemSettings?.defaultReportFormat && !appliedDefaultFormat.current) {
      appliedDefaultFormat.current = true;
      setFormat(systemSettings.defaultReportFormat);
    }
  }, [systemSettings?.defaultReportFormat]);

  // Cargar proyectos al montar
  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const res = await getProjects({ limit: 100 });
      if (res.success) {
        setProjects(res.data || []);
      }
    } catch (err) {
      console.error("Error loading projects:", err);
    }
  }

  async function handleExport() {
    if (!exportType) return;

    setLoading(true);
    setError(null);

    try {
      const response = await generateReport(
        exportType,
        format,
        exportType === "obra" ? selectedObraId || undefined : undefined
      );

      // Obtener el nombre del archivo del header Content-Disposition si está disponible
      let fileName = '';
      if (format === "pdf") {
        const dateStr = new Date().toISOString().split("T")[0];
        if (exportType === "general") {
          fileName = `MUROS-Reporte-Gastos-Generales-${dateStr}.pdf`;
        } else {
          const selectedProject = projects.find(p => p._id === selectedObraId);
          if (selectedProject) {
            const projectName = (selectedProject.nombre || 'Obra').replace(/[^a-z0-9\s]/gi, '').replace(/\s+/g, '-');
            const clientName = selectedProject.cliente ? `-${selectedProject.cliente.replace(/[^a-z0-9\s]/gi, '').replace(/\s+/g, '-')}` : '';
            fileName = `MUROS-Reporte-Gastos-${projectName}${clientName}-${dateStr}.pdf`;
          } else {
            fileName = `MUROS-Reporte-Gastos-Obra-${dateStr}.pdf`;
          }
        }
      } else {
        const dateStr = new Date().toISOString().split("T")[0];
        fileName = exportType === "general" 
          ? `MUROS-Gastos-Generales-${dateStr}.csv`
          : `MUROS-Gastos-Obra-${dateStr}.csv`;
      }

      // Crear y descargar archivo
      let blob: Blob;
      if (format === "pdf") {
        // Asegurar que la respuesta sea un Blob
        if (response instanceof Blob) {
          blob = response;
        } else if (response instanceof ArrayBuffer) {
          blob = new Blob([response], { type: "application/pdf" });
        } else {
          // Si es texto, intentar convertir
          blob = new Blob([response], { type: "application/pdf" });
        }
      } else {
        blob = new Blob([response], { type: "text/csv;charset=utf-8;" });
      }
      
      // Crear URL del blob
      const url = window.URL.createObjectURL(blob);
      
      // Crear elemento de descarga
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.style.display = "none";
      
      // Agregar al DOM, hacer click y remover
      document.body.appendChild(link);
      link.click();
      
      // Limpiar después de un breve delay
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);

      setLoading(false);
    } catch (err: any) {
      console.error('Error al exportar:', err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al exportar gastos"
      );
      setLoading(false);
    }
  }

  return (
    <PrivateShell>
      <div className="space-y-4 pb-6 pt-4">
        <div>
          <h1 className="text-lg font-semibold text-white mb-1">
            Reportes
          </h1>
          <p className="text-sm md:text-xs text-white/70">
            Exportá tus gastos en formato PDF o CSV para compartir o analizar
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 p-4 md:p-3 space-y-4 shadow-[0_18px_60px_rgba(0,0,0,0.55)]">
          <div>
            <label className="block text-sm md:text-xs font-medium text-white mb-2">
              Tipo de exportación
            </label>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setExportType("general");
                  setSelectedObraId(null);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl border transition backdrop-blur-sm ${
                  exportType === "general"
                    ? "border-muros-orange/70 bg-muros-orange/20 shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
                    : "border-white/15 hover:border-white/30 bg-black/20"
                }`}
              >
                <p className="text-sm md:text-xs font-medium text-white">
                  Gastos Generales
                </p>
                <p className="text-sm text-white/70 mt-1">
                  Todos los gastos sin asociar a una obra
                </p>
              </button>

              <button
                onClick={() => setExportType("obra")}
                className={`w-full text-left px-4 py-3 rounded-xl border transition ${
                  exportType === "obra"
                    ? "border-muros-orange bg-muros-orange/5"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <p className="text-sm md:text-xs font-medium text-slate-900 text-white">
                  Gastos por Obra
                </p>
                <p className="text-sm text-slate-500 mt-1 text-white/70">
                  Gastos asociados a una obra específica
                </p>
              </button>
            </div>
          </div>

          {exportType === "obra" && (
            <div>
              <label className="block text-sm md:text-xs font-medium text-white mb-2">
                Seleccionar Obra
              </label>
              <CustomSelect
                value={selectedObraId || ""}
                onChange={(v) => setSelectedObraId(v || null)}
                options={[
                  { value: "", label: "Selecciona una obra" },
                  ...projects.map((p) => ({ value: p._id, label: p.nombre })),
                ]}
                placeholder="Seleccionar obra"
              />
            </div>
          )}

          {/* Selector de formato */}
          <div>
            <label className="block text-sm md:text-xs font-medium text-white mb-2">
              Formato de exportación
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setFormat("pdf")}
                className={`px-4 py-3 rounded-xl border transition backdrop-blur-sm ${
                  format === "pdf"
                    ? "border-muros-orange/70 bg-muros-orange/20 text-white font-semibold shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
                    : "border-white/15 hover:border-white/30 text-white/80 bg-black/20"
                }`}
              >
                <p className="text-sm md:text-xs">PDF</p>
                <p className="text-sm text-white/70 mt-1">
                  Documento profesional
                </p>
              </button>
              <button
                onClick={() => setFormat("csv")}
                className={`px-4 py-3 rounded-xl border transition backdrop-blur-sm ${
                  format === "csv"
                    ? "border-muros-orange/70 bg-muros-orange/20 text-white font-semibold shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
                    : "border-white/15 hover:border-white/30 text-white/80 bg-black/20"
                }`}
              >
                <p className="text-sm md:text-xs">CSV</p>
                <p className="text-sm text-white/70 mt-1">
                  Hoja de cálculo
                </p>
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-400/40 rounded-xl px-4 py-3">
              <p className="text-sm md:text-xs text-red-100">{error}</p>
            </div>
          )}

          {isAdmin ? (
            <button
              onClick={handleExport}
              disabled={loading || !exportType || (exportType === "obra" && !selectedObraId)}
              className="w-full rounded-full bg-muros-orange text-white font-semibold py-3 px-6 text-base hover:bg-orange-500 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
            >
              {loading ? "Exportando..." : `Exportar ${format.toUpperCase()}`}
            </button>
          ) : (
            <div className="bg-yellow-500/10 border border-yellow-400/40 rounded-xl px-4 py-3">
              <p className="text-sm text-yellow-100">
                <strong>Acceso restringido:</strong> Solo los administradores pueden exportar reportes.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-4 md:p-3">
          <p className="text-sm text-white/75">
            <strong className="font-semibold text-white">Nota:</strong> Los reportes PDF incluyen diseño profesional con logo de la empresa, 
            resumen estadístico y tabla detallada de gastos. Los reportes CSV son ideales para análisis 
            en hojas de cálculo.
          </p>
        </div>
      </div>
    </PrivateShell>
  );
}

