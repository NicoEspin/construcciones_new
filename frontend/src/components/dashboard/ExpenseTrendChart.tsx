"use client";

import { useMemo, useState, useRef, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { type Expense } from "@lib/api";
import { useThemeStore } from "@store/themeStore";

interface ExpenseTrendChartProps {
  expenses: Expense[];
  loading?: boolean;
  timeRange: "month" | "week";
  selectedMonth?: number; // 0 = enero 2026
  selectedWeek?: Date | null; // Fecha de inicio de semana
}

// Helper para formatear montos en tooltip
function formatCurrencyTooltip(amount: number, currency: "ARS" | "USD"): string {
  if (currency === "USD") {
    return `$${amount.toLocaleString("es-AR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`;
  } else {
    return `$${amount.toLocaleString("es-AR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })}`;
  }
}

// Agrupar gastos por mes o semana
function groupExpensesByTimeRange(
  expenses: Expense[],
  timeRange: "month" | "week",
  selectedMonth?: number,
  selectedWeek?: Date | null
): Array<{
  period: string;
  label: string;
  ars: number;
  usd: number;
  fechaRepresentativa?: string; // Para el tooltip
  isRealArs?: boolean; // Indica si el valor ARS es real (no interpolado)
  isRealUsd?: boolean; // Indica si el valor USD es real (no interpolado)
}> {
  const now = new Date();
  let minDate: Date;
  
  // Calcular fecha mínima según el rango
  if (timeRange === "month") {
    // Últimos 12 meses
    minDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  } else {
    // Últimas 12 semanas
    minDate = new Date(now);
    minDate.setDate(minDate.getDate() - (12 * 7));
  }

  // Generar TODOS los períodos dentro del rango (incluso vacíos)
  const allPeriods = new Map<string, { 
    ars: number; 
    usd: number; 
    label: string;
    fechaRepresentativa?: string;
    isRealArs: boolean;
    isRealUsd: boolean;
  }>();

  // Generar períodos según el rango
  if (timeRange === "month") {
    // Mes seleccionado: enero 2026 + selectedMonth meses
    const selectedYear = 2026;
    const monthIndex = selectedMonth !== undefined ? selectedMonth : 0;
    const monthDate = new Date(selectedYear, monthIndex, 1);
    const lastDayOfMonth = new Date(selectedYear, monthIndex + 1, 0).getDate();
    const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const isCurrentMonth = selectedYear === now.getFullYear() && monthIndex === now.getMonth();
    const maxDay = isCurrentMonth ? now.getDate() : lastDayOfMonth;
    
    // Generar todos los días del mes seleccionado (hasta hoy si es el mes actual)
    for (let day = 1; day <= maxDay; day++) {
      const dayDate = new Date(selectedYear, monthIndex, day);
      const key = `${selectedYear}-${(monthIndex + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
      const label = dayDate.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
      const fechaRep = dayDate.toLocaleDateString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
      allPeriods.set(key, { ars: 0, usd: 0, label, fechaRepresentativa: fechaRep, isRealArs: false, isRealUsd: false });
    }
  } else {
    // Semana seleccionada
    const weekStart = selectedWeek ? new Date(selectedWeek) : getWeekStart(new Date(now));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6); // Domingo de la semana
    
    // Generar todos los días de la semana seleccionada
    const current = new Date(weekStart);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // Solo fecha, sin hora
    
    while (current <= weekEnd) {
      // Incluir el día si es hoy o anterior
      const currentDateOnly = new Date(current.getFullYear(), current.getMonth(), current.getDate());
      if (currentDateOnly <= today) {
        const year = current.getFullYear();
        const month = current.getMonth() + 1;
        const day = current.getDate();
        const key = `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
        const label = current.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
        const fechaRep = current.toLocaleDateString("es-AR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        });
        allPeriods.set(key, { ars: 0, usd: 0, label, fechaRepresentativa: fechaRep, isRealArs: false, isRealUsd: false });
      }
      current.setDate(current.getDate() + 1);
    }
  }

  // Ahora agregar los gastos a los períodos correspondientes
  expenses.forEach((expense) => {
    try {
      // Validar que el expense tenga la estructura esperada
      if (!expense || typeof expense !== 'object') {
        if (process.env.NODE_ENV === 'development') {
          console.warn("[Chart] Gasto inválido (no es objeto):", expense);
        }
        return;
      }
      
      // Parsear fecha correctamente (puede venir como string ISO o Date)
      let date: Date;
      try {
        if (typeof expense.fecha === "string") {
          // Si es string, puede ser ISO o formato YYYY-MM-DD
          if (expense.fecha.includes("T")) {
            date = new Date(expense.fecha);
          } else {
            // Formato YYYY-MM-DD, parsear manualmente para evitar timezone issues
            const parts = expense.fecha.split("-");
            if (parts.length === 3) {
              const year = parseInt(parts[0], 10);
              const month = parseInt(parts[1], 10) - 1;
              const day = parseInt(parts[2], 10);
              if (isNaN(year) || isNaN(month) || isNaN(day)) {
                throw new Error("Fecha inválida: partes no numéricas");
              }
              date = new Date(year, month, day);
            } else {
              date = new Date(expense.fecha);
            }
          }
        } else if (expense.fecha && typeof expense.fecha === 'object' && 'getTime' in expense.fecha) {
          date = new Date(expense.fecha as Date);
        } else {
          throw new Error("Tipo de fecha no soportado");
        }
      } catch (dateError) {
        if (process.env.NODE_ENV === 'development') {
          console.warn("[Chart] Error al parsear fecha:", expense._id, expense.fecha, dateError);
        }
        return;
      }

      // Validar que la fecha sea válida
      if (isNaN(date.getTime())) {
        if (process.env.NODE_ENV === 'development') {
          console.warn("[Chart] Fecha inválida en gasto:", expense._id, expense.fecha);
        }
        return;
      }

      let key: string;
      let label: string;
      let fechaRep: string | undefined;

      if (timeRange === "month") {
        // Agrupar por día (YYYY-MM-DD)
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        key = `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
        label = date.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
        fechaRep = date.toLocaleDateString("es-AR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        });
      } else {
        // Agrupar por día dentro de la semana actual
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        key = `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
        label = date.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
        fechaRep = date.toLocaleDateString("es-AR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        });
      }

      // Si el período no existe en allPeriods, crearlo (por si acaso hay un gasto fuera del rango)
      if (!allPeriods.has(key)) {
        allPeriods.set(key, { ars: 0, usd: 0, label, fechaRepresentativa: fechaRep, isRealArs: false, isRealUsd: false });
      }

      const group = allPeriods.get(key);
      if (!group) {
        if (process.env.NODE_ENV === 'development') {
          console.warn("[Chart] No se encontró el grupo para la clave:", key);
        }
        return;
      }
      
      // Asegurar que los montos sean números válidos
      const monto = Number(expense.monto);
      if (isNaN(monto) || monto <= 0) {
        if (process.env.NODE_ENV === 'development') {
          console.warn("[Chart] Monto inválido en gasto:", expense._id, expense.monto);
        }
        return;
      }
      
      // Validar moneda
      if (expense.moneda === "ARS") {
        group.ars = (Number(group.ars) || 0) + monto;
        group.isRealArs = true; // Marcar como valor real
      } else if (expense.moneda === "USD") {
        group.usd = (Number(group.usd) || 0) + monto;
        group.isRealUsd = true; // Marcar como valor real
      } else {
        if (process.env.NODE_ENV === 'development') {
          console.warn("[Chart] Moneda no reconocida en gasto:", expense._id, expense.moneda);
        }
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error("[Chart] Error al procesar gasto:", expense?._id, error);
      }
      // Continuar con el siguiente gasto en caso de error
    }
  });

  // Convertir a array y ordenar por período
  let result = Array.from(allPeriods.entries())
    .map(([period, data]) => ({
      period,
      label: data.label,
      fechaRepresentativa: data.fechaRepresentativa,
      ars: Number(data.ars) || 0,
      usd: Number(data.usd) || 0,
      isRealArs: data.isRealArs ?? false,
      isRealUsd: data.isRealUsd ?? false,
    }))
    .sort((a, b) => a.period.localeCompare(b.period));

  // NO aplicar interpolación - mantener valores reales o 0
  // El suavizado visual lo hace Recharts con type="monotone" automáticamente


  return result;
}

// Obtener número de semana del año
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

// Obtener inicio de semana (lunes)
function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Ajustar para que lunes sea día 1
  return new Date(d.setDate(diff));
}


export function ExpenseTrendChart({
  expenses,
  loading,
  timeRange,
  selectedMonth,
  selectedWeek
}: ExpenseTrendChartProps) {
  const theme = useThemeStore((s) => s.theme);
  const isLightTheme = theme === "light";
  const [activeDataKey, setActiveDataKey] = useState<"ars" | "usd" | "both" | null>(null);
  const [showArs, setShowArs] = useState(true);
  const [showUsd, setShowUsd] = useState(true);
  
  // Colores según tema
  const textColor = isLightTheme ? "rgba(0,0,0,0.9)" : "rgba(255,255,255,0.7)";
  const axisColor = isLightTheme ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.5)";
  const gridColor = isLightTheme ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)";
  
  const chartData = useMemo(() => {
    if (!expenses || expenses.length === 0) {
      return [];
    }
    
    const grouped = groupExpensesByTimeRange(expenses, timeRange, selectedMonth, selectedWeek);
    return grouped;
  }, [expenses, timeRange, selectedMonth, selectedWeek]);

  // Calcular totales del período (ARS y USD) - DEBE estar antes de los early returns
  const totalArs = useMemo(() => {
    try {
      if (!expenses || !Array.isArray(expenses)) return 0;
      return expenses
        .filter(e => e && e.moneda === "ARS")
        .reduce((sum, e) => {
          const monto = Number(e.monto);
          return sum + (isNaN(monto) ? 0 : monto);
        }, 0);
    } catch (error) {
      console.error("[Chart] Error al calcular total ARS:", error);
      return 0;
    }
  }, [expenses]);

  const totalUsd = useMemo(() => {
    try {
      if (!expenses || !Array.isArray(expenses)) return 0;
      return expenses
        .filter(e => e && e.moneda === "USD")
        .reduce((sum, e) => {
          const monto = Number(e.monto);
          return sum + (isNaN(monto) ? 0 : monto);
        }, 0);
    } catch (error) {
      console.error("[Chart] Error al calcular total USD:", error);
      return 0;
    }
  }, [expenses]);

  // Calcular máximos para los ejes Y (ignorar null) - solo valores reales
  // DEBE estar antes de los early returns para cumplir con las reglas de hooks
  const maxArs = useMemo(() => {
    try {
      if (!chartData || chartData.length === 0) return 0;
      const realArsValues = chartData
        .filter(d => d.isRealArs && d.ars !== null && d.ars !== undefined && d.ars > 0)
        .map(d => Number(d.ars) || 0);
      return realArsValues.length > 0 ? Math.max(...realArsValues, 0) : 0;
    } catch (error) {
      console.error("[Chart] Error al calcular maxArs:", error);
      return 0;
    }
  }, [chartData]);

  const maxUsd = useMemo(() => {
    try {
      if (!chartData || chartData.length === 0) return 0;
      const realUsdValues = chartData
        .filter(d => d.isRealUsd && d.usd !== null && d.usd !== undefined && d.usd > 0)
        .map(d => Number(d.usd) || 0);
      return realUsdValues.length > 0 ? Math.max(...realUsdValues, 0) : 0;
    } catch (error) {
      console.error("[Chart] Error al calcular maxUsd:", error);
      return 0;
    }
  }, [chartData]);

  if (loading) {
    return (
      <div className="w-full px-0">
        <div className="h-64 md:h-80 flex items-center justify-center text-white/60">
          Cargando...
        </div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="w-full px-0">
        <div className="h-64 md:h-80 flex items-center justify-center text-white/60 text-center px-2">
          Aún no hay datos suficientes para mostrar el gráfico
        </div>
      </div>
    );
  }

  // Helper para formatear montos grandes
  const formatLargeAmount = (amount: number, currency: "ARS" | "USD"): string => {
    if (currency === "ARS") {
      if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
      if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}K`;
      return `$${amount.toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    } else {
      if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`;
      return `$${amount.toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }
  };
  
  // Asegurar que los dominios no sean 0 (agregar un mínimo si es necesario)
  // Reducir la escala visual de USD para evitar colisiones excesivas con ARS
  const domainArs = maxArs > 0 ? [0, maxArs * 1.1] : [0, 1000];
  const domainUsd = maxUsd > 0 ? [0, maxUsd * 1.8] : [0, 100];

  // Tooltip simple - muestra fecha y ambos valores (ARS y USD) SOLO si son REALES
  // Sin lógica de priorización: siempre muestra ambos valores disponibles si son reales
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0]?.payload;
      if (!data) {
        return null;
      }

      const fechaFormateada = data?.fechaRepresentativa || data?.label || label;
      const arsValue = Number(data?.ars) || 0;
      const usdValue = Number(data?.usd) || 0;
      const isRealArs = data?.isRealArs ?? false;
      const isRealUsd = data?.isRealUsd ?? false;

      // Solo mostrar valores REALES (no interpolados)
      if (!isRealArs && !isRealUsd) {
        return null;
      }

      return (
        <div className={isLightTheme ? "bg-white/95 backdrop-blur-sm rounded-lg shadow-xl border border-black/10 px-3 py-2.5" : "bg-slate-800/95 backdrop-blur-sm rounded-lg shadow-xl border border-slate-700/50 px-3 py-2.5"}>
          <p className={`text-sm font-medium mb-2 ${isLightTheme ? "text-black" : "text-white"}`}>
            {fechaFormateada}
          </p>
          {isRealArs && arsValue > 0 && (
            <p className={`text-sm ${isLightTheme ? "text-black" : "text-white"}`}>
              ARS: {formatCurrencyTooltip(arsValue, "ARS")}
            </p>
          )}
          {isRealUsd && usdValue > 0 && (
            <p className={`text-sm ${isLightTheme ? "text-black" : "text-white"}`}>
              USD: {formatCurrencyTooltip(usdValue, "USD")}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Formatear valores para ejes
  const formatAxisValue = (value: number, currency: "ARS" | "USD") => {
    if (currency === "ARS") {
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
      if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
      return value.toString();
    } else {
      if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
      return value.toString();
    }
  };

  return (
    <div className="w-full px-0">
      {/* Resumen de gastos totales — misma línea vertical que Enero */}
      {(totalArs > 0 || totalUsd > 0) && (
          <div className="flex items-start justify-between mb-4 px-0">
          <div className="flex items-center gap-6">
            {totalArs > 0 && (
              <div className="flex flex-col">
                <span className="text-sm text-white/60 font-medium">Pesos argentinos</span>
                <span className="text-base md:text-lg font-semibold text-white">{formatLargeAmount(totalArs, "ARS")}</span>
              </div>
            )}
            {totalUsd > 0 && (
              <div className="flex flex-col">
                <span className="text-sm text-white/60 font-medium">Dólares</span>
                <span className="text-base md:text-lg font-semibold text-white">{formatLargeAmount(totalUsd, "USD")}</span>
              </div>
            )}
          </div>
        </div>
      )}
      
      <div className="h-64 md:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart 
            data={chartData} 
            margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
            onMouseMove={(data) => {
              if (data && data.activePayload && data.activePayload.length) {
                const payloadData = data.activePayload[0]?.payload;
                if (payloadData) {
                  const isRealArs = payloadData?.isRealArs ?? false;
                  const isRealUsd = payloadData?.isRealUsd ?? false;
                  if (isRealArs || isRealUsd) {
                    setActiveDataKey("both");
                  } else {
                    setActiveDataKey(null);
                  }
                } else {
                  setActiveDataKey(null);
                }
              } else {
                setActiveDataKey(null);
              }
            }}
            onMouseLeave={() => {
              setActiveDataKey(null);
            }}
          >
            <defs>
              <linearGradient id="colorArs" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.5} />
                <stop offset="50%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="colorUsd" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.5} />
                <stop offset="50%" stopColor="#8B5CF6" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="label"
              stroke={axisColor}
              style={{ fontSize: "13px" }}
              tick={{ fill: textColor }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              orientation="left"
              stroke={axisColor}
              style={{ fontSize: "13px" }}
              tick={{ fill: textColor }}
              tickFormatter={(value) => `$${formatAxisValue(value, "ARS")} ARS`}
              axisLine={false}
              tickLine={false}
              domain={domainArs}
              allowDataOverflow={false}
              hide={maxArs === 0 || !showArs}
              ticks={maxArs > 0 ? [0, maxArs * 0.5, maxArs] : []}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke={axisColor}
              style={{ fontSize: "13px" }}
              tick={{ fill: textColor }}
              tickFormatter={(value) => `$${formatAxisValue(value, "USD")} USD`}
              axisLine={false}
              tickLine={false}
              domain={domainUsd}
              allowDataOverflow={false}
              hide={maxUsd === 0 || !showUsd}
              ticks={maxUsd > 0 ? [0, maxUsd * 0.5, maxUsd] : []}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              shared={true}
              trigger="hover"
              filterNull={true}
              offset={20}
            />
            {/* ARS primero (verde esmeralda) - se renderiza primero, queda atrás */}
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="ars"
              stroke="#10B981"
              strokeWidth={4}
              fillOpacity={0.8}
              fill="url(#colorArs)"
              dot={(props: any) => {
                // Mostrar punto pequeño solo si es un valor real (no interpolado)
                const data = props.payload;
                if (data?.isRealArs && data?.ars > 0) {
                  return (
                    <circle
                      key={`dot-ars-${props.index}`}
                      cx={props.cx}
                      cy={props.cy}
                      r={2.5}
                      fill="#10B981"
                      stroke="#fff"
                      strokeWidth={1}
                      opacity={0.8}
                    />
                  );
                }
                return false as any;
              }}
              activeDot={(props: any) => {
                // Mostrar activeDot solo si el tooltip está activo, hay un valor ARS > 0 Y es REAL
                const data = props.payload;
                const arsValue = Number(data?.ars) || 0;
                const isRealArs = data?.isRealArs ?? false;
                if ((activeDataKey === "both" || activeDataKey === "ars") && arsValue > 0 && isRealArs) {
                  return (
                    <circle
                      cx={props.cx}
                      cy={props.cy}
                      r={8}
                      fill="#10B981"
                      stroke="#fff"
                      strokeWidth={2.5}
                    />
                  );
                }
                return false as any;
              }}
              connectNulls={true}
              isAnimationActive={true}
              name="ARS"
              hide={maxArs === 0 || !showArs}
            />
            {/* USD después (violeta) - se renderiza después, queda adelante */}
            <Area
              yAxisId="right"
              type="monotone"
              dataKey="usd"
              stroke="#8B5CF6"
              strokeWidth={4}
              fillOpacity={0.8}
              fill="url(#colorUsd)"
              dot={(props: any) => {
                // Mostrar punto pequeño solo si es un valor real (no interpolado)
                const data = props.payload;
                if (data?.isRealUsd && data?.usd > 0) {
                  return (
                    <circle
                      key={`dot-usd-${props.index}`}
                      cx={props.cx}
                      cy={props.cy}
                      r={2.5}
                      fill="#8B5CF6"
                      stroke="#fff"
                      strokeWidth={1}
                      opacity={0.8}
                    />
                  );
                }
                return false as any;
              }}
              activeDot={(props: any) => {
                // Mostrar activeDot solo si el tooltip está activo, hay un valor USD > 0 Y es REAL
                const data = props.payload;
                const usdValue = Number(data?.usd) || 0;
                const isRealUsd = data?.isRealUsd ?? false;
                if ((activeDataKey === "both" || activeDataKey === "usd") && usdValue > 0 && isRealUsd) {
                  return (
                    <circle
                      cx={props.cx}
                      cy={props.cy}
                      r={8}
                      fill="#8B5CF6"
                      stroke="#fff"
                      strokeWidth={2.5}
                    />
                  );
                }
                return false as any;
              }}
              connectNulls={true}
              isAnimationActive={true}
              name="USD"
              hide={maxUsd === 0 || !showUsd}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      {/* Leyenda con puntos de colores - clickeable para toggle */}
      <div className="flex items-center justify-center gap-6 mt-4 mb-10">
        {maxArs > 0 && (
          <button
            onClick={() => setShowArs(!showArs)}
            className="flex items-center gap-2 transition-opacity hover:opacity-80 cursor-pointer"
          >
            <div 
              className={`w-3 h-3 rounded-full transition-all ${
                showArs ? 'bg-[#10B981]' : 'bg-[#10B981]/30'
              }`}
            ></div>
            <span 
              className={`text-sm font-medium transition-all ${
                showArs ? 'text-white/80' : 'text-white/40'
              }`}
            >
              Pesos argentinos
            </span>
          </button>
        )}
        {maxUsd > 0 && (
          <button
            onClick={() => setShowUsd(!showUsd)}
            className="flex items-center gap-2 transition-opacity hover:opacity-80 cursor-pointer"
          >
            <div 
              className={`w-3 h-3 rounded-full transition-all ${
                showUsd ? 'bg-[#8B5CF6]' : 'bg-[#8B5CF6]/30'
              }`}
            ></div>
            <span 
              className={`text-sm font-medium transition-all ${
                showUsd ? 'text-white/80' : 'text-white/40'
              }`}
            >
              Dólares
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
