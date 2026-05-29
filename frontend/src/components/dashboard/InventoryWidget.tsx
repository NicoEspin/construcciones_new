"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getLowStockItems, type InventoryItem } from "@lib/api";
import { useAuthStore } from "@store/authStore";

export function InventoryWidget() {
  const router = useRouter();
  const { isHydrated, token } = useAuthStore();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isHydrated || !token) return;
    void loadLowStockItems();
  }, [isHydrated, token]);

  async function loadLowStockItems() {
    try {
      setLoading(true);
      const res = await getLowStockItems();
      if (res.success && res.data) {
        setItems(res.data.slice(0, 3)); // Máximo 3 items
      }
    } catch (error) {
      console.error("Error al cargar items con stock bajo:", error);
    } finally {
      setLoading(false);
    }
  }

  const categoriaLabels: Record<string, string> = {
    material: "Material",
    herramienta: "Herramienta",
    equipo: "Equipo",
    insumo: "Insumo",
    otro: "Otro",
  };

  if (!isHydrated || loading) {
    return (
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 p-4 h-[210px] md:h-[230px] flex items-center justify-center">
        <p className="text-white/50 text-sm">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 p-4 h-[210px] md:h-[230px] flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm md:text-base font-semibold text-white">
          Stock Bajo
        </h3>
        <button
          onClick={() => router.push("/inventory")}
          className="w-8 h-8 rounded-lg bg-muros-orange flex items-center justify-center hover:bg-orange-600 transition-all group"
          aria-label="Ver inventario"
        >
          <svg
            className="w-4 h-4 text-white transform group-hover:rotate-45 transition-transform"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-hidden">
        {items.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-white/50 text-xs md:text-sm text-center">
              No hay items con stock bajo
            </p>
          </div>
        ) : (
          <div className="space-y-2 h-full overflow-y-auto">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex items-start gap-2 p-2 rounded-lg bg-red-500/10 border border-red-500/20"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs md:text-sm font-medium text-white truncate">
                    {item.nombre}
                  </p>
                  <p className="text-xs text-white/60">
                    {item.stockActual} {item.unidad} (mín: {item.stockMinimo})
                  </p>
                </div>
              </div>
            ))}
            {items.length >= 3 && (
              <p className="text-xs md:text-sm text-white/60 text-center pt-1">
                +{items.length - 3} más
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
