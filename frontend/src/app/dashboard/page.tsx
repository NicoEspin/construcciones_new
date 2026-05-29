"use client";

import { useEffect, useState, useCallback } from "react";
import { getDashboardStats, getProjects, getExpenses, getRecentExpenses, type Project, type Expense } from "@lib/api";
import { PrivateShell } from "@components/layout/PrivateShell";
import { FinancialSummary } from "@components/FinancialSummary";
import { useAuthStore } from "@store/authStore";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from "recharts";
import { ExpenseTrendChart } from "@components/dashboard/ExpenseTrendChart";
import { TasksWidget } from "@components/dashboard/TasksWidget";
import { ProjectsWidget } from "@components/dashboard/ProjectsWidget";

const COLORS = ["#22C55E", "#0EA5E9", "#F97316", "#E11D48", "#6366F1"];

// Helper para formatear montos: muestra solo "$" para USD y "$" para ARS
function formatCurrency(amount: number, currency: "ARS" | "USD"): string {
  const formatted = amount.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return `$${formatted}`;
}

interface DashboardData {
  totalGeneral: number;
  totalGeneralSolo: number;
  totalObrasSolo: number;
  totalGeneralSoloARS: number;
  totalGeneralSoloUSD: number;
  totalObrasSoloARS: number;
  totalObrasSoloUSD: number;
  totalPorTipoGeneral: { _id: string; total: number; desgloseMoneda?: Array<{ moneda: string; total: number }> }[];
  totalPorTipoObras: { _id: string; total: number; desgloseMoneda?: Array<{ moneda: string; total: number }> }[];
  totalPorObra: Array<{
    obraId: string | null;
    nombre: string;
    total: number;
    cantidad: number;
  }>;
}

