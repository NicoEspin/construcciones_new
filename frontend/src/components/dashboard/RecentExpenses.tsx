"use client";

import { useRouter } from "next/navigation";
import { type Expense } from "@lib/api";

interface RecentExpensesProps {
  expenses: Expense[];
  loading?: boolean;
}

function formatCurrency(amount: number, currency: "ARS" | "USD"): string {
  const formatted = amount.toLocaleString("es-AR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
  return `$${formatted}`;
}

export function RecentExpenses({ expenses, loading }: RecentExpensesProps) {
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

  if (expenses.length === 0) {
    return (
      <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-white">
            Gastos recientes
          </h3>
        </div>
        <div className="text-sm text-white/60 text-center py-4">
          No hay gastos recientes
        </div>
      </div>
    );
  }

  const displayedExpenses = expenses.slice(0, 2);

  return (
    <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-[15.3px] relative w-[411px] min-h-[200px]">
      <div className="flex items-center justify-between mb-[30px]">
        <h3 className="text-[24px] font-bold text-white font-satoshi">
          Gastos recientes
        </h3>
        <button
          onClick={() => router.push("/expenses")}
          className="w-[34.38px] h-[34.38px] rounded-full bg-muros-orange flex items-center justify-center hover:bg-orange-500 transition-colors"
          aria-label="Ver más gastos"
          title="Ver más gastos"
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
      <div className="space-y-[12px]">
        {displayedExpenses.map((expense) => (
          <div
            key={expense._id}
            className="flex items-start justify-between"
          >
            <div className="flex-1 min-w-0">
              {/* Información de origen (General u Obra) */}
              <p className="text-[14px] font-medium text-white/80 font-satoshi mb-[6px]">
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
              <p className="text-[20px] font-medium text-white font-satoshi mb-[12px]">
                {expense.proveedor || expense.comentario || "Sin descripción"}
              </p>
              <p className="text-[12px] font-light text-white/60 font-satoshi">
                {new Date(expense.fecha).toLocaleDateString("es-AR")}
              </p>
            </div>
            <div className="flex items-center justify-center ml-[67.5px] flex-shrink-0 gap-[12.6px]">
              <p className="text-[18.57px] font-black text-white font-satoshi">
                {formatCurrency(expense.monto, expense.moneda || "ARS")}
              </p>
              <span className={`w-[36.1px] h-[21.8px] rounded flex items-center justify-center text-[12.33px] font-black font-satoshi ${
                (expense.moneda || "ARS") === "USD"
                  ? "bg-emerald-600 text-white"
                  : "bg-blue-600 text-white"
              }`}>
                {expense.moneda || "ARS"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
