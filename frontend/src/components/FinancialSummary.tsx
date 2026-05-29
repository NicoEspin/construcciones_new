"use client";

import { useEffect, useState } from "react";
import { getFinancialSummary, type FinancialSummary } from "@lib/api";

interface FinancialSummaryProps {
  projectId: string;
  className?: string;
}

/**
 * Componente reutilizable de Resumen Financiero
 * 
 * Muestra métricas clave de un proyecto:
 * - Presupuesto total
 * - Estimación interna de gasto
 * - Gasto real acumulado
 * - Diferencia vs estimado
 * - Resultado esperado (ganancia/pérdida)
 * 
 * Diseño: Minimalista, profesional, ejecutivo
 */
export function FinancialSummary({ projectId, className = "" }: FinancialSummaryProps) {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSummary();
  }, [projectId]);

  async function loadSummary() {
    setLoading(true);
    setError(null);
    try {
      const res = await getFinancialSummary(projectId);
      if (res.success) {
        setSummary(res.data);
      } else {
        setError(res.message || "Error al cargar resumen");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al cargar resumen");
    } finally {
      setLoading(false);
    }
  }

  // Helper para formatear moneda
  function formatCurrency(amount: number | null, currency: "ARS" | "USD"): string {
    if (amount === null || amount === undefined) return "—";
    return amount.toLocaleString("es-AR", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    });
  }

  // Helper para obtener color según estado
  function getStatusColor(status: string): string {
    switch (status) {
      case "positive":
        return "text-emerald-600 bg-emerald-50 border-emerald-200";
      case "warning":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "danger":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-slate-600 bg-slate-50 border-slate-200";
    }
  }

  if (loading) {
    return (
      <div className={`bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-6 ${className}`}>
        <div className="text-center py-4 text-white/60 text-sm">Cargando resumen...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-6 ${className}`}>
        <div className="text-center py-4 text-red-300 text-sm">{error}</div>
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  // Estado vacío: no hay datos financieros definidos
  if (summary.status === "empty") {
    return (
      <div className={`bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-6 ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Resumen Financiero</h3>
        </div>
        <div className="text-center py-6">
          <p className="text-sm text-white/70 mb-2">Aún no definido</p>
          <p className="text-sm text-white/60">
            Define presupuesto y estimación para ver el resumen
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white/15 backdrop-blur-lg rounded-2xl border border-white/30 shadow-lg p-4 md:p-6 ${className}`}>
      {/* Header con estado */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Resumen Financiero</h3>
        {summary.statusMessage && (
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
              summary.status
            )}`}
          >
            {summary.statusMessage}
          </span>
        )}
      </div>
      <p className="text-sm text-white/60 mb-3">
        Todos los montos del resumen están expresados en{" "}
        <span className="font-semibold">
          {summary.currency === "USD" ? "US$" : "ARS"}
        </span>
        . Los gastos en otras monedas se convierten usando la cotización guardada en cada gasto.
      </p>

      {/* Grid de métricas */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        {/* Presupuesto Total */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 md:p-4 border border-white/20">
          <p className="text-sm text-white/70 mb-1">Presupuesto Total</p>
          <p className="text-lg md:text-xl font-bold text-white">
            {formatCurrency(summary.budgetTotal, summary.currency)}
          </p>
        </div>

        {/* Estimado a Gastar */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 md:p-4 border border-white/20">
          <p className="text-sm text-white/70 mb-1">Estimado a Gastar</p>
          <p className="text-lg md:text-xl font-bold text-white">
            {formatCurrency(summary.estimatedCost, summary.currency)}
          </p>
        </div>

        {/* Gasto Real Acumulado */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 md:p-4 border border-white/20">
          <p className="text-sm text-white/70 mb-1">Gasto Real</p>
          <p className="text-lg md:text-xl font-bold text-white">
            {formatCurrency(summary.actualExpenses, summary.currency)}
          </p>
        </div>

        {/* Diferencia vs Estimado */}
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 md:p-4 border border-white/20">
          <p className="text-sm text-white/70 mb-1">Diferencia vs Estimado</p>
          <p
            className={`text-lg md:text-xl font-bold ${
              summary.differenceVsEstimated !== null && summary.differenceVsEstimated > 0
                ? "text-red-300"
                : summary.differenceVsEstimated !== null && summary.differenceVsEstimated < 0
                ? "text-emerald-300"
                : "text-white"
            }`}
          >
            {summary.differenceVsEstimated !== null
              ? `${summary.differenceVsEstimated > 0 ? "+" : ""}${formatCurrency(
                  summary.differenceVsEstimated,
                  summary.currency
                )}`
              : "—"}
          </p>
        </div>
      </div>

      {/* Resultado Esperado (destacado) */}
      {summary.expectedResult !== null && (
        <div className="mt-4 pt-4 border-t border-white/20">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-white/90">Resultado Esperado</p>
            <p
              className={`text-2xl md:text-3xl font-bold ${
                summary.expectedResult >= 0 ? "text-emerald-300" : "text-red-300"
              }`}
            >
              {formatCurrency(summary.expectedResult, summary.currency)}
            </p>
          </div>
          {summary.expectedResult >= 0 && (
            <p className="text-sm text-emerald-300 mt-1">Ganancia proyectada</p>
          )}
          {summary.expectedResult < 0 && (
            <p className="text-sm text-red-300 mt-1">Pérdida proyectada</p>
          )}
        </div>
      )}

      {/* Desglose por moneda (si hay gastos en ambas) */}
      {(summary.expensesByCurrency.ARS > 0 && summary.expensesByCurrency.USD > 0) && (
        <div className="mt-4 pt-4 border-t border-white/20">
          <p className="text-sm text-white/70 mb-2">Desglose por moneda</p>
          <div className="flex gap-4 text-sm">
            <div>
              <span className="text-white/80">ARS:</span>{" "}
              <span className="font-semibold text-white">
                {formatCurrency(summary.expensesByCurrency.ARS, "ARS")}
              </span>
            </div>
            <div>
              <span className="text-white/80">USD:</span>{" "}
              <span className="font-semibold text-white">
                {formatCurrency(summary.expensesByCurrency.USD, "USD")}
              </span>
            </div>
          </div>
          <p className="mt-2 text-sm text-white/60">
            Este resumen combina gastos en ARS y USD convirtiéndolos a{" "}
            {summary.currency === "USD" ? "US$" : "ARS"} con la tasa de cambio
            registrada en cada gasto. Puedes ver el detalle de cada conversión
            en la lista de gastos de la obra.
          </p>
        </div>
      )}
    </div>
  );
}