export default function DashboardPage() {
  const { token, isHydrated } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [recentExpenses, setRecentExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"general" | "obra">("general");
  const [selectedObraId, setSelectedObraId] = useState<string | null>(null);
  const [obraExpenses, setObraExpenses] = useState<{ _id: string; total: number; desgloseMoneda?: Array<{ moneda: string; total: number }> }[]>([]);
  const [showAllRecent, setShowAllRecent] = useState(false);
  const [desgloseExpanded, setDesgloseExpanded] = useState(false);
  const [timeRange, setTimeRange] = useState<"month" | "week">("month");
  const [chartExpenses, setChartExpenses] = useState<Expense[]>([]);
  const [loadingChart, setLoadingChart] = useState(false);
  
  // Estados para navegación de períodos
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // 0 = enero 2026
  const [selectedWeek, setSelectedWeek] = useState<Date | null>(null); // Fecha de inicio de semana seleccionada
  const [weekMonthLimit, setWeekMonthLimit] = useState<{ year: number; month: number } | null>(null); // Límite del mes para semanas

  // Solo hacer requests cuando isHydrated=true Y token existe
  useEffect(() => {
    if (!isHydrated || !token) {
      // console.log("[Dashboard] Esperando hydrate() o token - No haciendo requests");
      return;
    }

    // console.log("[Dashboard] isHydrated=true y token disponible - Cargando datos");
    loadData();
    loadProjects();
    loadRecentExpenses();
    // loadChartExpenses se llamará después de que se defina
  }, [isHydrated, token, timeRange]);

  useEffect(() => {
    if (viewMode === "obra" && selectedObraId) {
      loadObraExpenses(selectedObraId);
    }
  }, [viewMode, selectedObraId]);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const res = await getDashboardStats();
      if (!res.success) throw new Error(res.message);
      setData(res.data);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "No se pudieron cargar las estadísticas"
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadProjects() {
    try {
      const res = await getProjects({ estado: "activa" });
      if (res.success) {
        setProjects(res.data || []);
      }
    } catch (err) {
      console.error("Error loading projects:", err);
    }
  }

  async function loadObraExpenses(obraId: string) {
    try {
      const res = await getExpenses({ obraId, limit: 100 });
      if (res.success) {
        // Agrupar por tipo y moneda
        const grouped = (res.data || []).reduce((acc: Record<string, { total: number; desgloseMoneda: Array<{ moneda: string; total: number }> }>, exp: Expense) => {
          const tipo = exp.tipo;
          const moneda = exp.moneda || 'ARS';
          
          if (!acc[tipo]) {
            acc[tipo] = { total: 0, desgloseMoneda: [] };
          }
          
          acc[tipo].total += exp.monto;
          
          // Agregar al desglose por moneda
          const monedaIndex = acc[tipo].desgloseMoneda.findIndex(d => d.moneda === moneda);
          if (monedaIndex >= 0) {
            acc[tipo].desgloseMoneda[monedaIndex].total += exp.monto;
          } else {
            acc[tipo].desgloseMoneda.push({ moneda, total: exp.monto });
          }
          
          return acc;
        }, {} as Record<string, { total: number; desgloseMoneda: Array<{ moneda: string; total: number }> }>);

        // Convertir el Record a array con tipos explícitos
        const expensesArray: { _id: string; total: number; desgloseMoneda: Array<{ moneda: string; total: number }> }[] = [];
        for (const tipo in grouped) {
          if (grouped.hasOwnProperty(tipo)) {
            expensesArray.push({
              _id: tipo,
              total: grouped[tipo].total,
              desgloseMoneda: grouped[tipo].desgloseMoneda
            });
          }
        }
        setObraExpenses(expensesArray);
      }
    } catch (err) {
      console.error("Error loading obra expenses:", err);
    }
  }

  async function loadRecentExpenses() {
    try {
      const res = await getRecentExpenses({ limit: 10 });
      if (res.success) {
        setRecentExpenses(res.data || []);
      }
    } catch (err) {
      console.error("Error loading recent expenses:", err);
    }
  }

  // Helper para obtener inicio de semana (lunes)
  function getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Ajustar para que lunes sea día 1
    const weekStart = new Date(d.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);
    return weekStart;
  }

  // Inicializar/resetear períodos cuando cambia el modo
  useEffect(() => {
    if (timeRange === "week") {
      // Siempre resetear a semana actual cuando se cambia a modo semana
      const now = new Date();
      const currentWeekStart = getWeekStart(now);
      setSelectedWeek(currentWeekStart);
      // Guardar el mes actual como límite
      setWeekMonthLimit({
        year: now.getFullYear(),
        month: now.getMonth()
      });
    } else if (timeRange === "month") {
      // Resetear a enero 2026 cuando cambia a mes
      setSelectedMonth(0);
      setWeekMonthLimit(null);
    }
  }, [timeRange]);

  // Navegación de meses
  const handleMonthNavigation = (direction: "prev" | "next") => {
    if (direction === "prev") {
      // No permitir ir antes de enero 2026
      if (selectedMonth > 0) {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      // No permitir ir al futuro
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const selectedYear = 2026;
      const selectedMonthValue = selectedMonth;
      
      // Calcular si el mes seleccionado es el actual o futuro
      if (selectedYear < currentYear || (selectedYear === currentYear && selectedMonthValue < currentMonth)) {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };

  // Navegación de semanas
  const handleWeekNavigation = (direction: "prev" | "next") => {
    if (!selectedWeek || !weekMonthLimit) return;
    
    const weekStart = new Date(selectedWeek);
    const now = new Date();
    const currentWeekStart = getWeekStart(now);
    
    if (direction === "prev") {
      // Ir a semana anterior, pero solo si está dentro del mes límite
      const prevWeek = new Date(weekStart);
      prevWeek.setDate(prevWeek.getDate() - 7);
      
      // Verificar que la semana anterior esté en el mismo mes (o no antes del primer día del mes límite)
      const firstDayOfLimitMonth = new Date(weekMonthLimit.year, weekMonthLimit.month, 1);
      const prevWeekStart = getWeekStart(prevWeek);
      
      // Solo permitir si la semana anterior no es anterior al primer día del mes límite
      if (prevWeekStart >= firstDayOfLimitMonth) {
        setSelectedWeek(prevWeek);
      }
    } else {
      // Ir a semana siguiente (solo si no es futuro y está en el mismo mes)
      const nextWeek = new Date(weekStart);
      nextWeek.setDate(nextWeek.getDate() + 7);
      
      // Verificar que la semana siguiente no sea futura y esté en el mismo mes
      const lastDayOfLimitMonth = new Date(weekMonthLimit.year, weekMonthLimit.month + 1, 0);
      const nextWeekStart = getWeekStart(nextWeek);
      
      // Solo permitir si la semana siguiente no es futura y está dentro del mes límite
      if (nextWeekStart <= currentWeekStart && nextWeekStart <= lastDayOfLimitMonth) {
        setSelectedWeek(nextWeek);
      }
    }
  };

  // Verificar si se puede navegar
  const canNavigateMonthPrev = selectedMonth > 0;
  const canNavigateMonthNext = (() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const selectedYear = 2026;
    return selectedYear < currentYear || (selectedYear === currentYear && selectedMonth < currentMonth);
  })();

  const canNavigateWeekPrev = (() => {
    if (!selectedWeek || !weekMonthLimit) return false;
    
    // Verificar si hay una semana anterior dentro del mes límite
    const weekStart = new Date(selectedWeek);
    const prevWeek = new Date(weekStart);
    prevWeek.setDate(prevWeek.getDate() - 7);
    
    const firstDayOfLimitMonth = new Date(weekMonthLimit.year, weekMonthLimit.month, 1);
    const prevWeekStart = getWeekStart(prevWeek);
    
    return prevWeekStart >= firstDayOfLimitMonth;
  })();

  const canNavigateWeekNext = (() => {
    if (!selectedWeek || !weekMonthLimit) return false;
    
    const now = new Date();
    const currentWeekStart = getWeekStart(now);
    const nextWeek = new Date(selectedWeek);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekStart = getWeekStart(nextWeek);
    
    const lastDayOfLimitMonth = new Date(weekMonthLimit.year, weekMonthLimit.month + 1, 0);
    
    // Solo permitir si la semana siguiente no es futura y está dentro del mes límite
    return nextWeekStart <= currentWeekStart && nextWeekStart <= lastDayOfLimitMonth;
  })();

  // Obtener label del período actual
  const getMonthLabel = () => {
    const selectedYear = 2026;
    const monthDate = new Date(selectedYear, selectedMonth, 1);
    const monthStr = monthDate.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
    // Capitalizar primera letra
    return monthStr.charAt(0).toUpperCase() + monthStr.slice(1);
  };

  const getWeekLabel = () => {
    if (!selectedWeek) return "";
    const weekStart = new Date(selectedWeek);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    const startStr = weekStart.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
    const endStr = weekEnd.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
    return `${startStr} - ${endStr}`;
  };

  const loadChartExpenses = useCallback(async () => {
    setLoadingChart(true);
    try {
      // Calcular rango de fechas según el timeRange y período seleccionado
      const now = new Date();
      let fechaDesde: Date;
      let fechaHasta: Date;
      
      if (timeRange === "month") {
        // Mes seleccionado: enero 2026 + selectedMonth meses
        const selectedYear = 2026;
        const selectedMonthValue = selectedMonth;
        fechaDesde = new Date(selectedYear, selectedMonthValue, 1);
        
        // Calcular último día del mes seleccionado
        const lastDayOfMonth = new Date(selectedYear, selectedMonthValue + 1, 0);
        const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        // Si es el mes actual, solo hasta hoy; si no, hasta el último día del mes
        if (selectedYear === now.getFullYear() && selectedMonthValue === now.getMonth()) {
          fechaHasta = currentDate;
        } else {
          fechaHasta = lastDayOfMonth;
        }
        fechaHasta.setHours(23, 59, 59, 999);
      } else {
        // Semana seleccionada
        if (!selectedWeek) {
          // Fallback a semana actual si no hay selección
          const currentWeekStart = getWeekStart(now);
          fechaDesde = currentWeekStart;
          fechaHasta = new Date(now);
        } else {
          fechaDesde = new Date(selectedWeek);
          // Calcular fin de semana (domingo)
          const weekEnd = new Date(selectedWeek);
          weekEnd.setDate(weekEnd.getDate() + 6);
          
          // Si la semana incluye hoy, solo hasta hoy; si no, hasta el domingo de esa semana
          const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          if (weekEnd >= currentDate) {
            fechaHasta = currentDate;
          } else {
            fechaHasta = weekEnd;
          }
        }
        fechaHasta.setHours(23, 59, 59, 999);
      }

      const fechaDesdeStr = fechaDesde.toISOString().split("T")[0];
      const fechaHastaStr = fechaHasta.toISOString().split("T")[0];

      const res = await getExpenses({
        fechaDesde: fechaDesdeStr,
        fechaHasta: fechaHastaStr,
        limit: 10000 // Obtener todos los gastos del período
      });

      if (res.success) {
        setChartExpenses(res.data || []);
      }
    } catch (err) {
      console.error("❌ [Dashboard] Error loading chart expenses:", err);
    } finally {
      setLoadingChart(false);
    }
  }, [timeRange, selectedMonth, selectedWeek]);

  // Refrescar gráfico cuando se crea un nuevo gasto (escuchar evento)
  // DEBE estar después de la definición de loadChartExpenses
  useEffect(() => {
    const handleExpenseUpdate = () => {
      loadChartExpenses();
      loadRecentExpenses();
    };

    window.addEventListener("expense-created", handleExpenseUpdate);
    window.addEventListener("expense-updated", handleExpenseUpdate);

    return () => {
      window.removeEventListener("expense-created", handleExpenseUpdate);
      window.removeEventListener("expense-updated", handleExpenseUpdate);
    };
  }, [loadChartExpenses]); // Dependencia de loadChartExpenses para usar siempre la versión más reciente

  // Cargar datos iniciales del gráfico cuando cambia timeRange o se inicializa
  useEffect(() => {
    if (isHydrated && token) {
      loadChartExpenses();
    }
  }, [isHydrated, token, timeRange, loadChartExpenses]);

  const chartData =
    viewMode === "general"
      ? data?.totalPorTipoGeneral?.map((item) => ({
          name: item._id,
          value: item.total
        })) ?? []
      : obraExpenses.map((item) => ({
          name: item._id,
          value: item.total
        }));

  const selectedObra = projects.find((p) => p._id === selectedObraId);

  return (
    <PrivateShell>
      <div className="space-y-6 pb-6 pt-4">
        {/* Gráfico principal — centrado, padding simétrico, misma línea vertical */}
        <div className="space-y-3 -mx-4 pl-3 pr-3 md:mx-0 md:pl-4 md:pr-4">
          {/* Título del período y controles Mes/Semana */}
          <div>
            <div className="mb-2">
              <p className="text-sm text-white/70 font-medium">
                {timeRange === "month" ? getMonthLabel() : getWeekLabel()}
              </p>
            </div>
            <div className="flex justify-end items-center gap-2">
              {/* Botón Mes con flechas */}
              <button
                onClick={() => setTimeRange("month")}
                className={`relative px-3 py-2 rounded-2xl font-medium text-sm transition-all flex items-center gap-1.5 ${
                  timeRange === "month"
                    ? "bg-muros-orange text-white"
                    : "bg-transparent text-white/60 hover:text-white"
                }`}
              >
                {/* Flecha izquierda */}
                {timeRange === "month" && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canNavigateMonthPrev) {
                        handleMonthNavigation("prev");
                      }
                    }}
                    className={`flex items-center justify-center w-6 h-6 transition-all touch-manipulation ${
                      canNavigateMonthPrev
                        ? "opacity-100 hover:opacity-90 active:scale-95 cursor-pointer"
                        : "opacity-30 cursor-not-allowed"
                    }`}
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M11 13.5L7 9L11 4.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
                <span>Mes</span>
                {/* Flecha derecha */}
                {timeRange === "month" && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      if (canNavigateMonthNext) {
                        handleMonthNavigation("next");
                      }
                    }}
                    className={`flex items-center justify-center w-6 h-6 transition-all touch-manipulation ${
                      canNavigateMonthNext
                        ? "opacity-100 hover:opacity-90 active:scale-95 cursor-pointer"
                        : "opacity-30 cursor-not-allowed"
                    }`}
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 4.5L11 9L7 13.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
              </button>
              
              {/* Botón Semana con flechas */}
              <button
                onClick={() => setTimeRange("week")}
                className={`relative px-3 py-2 rounded-2xl font-medium text-sm transition-all flex items-center gap-1.5 ${
                  timeRange === "week"
                    ? "bg-muros-orange text-white"
                    : "bg-transparent text-white/60 hover:text-white"
                }`}
              >
                {/* Flecha izquierda */}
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
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M11 13.5L7 9L11 4.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
                <span>Semana</span>
                {/* Flecha derecha */}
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
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M7 4.5L11 9L7 13.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                )}
              </button>
            </div>
          </div>

          {/* Gráfico de tendencia de gastos — alineado con Enero y totales */}
          <ExpenseTrendChart
            expenses={chartExpenses}
            loading={loadingChart}
            timeRange={timeRange}
            selectedMonth={timeRange === "month" ? selectedMonth : undefined}
            selectedWeek={timeRange === "week" ? selectedWeek : undefined}
          />
        </div>

        {/* Desglose detallado por tipo */}
        {chartData.length > 0 && (
          <div className={`bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg px-4 md:px-3 relative overflow-hidden ${
            !desgloseExpanded ? 'py-3 md:py-3' : 'py-4 md:py-3'
          }`}>
            {/* Efecto de destello cuando está cerrado */}
            {!desgloseExpanded && (
              <div className="absolute inset-0 -translate-x-full animate-shimmer-slide pointer-events-none">
                <div className="w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
              </div>
            )}
            {/* Header clickeable */}
            <button
              onClick={() => setDesgloseExpanded(!desgloseExpanded)}
              className={`w-full flex items-center justify-between group relative z-10 ${
                !desgloseExpanded ? 'mb-1' : 'mb-3'
              }`}
            >
              <p className="text-lg font-semibold text-white">
                Desglose por tipo
              </p>
              <svg
                className={`w-6 h-6 text-white/70 transition-transform duration-200 group-hover:text-white ${
                  desgloseExpanded ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            
            {/* Contenido colapsable */}
            {desgloseExpanded && (
              <>
                <div className="border-b border-white/10 mb-3 -mx-4 md:-mx-3 relative z-10"></div>
                <div className="space-y-2 relative z-10">
              {chartData.map((item, index) => {
                const total = data?.totalGeneral || data?.totalObrasSolo || 0;
                const percentage = total > 0 ? ((item.value / total) * 100).toFixed(0) : 0;
                return (
                  <div
                    key={item.name}
                    className="flex items-start justify-between py-2.5 border-b border-white/10 last:border-0"
                  >
                    <div className="flex items-start gap-2 flex-1">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length]
                        }}
                      />
                      <div className="flex-1">
                        <span className="text-base text-white capitalize block">
                          {item.name}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-4 flex flex-col items-end justify-center">
                      {(() => {
                        const tipoData = viewMode === "general" 
                          ? data?.totalPorTipoGeneral?.find(t => t._id === item.name)
                          : obraExpenses.find(t => t._id === item.name);
                        const desgloseMoneda = tipoData?.desgloseMoneda || [];
                        const usdTotal = desgloseMoneda.find(d => d.moneda === 'USD')?.total || 0;
                        const arsTotal = desgloseMoneda.find(d => d.moneda === 'ARS')?.total || 0;
                        
                        const tieneUsd = usdTotal > 0;
                        const tieneArs = arsTotal > 0;
                        const tieneAmbas = tieneUsd && tieneArs;
                        
                        // Si solo hay una moneda, mostrar solo esa en grande
                        if (!tieneAmbas) {
                          if (tieneUsd) {
                            return (
                              <>
                                <div className="flex items-center gap-2">
                                  <p className="text-base font-semibold text-white">
                                    {formatCurrency(usdTotal, "USD")}
                                  </p>
                                  <span className="px-2 py-0.5 rounded-md text-sm font-medium bg-emerald-600 text-white">
                                    USD
                                  </span>
                                </div>
                                <p className="text-sm text-white/60 mt-1">
                                  {percentage}%
                                </p>
                              </>
                            );
                          }
                          if (tieneArs) {
                            return (
                              <>
                                <div className="flex items-center gap-2">
                                  <p className="text-base font-semibold text-white">
                                    {formatCurrency(arsTotal, "ARS")}
                                  </p>
                                  <span className="px-2 py-0.5 rounded-md text-sm font-medium bg-blue-600 text-white">
                                    ARS
                                  </span>
                                </div>
                                <p className="text-sm text-white/60 mt-1">
                                  {percentage}%
                                </p>
                              </>
                            );
                          }
                        }
                        
                        // Si hay ambas monedas, mostrar ambas en grande con mejor espaciado
                        if (tieneAmbas) {
                          return (
                            <>
                              <div className="flex items-center gap-2 mb-2">
                                <p className="text-base font-semibold text-white">
                                  {formatCurrency(usdTotal, "USD")}
                                </p>
                                <span className="px-2 py-0.5 rounded-md text-sm font-medium bg-emerald-600 text-white">
                                  USD
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <p className="text-base font-semibold text-white">
                                  {formatCurrency(arsTotal, "ARS")}
                                </p>
                                <span className="px-2 py-0.5 rounded-md text-sm font-medium bg-blue-600 text-white">
                                  ARS
                                </span>
                              </div>
                              <p className="text-sm text-white/60 mt-1.5">
                                {percentage}%
                              </p>
                            </>
                          );
                        }
                        
                        // Fallback (no debería llegar aquí)
                        return (
                          <>
                            <p className="text-base font-semibold text-white">
                              {formatCurrency(item.value, "ARS")}
                            </p>
                            <p className="text-sm text-white/60 mt-0.5">
                              {percentage}%
                            </p>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Widgets: Tareas y Obras — 1 col bajo 400px para evitar break en Obras */}
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-4 min-[400px]:gap-3 mt-2">
          <div className="min-w-0">
            <TasksWidget />
          </div>
          <div className="min-w-0">
            <ProjectsWidget />
          </div>
        </div>

        {/* Gastos recientes */}
        {recentExpenses.length > 0 && (
          <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg px-4 md:px-3 pt-4 md:pt-3 pb-5 md:pb-5 mt-2">
            <div className="flex items-center justify-between mb-3">
              <p className="text-lg font-semibold text-white">
                Gastos recientes
              </p>
              {recentExpenses.length > 2 && (
                <button
                  onClick={() => setShowAllRecent(!showAllRecent)}
                  className="text-sm text-muros-orange font-medium"
                >
                  {showAllRecent ? "Ver menos" : "Ver más"}
                </button>
              )}
            </div>
            <div className="border-b border-white/10 mb-3 -mx-4 md:-mx-3"></div>
            <div className="space-y-2">
              {(showAllRecent ? recentExpenses : recentExpenses.slice(0, 2)).map(
                (expense) => (
                  <div
                    key={expense._id}
                    className="flex items-start justify-between py-2.5 border-b border-white/10 last:border-0"
                  >
                    <div className="flex-1">
                      {/* Información de origen (General u Obra) */}
                      <p className="text-sm font-medium text-white/80 mb-1">
                        {(() => {
                          if (!expense.obraId || expense.obraId === "general" || expense.obraId === null) {
                            return "Gasto General";
                          }
                          if (typeof expense.obraId === "object" && expense.obraId.nombre) {
                            return expense.obraId.nombre;
                          }
                          return "Obra";
                        })()}
                      </p>
                      <p className="text-base text-white">
                        {expense.proveedor || expense.comentario || "Sin descripción"}
                      </p>
                      <p className="text-sm text-white/60 mt-0.5">
                        {new Date(expense.fecha).toLocaleDateString("es-AR")}
                      </p>
                    </div>
                    <div className="flex items-center justify-center ml-4 flex-shrink-0 gap-1">
                      <p className="text-base font-semibold text-white">
                        {formatCurrency(expense.monto, expense.moneda || "ARS")}
                      </p>
                      <span className={`px-1.5 py-0.5 rounded text-sm font-medium ${
                        (expense.moneda || "ARS") === "USD" 
                          ? "bg-emerald-600 text-white" 
                          : "bg-blue-600 text-white"
                      }`}>
                        {expense.moneda || "ARS"}
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </PrivateShell>
  );
}
