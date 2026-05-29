"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PrivateShell } from "@components/layout/PrivateShell";
import {
  getExpenses,
  getProjects,
  createExpense,
  updateExpense,
  deleteExpense,
  type Expense,
  type Project,
  apiClient
} from "@lib/api";
import { EditIcon, DeleteIcon } from "@components/icons";
import { Input, Select, Textarea, DatePicker, CustomSelect } from "@components/ui";
import { useAuthStore } from "@store/authStore";
import { useSystemSettings } from "../../hooks/useSystemSettings";

// Helper para formatear montos: muestra solo "$" para USD y "$" para ARS
function formatCurrency(amount: number, currency: "ARS" | "USD"): string {
  const formatted = amount.toLocaleString("es-AR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return `$${formatted}`;
}

function ExpensesContent() {
  const router = useRouter();
  const { user, token, isHydrated } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const searchParams = useSearchParams();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  
  // Filtros
  const [filterObra, setFilterObra] = useState<string>("");
  const [filterFechaDesde, setFilterFechaDesde] = useState<string>("");
  const [filterFechaHasta, setFilterFechaHasta] = useState<string>("");

  const [formData, setFormData] = useState<{
    fecha: string;
    monto: string;
    moneda: "ARS" | "USD";
    tipo: Expense["tipo"];
    obraId: string;
    proveedor: string;
    comentario: string;
    comprobante: File | null;
  }>({
    fecha: new Date().toISOString().split("T")[0],
    monto: "",
    moneda: "ARS",
    tipo: "material",
    obraId: "general",
    proveedor: "",
    comentario: "",
    comprobante: null
  });

  // Estado para mostrar la tasa de cambio y un preview del equivalente
  const [usdArsRate, setUsdArsRate] = useState<number | null>(null);
  const [usdArsSource, setUsdArsSource] = useState<string | null>(null);

  const { systemSettings } = useSystemSettings();
  const appliedDefaultCurrency = useRef(false);

  // Aplicar moneda por defecto del sistema (solo una vez cuando cargan las config)
  useEffect(() => {
    if (systemSettings?.defaultCurrency && !appliedDefaultCurrency.current) {
      appliedDefaultCurrency.current = true;
      setFormData((prev) => ({ ...prev, moneda: systemSettings.defaultCurrency }));
    }
  }, [systemSettings?.defaultCurrency]);

  useEffect(() => {
    const isNew = searchParams.get("new") === "true";
    const obraIdFromQuery = searchParams.get("obraId");

    if (isNew) {
      setShowForm(true);

      // Si viene una obra específica desde la URL, preseleccionarla en el formulario
      if (obraIdFromQuery) {
        setFormData((prev) => ({
          ...prev,
          obraId: obraIdFromQuery
        }));
      }
    }

    // Solo cargar proyectos cuando isHydrated=true Y token existe
    if (isHydrated && token) {
      // console.log("[Expenses] isHydrated=true y token disponible - Cargando proyectos");
      loadProjects();
      // Cargar tasa USD/ARS para mostrar en el formulario
      loadUsdArsRate();
    } else {
      // console.log("[Expenses] Esperando hydrate() o token - No cargando proyectos");
    }
  }, [isHydrated, token, searchParams]);

  async function loadUsdArsRate() {
    try {
      const res = await apiClient.get("/expenses/fx/usd-ars");
      if (res.data?.success) {
        setUsdArsRate(res.data.rate);
        setUsdArsSource(res.data.source || null);
      }
    } catch (err) {
      // En caso de error, no bloqueamos nada; simplemente no mostramos la tasa
      console.error("[Expenses] Error al obtener tasa USD/ARS:", err);
    }
  }

  useEffect(() => {
    // Solo cargar gastos cuando isHydrated=true Y token existe
    if (!isHydrated || !token) {
      // console.log("[Expenses] Esperando hydrate() o token - No cargando gastos");
      return;
    }
    
    // console.log("[Expenses] isHydrated=true y token disponible - Cargando gastos");
    loadExpenses();
  }, [filterObra, filterFechaDesde, filterFechaHasta, isHydrated, token]);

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

  async function loadExpenses() {
    setLoading(true);
    setError(null);
    try {
      const params: { limit: number; obraId?: string; fechaDesde?: string; fechaHasta?: string } = { limit: 50 };
      
      if (filterObra && filterObra !== "all") {
        params.obraId = filterObra === "general" ? "general" : filterObra;
      }
      
      if (filterFechaDesde) {
        params.fechaDesde = filterFechaDesde;
      }
      
      if (filterFechaHasta) {
        params.fechaHasta = filterFechaHasta;
      }
      
      const res = await getExpenses(params);
      if (!res.success) throw new Error(res.message);
      setExpenses(res.data || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al cargar gastos"
      );
    } finally {
      setLoading(false);
    }
  }

  function handleClearFilters() {
    setFilterObra("");
    setFilterFechaDesde("");
    setFilterFechaHasta("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!formData.fecha?.trim()) {
      setError("Selecciona la fecha del gasto");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("fecha", formData.fecha);
    formDataToSend.append("monto", formData.monto);
    formDataToSend.append("moneda", formData.moneda);
    formDataToSend.append("tipo", formData.tipo);
    formDataToSend.append(
      "obraId",
      formData.obraId === "general" ? "general" : formData.obraId
    );
    formDataToSend.append("proveedor", formData.proveedor);
    formDataToSend.append("comentario", formData.comentario);
    if (formData.comprobante) {
      formDataToSend.append("comprobante", formData.comprobante);
    }

    try {
      if (editing) {
        await updateExpense(editing._id, formDataToSend);
      } else {
        await createExpense(formDataToSend);
        // Disparar evento para actualizar notificaciones inmediatamente
        window.dispatchEvent(new Event('notification-update'));
      }
      setShowForm(false);
      setEditing(null);
      setFormData({
        fecha: new Date().toISOString().split("T")[0],
        monto: "",
        moneda: "ARS",
        tipo: "material",
        obraId: "general",
        proveedor: "",
        comentario: "",
        comprobante: null
      });
      loadExpenses();
      // Disparar evento para refrescar gráfico en dashboard
      window.dispatchEvent(new Event("expense-created"));
      router.replace("/expenses");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al guardar gasto"
      );
    }
  }

  async function handleEdit(expense: Expense) {
    setEditing(expense);
    // Formatear fecha para input date (YYYY-MM-DD)
    const fechaDate = new Date(expense.fecha);
    const fechaStr = fechaDate.toISOString().split("T")[0];
    
    // Extraer obraId: puede ser string, objeto populado, o null
    let obraIdValue = "general";
    if (expense.obraId) {
      if (typeof expense.obraId === 'string') {
        obraIdValue = expense.obraId;
      } else if (typeof expense.obraId === 'object' && expense.obraId !== null && '_id' in expense.obraId) {
        obraIdValue = (expense.obraId as { _id: string })._id;
      }
    }
    
    setFormData({
      fecha: fechaStr,
      monto: expense.monto.toString(),
      moneda: expense.moneda || "ARS",
      tipo: expense.tipo,
      obraId: obraIdValue,
      proveedor: expense.proveedor || "",
      comentario: expense.comentario || "",
      comprobante: null
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar este gasto?")) return;
    try {
      await deleteExpense(id);
      loadExpenses();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Error al eliminar gasto"
      );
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

  return (
    <PrivateShell>
      <div className="space-y-4 pb-6 pt-4">
        {/* Botón cargar gasto */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full rounded-full bg-muros-orange text-white text-center font-semibold py-3.5 text-base shadow-sm hover:bg-orange-500 transition"
          >
            + Cargar Gasto
          </button>
        )}

        {/* Filtros */}
        {!showForm && (
          <div className="space-y-4">
            {/* Título y botón limpiar */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white drop-shadow-sm">
                Filtros
              </h3>
              {(filterObra || filterFechaDesde || filterFechaHasta) && (
                <button
                  onClick={handleClearFilters}
                  className="text-sm font-medium text-orange-400 hover:text-orange-300 underline drop-shadow-sm"
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                >
                  Limpiar
                </button>
              )}
            </div>
            
            {/* Filtros en grid compacto */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Filtro por obra */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-white/90 drop-shadow-sm">
                  Obra
                </label>
                <CustomSelect
                  value={filterObra}
                  onChange={setFilterObra}
                  options={[
                    { value: "all", label: "Todas las obras" },
                    { value: "general", label: "Gastos Generales" },
                    ...projects.map((p) => ({ value: p._id, label: p.nombre }))
                  ]}
                  placeholder="Seleccionar obra"
                  className="py-2.5 text-sm md:text-base"
                />
              </div>

              {/* Filtro fecha desde */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-white/90 drop-shadow-sm">
                  Desde
                </label>
                <DatePicker
                  value={filterFechaDesde}
                  onChange={setFilterFechaDesde}
                  placeholder="dd/mm/aaaa"
                  className="py-2.5 text-sm md:text-base"
                />
              </div>

              {/* Filtro fecha hasta */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-white/90 drop-shadow-sm">
                  Hasta
                </label>
                <DatePicker
                  value={filterFechaHasta}
                  onChange={setFilterFechaHasta}
                  placeholder="dd/mm/aaaa"
                  className="py-2.5 text-sm md:text-base"
                />
              </div>
            </div>
          </div>
        )}

        {/* Modal crear/editar */}
        {showForm && (
          <>
            <div
              className="fixed inset-0 bg-black/60 z-[100]"
              onClick={() => {
                setShowForm(false);
                setEditing(null);
                router.replace("/expenses");
              }}
            />
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="muros-modal-panel bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg w-full max-w-2xl p-6 my-auto">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-white">
                    {editing ? "Editar Gasto" : "Nuevo Gasto"}
                  </h2>
                  <button
                    onClick={() => {
                      setShowForm(false);
                      setEditing(null);
                      router.replace("/expenses");
                    }}
                    className="text-white/70 text-xl hover:text-white"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Fecha *
                    </label>
                    <DatePicker
                      value={formData.fecha}
                      onChange={(fecha) => setFormData({ ...formData, fecha })}
                      placeholder="dd/mm/aaaa"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-white mb-2">
                        Monto *
                      </label>
                      <Input
                        type="number"
                        step="0.01"
                        min={0}
                        value={formData.monto}
                        onChange={(e) =>
                          setFormData({ ...formData, monto: e.target.value })
                        }
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">
                        Moneda *
                      </label>
                      <CustomSelect
                        value={formData.moneda}
                        onChange={(v) => setFormData({ ...formData, moneda: v as "ARS" | "USD" })}
                        options={[
                          { value: "ARS", label: "ARS" },
                          { value: "USD", label: "USD" }
                        ]}
                        placeholder="Moneda"
                        required
                      />
                    </div>
                  </div>

              {/* Info de tipo de cambio y preview de conversión (solo visual, no lógica de negocio) */}
              {usdArsRate && (
                <div className="text-sm text-white/70">
                  <p>
                    Dólar oficial (venta):{" "}
                    <span className="font-semibold text-white">
                      {usdArsRate.toLocaleString("es-AR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}{" "}
                      ARS / USD
                    </span>
                    {usdArsSource && (
                      <span className="ml-1 text-white/50">
                        ({usdArsSource})
                      </span>
                    )}
                  </p>
                  {formData.moneda === "USD" && formData.monto && (
                    <p className="mt-1">
                      Equivalente aproximado en ARS:{" "}
                      <span className="font-semibold text-emerald-300">
                        {(
                          parseFloat(formData.monto || "0") * usdArsRate
                        ).toLocaleString("es-AR", {
                          style: "currency",
                          currency: "ARS",
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2
                        })}
                      </span>
                    </p>
                  )}
                  {formData.moneda === "ARS" && formData.monto && (
                    <p className="mt-1">
                      Equivalente aproximado en USD:{" "}
                      <span className="font-semibold text-emerald-300">
                        {(
                          parseFloat(formData.monto || "0") / usdArsRate
                        ).toLocaleString("es-AR", {
                          style: "currency",
                          currency: "USD",
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2
                        })}
                      </span>
                    </p>
                  )}
                </div>
              )}

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Tipo *
                    </label>
                    <CustomSelect
                      value={formData.tipo}
                      onChange={(v) => setFormData({ ...formData, tipo: v as Expense["tipo"] })}
                      options={[
                        { value: "material", label: "Material" },
                        { value: "mano de obra", label: "Mano de Obra" },
                        { value: "flete", label: "Flete" },
                        { value: "comida", label: "Comida" },
                        { value: "servicios", label: "Servicios" },
                        { value: "alquileres", label: "Alquileres" },
                        { value: "sueldos", label: "Sueldos" },
                        { value: "gastos fijos", label: "Gastos Fijos" },
                        { value: "programas", label: "Programas/Software" },
                        { value: "mantenimiento", label: "Mantenimiento" },
                        { value: "combustible", label: "Combustible" },
                        { value: "herramientas", label: "Herramientas" },
                        { value: "seguros", label: "Seguros" },
                        { value: "impuestos", label: "Impuestos" },
                        { value: "otros", label: "Otros" }
                      ]}
                      placeholder="Tipo de gasto"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Obra
                    </label>
                    <CustomSelect
                      value={formData.obraId}
                      onChange={(v) => setFormData({ ...formData, obraId: v })}
                      options={[
                        { value: "general", label: "Gasto General" },
                        ...projects.map((p) => ({ value: p._id, label: p.nombre }))
                      ]}
                      placeholder="Seleccionar obra"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Proveedor
                    </label>
                    <Input
                      type="text"
                      value={formData.proveedor}
                      onChange={(e) =>
                        setFormData({ ...formData, proveedor: e.target.value })
                      }
                      placeholder="Nombre del proveedor"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Comentario *
                    </label>
                    <Textarea
                      value={formData.comentario}
                      onChange={(e) =>
                        setFormData({ ...formData, comentario: e.target.value })
                      }
                      rows={3}
                      placeholder="Descripción del gasto"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Comprobante (opcional)
                    </label>
                    <div className="space-y-2">
                      <Input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setFormData({ ...formData, comprobante: file });
                          }
                        }}
                      />
                      {formData.comprobante && (
                        <div className="flex items-center gap-2 text-sm text-white/80 bg-white/10 rounded-lg px-3 py-2">
                          <span>📎</span>
                          <span className="flex-1 truncate">{formData.comprobante.name}</span>
                          <span className="text-white/60">
                            {(formData.comprobante.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-white/60">
                        Puedes subir una imagen o PDF. En mobile puedes elegir entre cámara o galería.
                      </p>
                    </div>
                  </div>

                  {error && (
                    <p className="text-sm text-red-300 bg-red-500/20 border border-red-500/30 rounded-xl px-4 py-3">
                      {error}
                    </p>
                  )}

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditing(null);
                        router.replace("/expenses");
                      }}
                      className="flex-1 rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm text-white py-3 px-4 text-base font-medium hover:bg-white/20 transition"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 rounded-xl bg-muros-orange text-white py-3 px-4 text-base font-semibold hover:bg-orange-500 transition"
                    >
                      {editing ? "Guardar" : "Crear"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </>
        )}

        {/* Lista de gastos - estilo \"Últimos gastos\" como en el dashboard */}
        <div className="mt-6 md:mt-8">
        {loading ? (
          <div className="text-center py-8 text-white/70 text-base md:text-sm">
            Cargando...
          </div>
        ) : error && !showForm ? (
          <div className="text-center py-8 text-red-300 text-base md:text-sm">
            {error}
          </div>
        ) : expenses.length === 0 ? (
          <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg px-4 md:px-3 py-6 md:py-4 text-center">
            <h2 className="text-base font-semibold text-white mb-2">
              Todos los gastos
            </h2>
            <div className="border-b border-white/10 mb-3 -mx-4 md:-mx-3" />
            <p className="text-sm text-white/60">No hay gastos registrados</p>
          </div>
        ) : (
          <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg px-4 md:px-3 py-4 md:py-3">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-white">
                Todos los gastos ({expenses.length})
              </h2>
            </div>
            <div className="border-b border-white/10 mb-3 -mx-4 md:-mx-3" />
            <div className="space-y-2">
              {expenses.map((expense) => (
                <div
                  key={expense._id}
                  className="flex items-start justify-between py-2.5 border-b border-white/10 last:border-0"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base font-semibold text-white">
                        {formatCurrency(expense.monto, expense.moneda || "ARS")}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-sm font-medium ${
                          (expense.moneda || "ARS") === "USD"
                            ? "bg-emerald-600 text-white"
                            : "bg-blue-600 text-white"
                        }`}
                      >
                        {expense.moneda || "ARS"}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-xs md:text-sm font-medium bg-white/20 text-white">
                        {tipoLabels[expense.tipo] || expense.tipo}
                      </span>
                    </div>
                    {/* Información de origen (General u Obra) */}
                    <p className="text-sm font-medium text-white/70 mb-1">
                      {(() => {
                        if (!expense.obraId || expense.obraId === "general" || expense.obraId === null) {
                          return "Gasto General";
                        }
                        if (typeof expense.obraId === "object" && expense.obraId.nombre) {
                          return expense.obraId.nombre;
                        }
                        // Fallback: buscar en la lista de proyectos si tenemos el ID
                        const obra = projects.find(p => p._id === expense.obraId);
                        return obra ? obra.nombre : "Obra";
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
                        Cargado por:{" "}
                        {(() => {
                          const nombre = expense.creadoPor.nombre || "";
                          const apellido = expense.creadoPor.apellido || "";
                          const nombreCompleto = `${nombre} ${apellido}`.trim();
                          return nombreCompleto || expense.creadoPor.email;
                        })()}
                      </p>
                    )}
                    <p className="text-sm text-white/60 mt-1">
                      {new Date(expense.fecha).toLocaleDateString("es-AR")}
                    </p>
                    {/* Información de conversión si existe una moneda de proyecto distinta */}
                    {expense.monedaProyecto &&
                      expense.montoEnMonedaProyecto != null &&
                      expense.monedaProyecto === "USD" &&
                      expense.moneda !== "USD" && (
                        <p className="text-sm mt-1">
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
                    {expense.comprobanteUrl && (
                      <div className="mt-2">
                        {expense.comprobanteUrl.toLowerCase().endsWith(".pdf") ? (
                          <a
                            href={expense.comprobanteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-muros-orange underline font-semibold hover:text-orange-500"
                          >
                            📄 Ver PDF{" "}
                            <span className="text-white/70 font-normal">
                              (Comprobante)
                            </span>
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
                  <div className="flex flex-col items-end gap-1 ml-3">
                    {/* Solo mostrar botón editar si es admin o si es el creador */}
                    {(isAdmin || (expense.creadoPor && expense.creadoPor._id === user?.id)) && (
                      <button
                        onClick={() => handleEdit(expense)}
                        className="text-white/70 hover:text-white p-1"
                        title="Editar"
                      >
                        <EditIcon className="w-5 h-5" />
                      </button>
                    )}
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(expense._id)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Eliminar"
                      >
                        <DeleteIcon className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
    </PrivateShell>
  );
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={
      <PrivateShell>
        <div className="pt-4">
          <div className="text-center py-8 text-slate-500 text-base md:text-sm">
            Cargando...
          </div>
        </div>
      </PrivateShell>
    }>
      <ExpensesContent />
    </Suspense>
  );
}
