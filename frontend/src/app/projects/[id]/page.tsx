"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { PrivateShell } from "@components/layout/PrivateShell";
import { FinancialSummary } from "@components/FinancialSummary";
import { ExpenseTrendChart } from "@components/dashboard/ExpenseTrendChart";
import { Input, CustomSelect } from "@components/ui";
import { getProjectById, getExpenses, updateProject, type Project, type Expense } from "@lib/api";
import { useAuthStore } from "@store/authStore";
import { useSystemSettings } from "../../../hooks/useSystemSettings";

// Obtener inicio de semana (lunes) - misma lógica que en el dashboard
function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

// Label de semana similar al dashboard, adaptado al contexto de la obra
function getWeekLabelForProject(selectedWeek: Date | null): string {
  const now = new Date();
  const baseWeekStart = selectedWeek ? new Date(selectedWeek) : getWeekStart(now);

  const weekStart = getWeekStart(baseWeekStart);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const effectiveEnd = weekEnd > today ? today : weekEnd;

  const options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" };
  const startStr = weekStart.toLocaleDateString("es-AR", options);
  const endStr = effectiveEnd.toLocaleDateString("es-AR", options);

  return `Semana del ${startStr} al ${endStr}`;
}

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const { user, token, isHydrated } = useAuthStore();

  const [project, setProject] = useState<Project | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingExpenses, setLoadingExpenses] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalGastado, setTotalGastado] = useState(0);
  const [timeRange, setTimeRange] = useState<"month" | "week">("month");
  const [selectedWeek, setSelectedWeek] = useState<Date | null>(null);
  
  // Estados para modal de configuración financiera
  const [showFinancialModal, setShowFinancialModal] = useState(false);
  const [financialFormData, setFinancialFormData] = useState({
    currency: "" as "ARS" | "USD" | "",
    budgetTotal: "" as string | number,
    estimatedCost: "" as string | number
  });
  const [savingFinancial, setSavingFinancial] = useState(false);
  const [financialError, setFinancialError] = useState<string | null>(null);
  const [financialSuccess, setFinancialSuccess] = useState(false);
  const [financialSummaryKey, setFinancialSummaryKey] = useState(0); // Para forzar re-render
  const [showAllExpenses, setShowAllExpenses] = useState(false);

  const { systemSettings } = useSystemSettings();

  useEffect(() => {
    // Solo cargar datos cuando el store esté hidratado y haya token
    if (!isHydrated) return;

    if (!token) {
      // Si no hay token, redirigir a login (protección extra en modo desarrollo)
      router.replace("/login");
      return;
    }

    if (id) {
      loadProject();
      loadExpenses();
    }
  }, [id, isHydrated, token, router]);

  // Inicializar la semana seleccionada en la semana actual
  useEffect(() => {
    if (!selectedWeek) {
      setSelectedWeek(getWeekStart(new Date()));
    }
  }, [selectedWeek]);

  async function loadProject() {
    setLoading(true);
    try {
      const res = await getProjectById(id);
      if (!res.success) throw new Error(res.message);
      setProject(res.data);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Error al cargar obra"
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadExpenses() {
    try {
      setLoadingExpenses(true);
      const res = await getExpenses({ obraId: id, limit: 200 });
      if (res.success) {
        const lista = res.data || [];
        setExpenses(lista);
        const total = lista.reduce(
          (sum: number, exp: Expense) => sum + exp.monto,
          0
        );
        setTotalGastado(total);
      }
    } catch (err) {
      console.error("Error loading expenses:", err);
    } finally {
      setLoadingExpenses(false);
    }
  }

  // Fecha mínima de gastos de la obra (para limitar navegación de semanas hacia atrás)
  const earliestExpenseDate = useMemo(() => {
    if (!expenses || expenses.length === 0) return null;
    let min: Date | null = null;
    for (const expense of expenses) {
      if (!expense || !expense.fecha) continue;
      const d = new Date(expense.fecha as any);
      if (isNaN(d.getTime())) continue;
      if (!min || d < min) {
        min = d;
      }
    }
    return min;
  }, [expenses]);

  const today = new Date();

  const canNavigateWeekPrev = useMemo(() => {
    if (!selectedWeek || !earliestExpenseDate) return false;
    const currentStart = getWeekStart(selectedWeek);
    const earliestStart = getWeekStart(earliestExpenseDate);
    return currentStart.getTime() > earliestStart.getTime();
  }, [selectedWeek, earliestExpenseDate]);

  const canNavigateWeekNext = useMemo(() => {
    if (!selectedWeek) return false;
    const currentStart = getWeekStart(selectedWeek);
    const todayStart = getWeekStart(today);
    return currentStart.getTime() < todayStart.getTime();
  }, [selectedWeek, today]);

  function handleWeekNavigation(direction: "prev" | "next") {
    if (!selectedWeek) return;

    const currentStart = getWeekStart(selectedWeek);
    const newDate = new Date(currentStart);
    newDate.setDate(newDate.getDate() + (direction === "prev" ? -7 : 7));
    const newStart = getWeekStart(newDate);

    const todayStart = getWeekStart(today);

    // No permitir semanas en el futuro
    if (direction === "next" && newStart.getTime() > todayStart.getTime()) {
      return;
    }

    // No permitir ir más atrás que el primer gasto de la obra
    if (direction === "prev" && earliestExpenseDate) {
      const earliestStart = getWeekStart(earliestExpenseDate);
      if (newStart.getTime() < earliestStart.getTime()) {
        return;
      }
    }

    setSelectedWeek(newStart);
  }

  // Abrir modal de configuración financiera (moneda por defecto del sistema si la obra no tiene)
  function openFinancialModal() {
    if (project) {
      const defaultCurrency = (project.currency || systemSettings?.defaultCurrency || "") as "ARS" | "USD" | "";
      setFinancialFormData({
        currency: defaultCurrency,
        budgetTotal: project.budgetTotal !== null && project.budgetTotal !== undefined ? project.budgetTotal : "",
        estimatedCost: project.estimatedCost !== null && project.estimatedCost !== undefined ? project.estimatedCost : ""
      });
      setFinancialError(null);
      setFinancialSuccess(false);
      setShowFinancialModal(true);
    }
  }

  // Cerrar modal de configuración financiera
  function closeFinancialModal() {
    setShowFinancialModal(false);
    setFinancialError(null);
    setFinancialSuccess(false);
    setFinancialFormData({
      currency: "",
      budgetTotal: "",
      estimatedCost: ""
    });
  }

  // Guardar configuración financiera
  async function handleSaveFinancial(e: React.FormEvent) {
    e.preventDefault();
    setFinancialError(null);
    setFinancialSuccess(false);
    setSavingFinancial(true);

    try {
      // Validaciones
      if (!financialFormData.currency) {
        setFinancialError("Debes seleccionar una moneda");
        setSavingFinancial(false);
        return;
      }

      const budgetTotal = financialFormData.budgetTotal === "" || financialFormData.budgetTotal === null 
        ? null 
        : parseFloat(String(financialFormData.budgetTotal));
      
      const estimatedCost = financialFormData.estimatedCost === "" || financialFormData.estimatedCost === null 
        ? null 
        : parseFloat(String(financialFormData.estimatedCost));

      if (budgetTotal !== null && (isNaN(budgetTotal) || budgetTotal < 0)) {
        setFinancialError("El presupuesto total debe ser un número mayor o igual a 0");
        setSavingFinancial(false);
        return;
      }

      if (estimatedCost !== null && (isNaN(estimatedCost) || estimatedCost < 0)) {
        setFinancialError("La estimación de gasto debe ser un número mayor o igual a 0");
        setSavingFinancial(false);
        return;
      }

      // Actualizar proyecto
      const res = await updateProject(id, {
        currency: financialFormData.currency as "ARS" | "USD",
        budgetTotal: budgetTotal,
        estimatedCost: estimatedCost
      });

      if (!res.success) {
        throw new Error(res.message || "Error al guardar configuración financiera");
      }

      // Actualizar proyecto local (solo si existe) manteniendo el tipo de Project
      setProject((prev) =>
        prev
          ? {
              ...prev,
              currency: financialFormData.currency as "ARS" | "USD",
              budgetTotal: budgetTotal as number | null,
              estimatedCost: estimatedCost as number | null
            }
          : prev
      );

      // Forzar re-render del FinancialSummary
      setFinancialSummaryKey(prev => prev + 1);

      setFinancialSuccess(true);
      
      // Cerrar modal después de 1.5 segundos
      setTimeout(() => {
        closeFinancialModal();
      }, 1500);

    } catch (err: any) {
      setFinancialError(
        err?.response?.data?.message ||
        err?.message ||
        "Error al guardar configuración financiera"
      );
    } finally {
      setSavingFinancial(false);
    }
  }

  const tipoLabels: Record<string, string> = {
    material: "Material",
    "mano de obra": "Mano de Obra",
    flete: "Flete",
    comida: "Comida",
    servicios: "Servicios",
    alquileres: "Alquileres",
    sueldos: "Sueldos",
    "gastos fijos": "Gastos Fijos",
    programas: "Programas/Software",
    mantenimiento: "Mantenimiento",
    combustible: "Combustible",
    herramientas: "Herramientas",
    seguros: "Seguros",
    impuestos: "Impuestos",
    otros: "Otros"
  };

  if (!isHydrated) {
    return (
      <PrivateShell>
        <div className="text-center py-8 text-white/70">Preparando sesión...</div>
      </PrivateShell>
    );
  }

  if (loading && !project) {
    return (
      <PrivateShell>
        <div className="text-center py-8 text-white/70">Cargando...</div>
      </PrivateShell>
    );
  }

  if (error || !project) {
    return (
      <PrivateShell>
        <div className="text-center py-8 text-red-500">
          {error || "Obra no encontrada"}
        </div>
        <button
          onClick={() => router.push("/projects")}
          className="w-full mt-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white py-3 font-medium"
        >
          Volver a Obras
        </button>
      </PrivateShell>
    );
  }

  return (
    <PrivateShell>
      <div className="space-y-4 pb-6 pt-4">
        {/* Header informativo de la obra */}
        <div className="px-2 md:px-0">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-lg md:text-xl font-semibold text-white mb-1.5 -ml-2 md:ml-0">
                {project.nombre}
              </h1>
              {project.cliente && (
                <p className="text-sm text-white/80 mb-0.5 -ml-2 md:ml-0">
                  Cliente: {project.cliente}
                </p>
              )}
              {project.direccion && (
                <p className="text-sm text-white/70 mb-0 -ml-2 md:ml-0">
                  Dirección: {project.direccion}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-1 ml-3">
              <span
                className={`inline-block px-3.5 py-1.5 rounded-full text-sm font-semibold ${
                  project.estado === "activa"
                    ? "bg-emerald-500/30 text-emerald-200"
                    : project.estado === "pausada"
                    ? "bg-amber-500/30 text-amber-200"
                    : "bg-white/20 text-white/80"
                }`}
              >
                {project.estado === "activa"
                  ? "Activa"
                  : project.estado === "pausada"
                  ? "Pausada"
                  : "Finalizada"}
              </span>
              {project.currency && (
                <span className="inline-block px-3.5 py-1.5 rounded-full text-sm font-semibold bg-white/10 text-white/80">
                  Moneda base: {project.currency}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Gráfico de gastos — mismo layout que dashboard: centrado, padding simétrico */}
        <div className="space-y-6 -mx-4 pl-3 pr-3 md:mx-0 md:pl-4 md:pr-4">
          <div>
            <div className="mb-4">
              <p className="text-lg md:text-xl text-white/80 font-semibold">
                Evolución de gastos de la obra
              </p>
              {timeRange === "week" && (
                <p className="text-xs md:text-sm text-white/60 mt-1">
                  {getWeekLabelForProject(selectedWeek)}
                </p>
              )}
            </div>
            <div className="flex justify-end items-center gap-2 mb-4">
              <button
                onClick={() => setTimeRange("month")}
                className={`relative px-3 py-2 rounded-2xl font-medium text-sm transition-all flex items-center gap-1.5 ${
                  timeRange === "month"
                    ? "bg-muros-orange text-white"
                    : "bg-transparent text-white/60 hover:text-white"
                }`}
              >
                <span>Mes</span>
              </button>
              <button
                onClick={() => setTimeRange("week")}
                className={`relative px-3 py-2 rounded-2xl font-medium text-sm transition-all flex items-center gap-1.5 ${
                  timeRange === "week"
                    ? "bg-muros-orange text-white"
                    : "bg-transparent text-white/60 hover:text-white"
                }`}
              >
                {/* Flecha izquierda solo para Semana */}
                {timeRange === "week" && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canNavigateWeekPrev) {
                        handleWeekNavigation("prev");
                      }
                    }}
                    className={`flex items-center justify-center w-6 h-6 transition-all touch-manipulation ${
                      canNavigateWeekPrev
                        ? "opacity-100 hover:opacity-90 active:scale-95 cursor-pointer"
                        : "opacity-30 cursor-not-allowed"
                    }`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M11 13.5L7 9L11 4.5"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
                <span>Semana</span>
                {/* Flecha derecha solo para Semana */}
                {timeRange === "week" && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canNavigateWeekNext) {
                        handleWeekNavigation("next");
                      }
                    }}
                    className={`flex items-center justify-center w-6 h-6 transition-all touch-manipulation ${
                      canNavigateWeekNext
                        ? "opacity-100 hover:opacity-90 active:scale-95 cursor-pointer"
                        : "opacity-30 cursor-not-allowed"
                    }`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M7 4.5L11 9L7 13.5"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </button>
            </div>
          </div>

          <ExpenseTrendChart
            expenses={expenses}
            loading={loadingExpenses}
            timeRange={timeRange}
            selectedWeek={selectedWeek}
          />
        </div>

        {/* Resumen Financiero + acciones */}
        <div className="space-y-3 mt-4">
          <div className="relative">
            <FinancialSummary key={financialSummaryKey} projectId={id} />
            <button
              onClick={openFinancialModal}
              className="mt-3 w-full rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white py-2.5 px-4 text-sm font-medium hover:bg-white/20 transition flex items-center justify-center gap-2"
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
              Configurar Resumen Financiero
            </button>
          </div>

          {/* Acción rápida: cargar gasto para esta obra */}
          <button
            onClick={() => router.push(`/expenses?new=true&obraId=${id}`)}
            className="w-full rounded-full bg-muros-orange text-white text-center font-semibold py-3 text-base shadow-sm hover:bg-orange-500 transition flex items-center justify-center gap-2"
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
                d="M12 4v16m8-8H4"
              />
            </svg>
            Cargar gasto en esta obra
          </button>
        </div>

        {/* Lista de gastos — 3 visibles, desplegar resto */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-white mb-3">
            Gastos ({expenses.length})
          </h2>
          {expenses.length === 0 ? (
            <div className="text-center py-8 text-white/60 text-sm md:text-xs">
              No hay gastos registrados para esta obra
            </div>
          ) : (
            <div className="space-y-3">
              {(showAllExpenses ? expenses : expenses.slice(0, 3)).map((expense) => (
                <div
                  key={expense._id}
                  className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-lg md:text-base font-semibold text-white">
                          {expense.monto.toLocaleString("es-AR", {
                            style: "currency",
                            currency: expense.moneda || "ARS"
                          })}
                        </span>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          expense.moneda === "USD"
                            ? "bg-emerald-600 text-white"
                            : "bg-blue-600 text-white"
                        }`}>
                          {expense.moneda || "ARS"}
                        </span>
                        <span className="px-2.5 py-1 rounded-full text-sm font-medium bg-white/20 text-white">
                          {tipoLabels[expense.tipo] || expense.tipo}
                        </span>
                      </div>
                      {/* Información de origen (General u Obra) */}
                      <p className="text-[15px] md:text-sm font-medium text-white/70 mb-1">
                        {(() => {
                          if (!expense.obraId || expense.obraId === "general" || expense.obraId === null) {
                            return "Gasto General";
                          }
                          if (typeof expense.obraId === "object" && expense.obraId.nombre) {
                            return expense.obraId.nombre;
                          }
                          // Si estamos en la página de una obra específica, mostrar el nombre de la obra actual
                          return project?.nombre || "Obra";
                        })()}
                      </p>
                      {expense.proveedor && (
                        <p className="text-sm text-white/80">
                          {expense.proveedor}
                        </p>
                      )}
                      {expense.comentario && (
                        <p className="text-sm text-white/70 mt-1">
                          {expense.comentario}
                        </p>
                      )}
                      {expense.creadoPor && (
                        <p className="text-sm text-white/70 mt-1">
                          Cargado por: {(() => {
                            const nombre = expense.creadoPor.nombre || '';
                            const apellido = expense.creadoPor.apellido || '';
                            const nombreCompleto = `${nombre} ${apellido}`.trim();
                            return nombreCompleto || expense.creadoPor.email;
                          })()}
                        </p>
                      )}
                      {/* Información de conversión si aplica (solo cuando la moneda de la obra es USD y el gasto no lo es) */}
                      {expense.monedaProyecto &&
                        expense.montoEnMonedaProyecto != null &&
                        expense.monedaProyecto === "USD" &&
                        expense.moneda !== "USD" && (
                          <p className="text-xs mt-1">
                            <span className="text-white/50">Equivalente a:</span>{" "}
                            <span className="font-semibold text-emerald-300">
                              {expense.montoEnMonedaProyecto.toLocaleString("es-AR", {
                                style: "currency",
                                currency: "USD",
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 2
                              })}
                            </span>
                            {expense.tasaCambioUsdArs && (
                              <span className="text-white/50">
                                {" "}
                                · 1 US$ ={" "}
                                {expense.tasaCambioUsdArs.toLocaleString("es-AR", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2
                                })}{" "}
                                ARS
                              </span>
                            )}
                          </p>
                        )}
                      <p className="text-sm text-white/60 mt-2">
                        {new Date(expense.fecha).toLocaleDateString("es-AR")}
                      </p>
                      {expense.comprobanteUrl && (
                        <div className="mt-2">
                          {expense.comprobanteUrl.toLowerCase().endsWith('.pdf') ? (
                            <a
                              href={expense.comprobanteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm md:text-xs text-muros-orange underline font-semibold hover:text-orange-400"
                            >
                              📄 Ver PDF <span className="text-white/70 font-normal">(Comprobante)</span>
                            </a>
                          ) : (
                            <a
                              href={expense.comprobanteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block mt-2"
                            >
                              <img
                                src={expense.comprobanteUrl}
                                alt="Comprobante"
                                className="max-w-full h-auto rounded-lg border border-white/20 max-h-32 object-contain"
                              />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {expenses.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllExpenses((v) => !v)}
                  className="w-full rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white py-2.5 px-4 text-sm font-medium hover:bg-white/20 transition"
                >
                  {showAllExpenses
                    ? "Ver menos"
                    : `Ver más (${expenses.length - 3} restantes)`}
                </button>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => router.push("/projects")}
          className="btn-volver-obra w-full rounded-xl bg-muros-orange/70 backdrop-blur-sm border border-muros-orange/80 text-white py-3 md:py-2.5 font-medium text-base md:text-sm hover:bg-muros-orange/85 transition"
        >
          Volver a Obras
        </button>

        {/* Modal de Configuración Financiera */}
        {showFinancialModal && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
              onClick={closeFinancialModal}
            />
            
            {/* Modal */}
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
              <div
                className="muros-modal-panel bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg w-full max-w-md p-6 relative"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-white font-satoshi">
                    Configurar Resumen Financiero
                  </h2>
                  <button
                    onClick={closeFinancialModal}
                    className="text-white/70 hover:text-white text-2xl leading-none"
                    aria-label="Cerrar"
                  >
                    ×
                  </button>
                </div>

                {/* Formulario */}
                <form onSubmit={handleSaveFinancial} className="space-y-4">
                  {/* Moneda */}
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Moneda Principal *
                    </label>
                    <CustomSelect
                      value={financialFormData.currency}
                      onChange={(v) =>
                        setFinancialFormData({
                          ...financialFormData,
                          currency: v as "ARS" | "USD"
                        })
                      }
                      options={[
                        { value: "", label: "Selecciona una moneda" },
                        { value: "ARS", label: "ARS - Peso Argentino" },
                        { value: "USD", label: "USD - Dólar Estadounidense" },
                      ]}
                      placeholder="Selecciona una moneda"
                    />
                    <p className="text-xs text-white/60 mt-1">
                      La moneda principal se usa para los cálculos del resumen. Los gastos pueden estar en diferentes monedas.
                    </p>
                  </div>

                  {/* Presupuesto Total */}
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Presupuesto Total
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      min={0}
                      value={financialFormData.budgetTotal}
                      onChange={(e) =>
                        setFinancialFormData({
                          ...financialFormData,
                          budgetTotal: e.target.value === "" ? "" : parseFloat(e.target.value)
                        })
                      }
                      placeholder="0.00"
                    />
                    <p className="text-xs text-white/60 mt-1">
                      Presupuesto total acordado con el cliente (opcional)
                    </p>
                  </div>

                  {/* Estimación de Gasto */}
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Estimación Interna de Gasto
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      min={0}
                      value={financialFormData.estimatedCost}
                      onChange={(e) =>
                        setFinancialFormData({
                          ...financialFormData,
                          estimatedCost: e.target.value === "" ? "" : parseFloat(e.target.value)
                        })
                      }
                      placeholder="0.00"
                    />
                    <p className="text-xs text-white/60 mt-1">
                      Estimación interna de cuánto se espera gastar en esta obra (opcional)
                    </p>
                  </div>

                  {/* Mensajes de error/éxito */}
                  {financialError && (
                    <div className="bg-red-500/20 border border-red-500/30 text-red-300 rounded-xl px-4 py-3 text-sm">
                      {financialError}
                    </div>
                  )}

                  {financialSuccess && (
                    <div className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-xl px-4 py-3 text-sm">
                      ✓ Configuración financiera guardada exitosamente
                    </div>
                  )}

                  {/* Botones */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeFinancialModal}
                      disabled={savingFinancial}
                      className="flex-1 rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm text-white py-3 px-4 text-base font-medium hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={savingFinancial}
                      className="flex-1 rounded-xl bg-muros-orange text-white py-3 px-4 text-base font-semibold hover:bg-orange-500 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {savingFinancial ? "Guardando..." : "Guardar"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}
      </div>
    </PrivateShell>
  );
}

