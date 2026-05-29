import axios from "axios";
import { deleteCookie } from "./cookies";

/**
 * Base URL del API.
 * - Si NEXT_PUBLIC_API_URL está definido, se usa (producción o IP fija).
 * - En el navegador sin variable: mismo origen + `/api` (proxy en next.config → backend).
 *   Así se evita "Network Error" al abrir el front por localhost y tener la API en otra IP.
 * - En SSR: backend local (o INTERNAL_API_URL).
 */
function getApiBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_API_URL;
  if (explicit) return explicit;
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api`;
  }
  const internal =
    process.env.INTERNAL_API_URL || "http://127.0.0.1:3001";
  return `${internal.replace(/\/$/, "")}/api`;
}

export const apiClient = axios.create({
  timeout: 15000,
  withCredentials: true // Necesario para recibir cookies del servidor (Set-Cookie)
});

// Variable para almacenar referencia a authStore (evita import circular)
let authStoreRef: any = null;

// Interceptor de request: base URL dinámica + token en memoria (desde authStore)
apiClient.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl();
  if (typeof window !== "undefined") {
    // Obtener token solo desde authStore (memoria)
    try {
      // Import dinámico para evitar import circular
      if (!authStoreRef) {
        authStoreRef = require("@store/authStore");
      }
      const token = authStoreRef.useAuthStore.getState().token;
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // authStore puede no estar disponible, continuar sin token
    }
  }
  return config;
});

// Variable para evitar loops de refresh automático
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

// Función para procesar cola de requests fallidos después de refresh
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Interceptor de respuesta para manejar errores de autenticación y refresh automático
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si es 401 y no es un request de refresh ni login/register
    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh") &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/register")
    ) {
      const errorMessage = error.response?.data?.message || "";

      // Solo intentar refresh si es error de token (no otros 401)
      // NO intentar refresh durante el arranque (hydrate() ya lo maneja)
      if (
        (errorMessage.includes("token") ||
        errorMessage.includes("Token") ||
        errorMessage.includes("autenticación") ||
        errorMessage.includes("No se proporcionó token") ||
        errorMessage.includes("expirado") ||
        errorMessage.includes("Token expirado")) &&
        // Verificar que no estamos en proceso de hydrate (evitar interferencia)
        typeof window !== "undefined"
      ) {
        // Verificar si authStore está hidratado (si no, hydrate() se encargará)
        try {
          if (!authStoreRef) {
            authStoreRef = require("@store/authStore");
          }
          const isHydrated = authStoreRef.useAuthStore.getState().isHydrated;
          
          // Solo hacer refresh automático si ya está hidratado (no durante arranque)
          if (!isHydrated) {
            return Promise.reject(error);
          }
        } catch (e) {
          // authStore no disponible, continuar con refresh
        }

        // Si ya hay un refresh en proceso, encolar este request
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return apiClient(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        // Marcar que estamos refrescando
        isRefreshing = true;
        originalRequest._retry = true;

        try {
          const refreshResponse = await refreshTokenApi();

          if (refreshResponse.success && refreshResponse.data?.token) {
            const newToken = refreshResponse.data.token;
            const newUser = refreshResponse.data.user;

            // Actualizar authStore (solo en memoria, sin cookies ni localStorage)
            try {
              const { useAuthStore } = await import("@store/authStore");
              useAuthStore.getState().login({ user: newUser, token: newToken });
            } catch (e) {
              console.error("[API] Error al actualizar authStore:", e);
              throw new Error("Error al actualizar estado de autenticación");
            }

            // Actualizar header de la request original
            originalRequest.headers.Authorization = `Bearer ${newToken}`;

            // Procesar cola de requests pendientes
            processQueue(null, newToken);

            // Reintentar request original con nuevo token
            return apiClient(originalRequest);
          } else {
            throw new Error("Refresh falló: respuesta inválida");
          }
        } catch (refreshError) {
          console.error("[API] Error en refresh:", refreshError);
          processQueue(refreshError, null);

          // Refresh falló → logout limpio
          deleteCookie("refreshToken"); // Limpiar solo refresh token (HTTP-only)

          // Llamar a logout API para revocar refresh token en BD
          try {
            await logoutApi();
          } catch (e) {
            // Ignorar errores de logout API
          }

          // Limpiar authStore (logout limpia memoria y llama a API)
          try {
            const { useAuthStore } = await import("@store/authStore");
            useAuthStore.getState().logout();
          } catch (e) {
            console.error("[API] Error al limpiar authStore:", e);
          }

          // Redirigir a login
          const currentPath = window.location.pathname;
          if (
            !currentPath.includes("/login") &&
            !currentPath.includes("/register") &&
            !currentPath.includes("/forgot-password") &&
            !currentPath.includes("/reset-password")
          ) {
            window.location.href = "/login";
          }

          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
    }

    // Si no es 401 o no es error de token, rechazar normalmente
    return Promise.reject(error);
  }
);

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  nombre?: string;
  apellido?: string;
  invitationToken?: string;
}

export async function loginApi(payload: LoginPayload) {
  const res = await apiClient.post("/auth/login", payload);
  return res.data;
}

export async function checkUsersApi() {
  const res = await apiClient.get("/auth/check-users");
  return res.data;
}

export async function registerApi(payload: RegisterPayload) {
  const res = await apiClient.post("/auth/register", payload);
  return res.data;
}

// Refresh token API
export async function refreshTokenApi() {
  const res = await apiClient.post("/auth/refresh");
  return res.data;
}

// Logout API (revoca refresh token)
export async function logoutApi() {
  const res = await apiClient.post("/auth/logout");
  return res.data;
}

export async function getDashboardStats(
  params?: URLSearchParams | Record<string, string | number | undefined>
) {
  const res = await apiClient.get("/expenses/stats", { params });
  return res.data;
}

// Projects API
export interface Project {
  _id: string;
  nombre: string;
  cliente?: string;
  direccion?: string;
  estado: "activa" | "finalizada" | "pausada";
  budgetTotal?: number | null;
  estimatedCost?: number | null;
  currency?: "ARS" | "USD" | null;
  creadoPor?: {
    _id: string;
    email: string;
    nombre?: string;
    apellido?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface FinancialSummary {
  projectId: string;
  projectName: string;
  currency: "ARS" | "USD";
  budgetTotal: number | null;
  estimatedCost: number | null;
  actualExpenses: number;
  expensesByCurrency: {
    ARS: number;
    USD: number;
  };
  differenceVsEstimated: number | null;
  expectedResult: number | null;
  status: "empty" | "positive" | "warning" | "danger";
  statusMessage: string | null;
  hasBudget: boolean;
  hasEstimation: boolean;
  hasExpenses: boolean;
}

export interface CreateProjectPayload {
  nombre: string;
  cliente?: string;
  direccion?: string;
  estado?: "activa" | "finalizada" | "pausada";
  budgetTotal?: number | null;
  estimatedCost?: number | null;
  currency?: "ARS" | "USD" | null;
}

export async function getProjects(params?: {
  estado?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get("/projects", { params });
  return res.data;
}

export async function getProjectById(id: string) {
  const res = await apiClient.get(`/projects/${id}`);
  return res.data;
}

export async function createProject(payload: CreateProjectPayload) {
  const res = await apiClient.post("/projects", payload);
  return res.data;
}

export async function updateProject(id: string, payload: Partial<CreateProjectPayload>) {
  const res = await apiClient.put(`/projects/${id}`, payload);
  return res.data;
}

export async function deleteProject(id: string) {
  const res = await apiClient.delete(`/projects/${id}`);
  return res.data;
}

export async function getFinancialSummary(projectId: string) {
  const res = await apiClient.get(`/projects/${projectId}/financial-summary`);
  return res.data;
}

// Expenses API
export interface Expense {
  _id: string;
  fecha: string;
  monto: number;
  moneda: "ARS" | "USD";
  // Nuevos campos financieros (opcionales)
  monedaProyecto?: "ARS" | "USD" | null;
  montoEnMonedaProyecto?: number | null;
  tasaCambioUsdArs?: number | null;
  fxSource?: string | null;
  tipo: "material" | "mano de obra" | "flete" | "comida" | "servicios" | "alquileres" | "sueldos" | "gastos fijos" | "programas" | "mantenimiento" | "combustible" | "herramientas" | "seguros" | "impuestos" | "otros";
  obraId?: string | null | {
    _id: string;
    nombre: string;
    estado?: string;
  };
  proveedor?: string;
  comentario?: string;
  comprobanteUrl?: string | null;
  creadoPor: {
    _id: string;
    email: string;
    nombre?: string;
    apellido?: string;
  };
  createdAt: string;
}

export interface CreateExpensePayload {
  fecha?: string;
  monto: number;
  tipo: "material" | "mano de obra" | "flete" | "comida" | "servicios" | "alquileres" | "sueldos" | "gastos fijos" | "programas" | "mantenimiento" | "combustible" | "herramientas" | "seguros" | "impuestos" | "otros";
  obraId?: string | "general";
  proveedor?: string;
  comentario?: string;
  comprobante?: File;
}

export async function getExpenses(params?: {
  obraId?: string;
  tipo?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  year?: number;
  month?: number;
  weekOfMonth?: number;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get("/expenses", { params });
  return res.data;
}

export async function getExpenseById(id: string) {
  const res = await apiClient.get(`/expenses/${id}`);
  return res.data;
}

export async function createExpense(payload: FormData) {
  const res = await apiClient.post("/expenses", payload, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
  return res.data;
}

export async function updateExpense(id: string, payload: FormData | Partial<CreateExpensePayload>) {
  const isFormData = payload instanceof FormData;
  const res = await apiClient.put(`/expenses/${id}`, payload, {
    headers: isFormData
      ? {
          "Content-Type": "multipart/form-data"
        }
      : undefined
  });
  return res.data;
}

export async function deleteExpense(id: string) {
  const res = await apiClient.delete(`/expenses/${id}`);
  return res.data;
}

export async function getRecentExpenses(params?: { limit?: number }) {
  const res = await apiClient.get("/expenses/recent", { params });
  return res.data;
}

// Reports API
export async function generateReport(
  type: "general" | "obra" | "inventory",
  format: "csv" | "pdf" = "csv",
  projectId?: string,
  inventoryParams?: { categoria?: string; estado?: string; obraId?: string; lowStock?: boolean }
) {
  if (type === "general") {
    const res = await apiClient.get("/reports/general", {
      params: { format },
      responseType: format === "pdf" ? "blob" : "text",
      headers: format === "pdf" ? { Accept: "application/pdf" } : {}
    });
    return res.data;
  } else if (type === "inventory") {
    const res = await apiClient.get("/reports/inventory", {
      params: { format, ...inventoryParams },
      responseType: format === "pdf" ? "blob" : "text",
      headers: format === "pdf" ? { Accept: "application/pdf" } : {}
    });
    return res.data;
  } else {
    if (!projectId) throw new Error("Project ID is required for project reports");
    const res = await apiClient.get(`/reports/project/${projectId}`, {
      params: { format },
      responseType: format === "pdf" ? "blob" : "text",
      headers: format === "pdf" ? { Accept: "application/pdf" } : {}
    });
    return res.data;
  }
}

// Auth - Password Recovery API
export async function forgotPasswordApi(email: string) {
  const res = await apiClient.post("/auth/forgot-password", { email });
  return res.data;
}

export async function resetPasswordApi(token: string, password: string) {
  const res = await apiClient.post("/auth/reset-password", { token, password });
  return res.data;
}

// Invitations API
export interface Invitation {
  id: string;
  email: string;
  nombre: string;
  estado: 'pending' | 'accepted' | 'expired' | 'revoked';
  invitadoPor: {
    email: string;
    nombre?: string;
  } | null;
  expiresAt: string;
  acceptedAt: string | null;
  createdAt: string;
  /** Link de registro (solo en desarrollo / al listar pendientes) */
  link?: string;
}

export interface InvitationValidation {
  email: string;
  nombre: string;
  invitadoPor: {
    email: string;
    nombre?: string;
  } | null;
  expiresAt: string;
}

export async function validateInvitationToken(token: string) {
  const res = await apiClient.get("/invitations/validate", { params: { token } });
  return res.data;
}

export async function sendInvitationApi(email: string, nombre?: string) {
  const res = await apiClient.post("/invitations", { email, nombre });
  return res.data;
}

export async function listInvitationsApi(params?: {
  estado?: string;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get("/invitations", { params });
  return res.data;
}

export async function revokeInvitationApi(id: string) {
  const res = await apiClient.patch(`/invitations/${id}/revoke`);
  return res.data;
}

export async function deleteInvitationApi(id: string) {
  const res = await apiClient.delete(`/invitations/${id}`);
  return res.data;
}

// Users API
export interface User {
  id: string;
  email: string;
  nombre?: string;
  apellido?: string;
  role: 'admin' | 'user';
  invitadoPor?: {
    id: string;
    email: string;
    nombre?: string;
    apellido?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
}

export async function getUsersApi() {
  const res = await apiClient.get("/users");
  return res.data;
}

export async function getUserByIdApi(id: string) {
  const res = await apiClient.get(`/users/${id}`);
  return res.data;
}

export async function updateUserRoleApi(id: string, role: 'admin' | 'user') {
  const res = await apiClient.patch(`/users/${id}/role`, { role });
  return res.data;
}

export async function deleteUserApi(id: string) {
  const res = await apiClient.delete(`/users/${id}`);
  return res.data;
}

// Profile API (perfil propio - no requiere admin)
export interface Profile {
  _id: string;
  email: string;
  nombre?: string;
  apellido?: string;
  role: 'admin' | 'user';
  avatarUrl?: string | null;
  invitadoPor?: {
    _id: string;
    email: string;
    nombre?: string;
    apellido?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfilePayload {
  nombre?: string;
  apellido?: string;
  email?: string;
  avatarUrl?: string | null;
}

export interface UpdatePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export async function getMyProfile() {
  const res = await apiClient.get("/users/profile/me");
  return res.data;
}

export async function updateMyProfile(payload: UpdateProfilePayload) {
  const res = await apiClient.put("/users/profile/me", payload);
  return res.data;
}

export async function updateMyPassword(payload: UpdatePasswordPayload) {
  const res = await apiClient.put("/users/profile/me/password", payload);
  return res.data;
}

export async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append("avatar", file);
  const res = await apiClient.post("/users/profile/me/avatar", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
  return res.data;
}

export async function deleteAvatar() {
  const res = await apiClient.delete("/users/profile/me/avatar");
  return res.data;
}

export async function confirmEmailChange(token: string) {
  const res = await apiClient.get("/users/profile/confirm-email", {
    params: { token }
  });
  return res.data;
}

// Notifications API
export interface Notification {
  _id: string;
  userId: string;
  tipo: 'gasto_creado' | 'gasto_importante' | 'reporte_generado' | 'invitacion_aceptada' | 'obra_actualizada' | 'presupuesto_alerta' | 'sistema';
  titulo: string;
  mensaje: string;
  leida: boolean;
  leidaAt: string | null;
  metadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

export async function getMyNotifications(limit = 50, unreadOnly = false) {
  const res = await apiClient.get("/notifications/me", {
    params: { limit, unreadOnly }
  });
  return res.data;
}

export async function getUnreadNotificationCount() {
  const res = await apiClient.get("/notifications/unread-count");
  return res.data;
}

export async function markNotificationAsRead(id: string) {
  const res = await apiClient.patch(`/notifications/${id}/read`);
  return res.data;
}

export async function markAllNotificationsAsRead() {
  const res = await apiClient.patch("/notifications/read-all");
  return res.data;
}

// Tasks API
export interface Task {
  _id: string;
  title: string;
  completed: boolean;
  dueDate?: string | null;
  relatedProject?: {
    _id: string;
    nombre: string;
  } | null;
  createdBy: {
    _id: string;
    email: string;
    nombre?: string;
    apellido?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  dueDate?: string | null;
  relatedProject?: string | null;
}

export interface UpdateTaskPayload {
  title?: string;
  completed?: boolean;
  dueDate?: string | null;
  relatedProject?: string | null;
}

export async function getTasks(filter: 'all' | 'pending' | 'completed' = 'all', limit?: number) {
  const res = await apiClient.get("/tasks", {
    params: { filter, limit }
  });
  return res.data;
}

export async function getPendingTasks() {
  const res = await apiClient.get("/tasks/pending");
  return res.data;
}

export async function getTaskById(id: string) {
  const res = await apiClient.get(`/tasks/${id}`);
  return res.data;
}

export async function createTask(payload: CreateTaskPayload) {
  const res = await apiClient.post("/tasks", payload);
  return res.data;
}

export async function updateTask(id: string, payload: UpdateTaskPayload) {
  const res = await apiClient.put(`/tasks/${id}`, payload);
  return res.data;
}

export async function toggleTask(id: string) {
  const res = await apiClient.patch(`/tasks/${id}/toggle`);
  return res.data;
}

export async function deleteTask(id: string) {
  const res = await apiClient.delete(`/tasks/${id}`);
  return res.data;
}

// Inventory API
export interface InventoryItem {
  _id: string;
  nombre: string;
  descripcion?: string;
  categoria: 'material' | 'herramienta' | 'equipo' | 'insumo' | 'otro';
  unidad: 'unidad' | 'kg' | 'm' | 'm2' | 'm3' | 'litro' | 'otro';
  stockActual: number;
  stockMinimo: number;
  precioUnitario?: number;
  moneda: 'ARS' | 'USD';
  ubicacion?: string;
  proveedor?: string;
  fechaUltimaCompra?: string;
  fechaUltimoUso?: string;
  obraAsociada?: {
    _id: string;
    nombre: string;
    estado: string;
  } | null;
  estado: 'disponible' | 'en_uso' | 'mantenimiento' | 'baja';
  imagenUrl?: string;
  creadoPor: {
    _id: string;
    nombre?: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  _id: string;
  itemId: string;
  tipo: 'entrada' | 'salida' | 'ajuste' | 'transferencia';
  cantidad: number;
  motivo: string;
  obraId?: {
    _id: string;
    nombre: string;
    estado: string;
  } | null;
  precioUnitario?: number;
  moneda: 'ARS' | 'USD';
  comprobanteUrl?: string;
  notas?: string;
  realizadoPor: {
    _id: string;
    nombre?: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateInventoryItemPayload {
  nombre: string;
  descripcion?: string;
  categoria: 'material' | 'herramienta' | 'equipo' | 'insumo' | 'otro';
  unidad: 'unidad' | 'kg' | 'm' | 'm2' | 'm3' | 'litro' | 'otro';
  stockActual?: number;
  stockMinimo?: number;
  precioUnitario?: number;
  moneda?: 'ARS' | 'USD';
  ubicacion?: string;
  proveedor?: string;
  obraAsociada?: string;
  estado?: 'disponible' | 'en_uso' | 'mantenimiento' | 'baja';
  imagenUrl?: string;
}

export interface CreateStockMovementPayload {
  tipo: 'entrada' | 'salida' | 'ajuste' | 'transferencia';
  cantidad: number;
  motivo: string;
  obraId?: string;
  precioUnitario?: number;
  moneda?: 'ARS' | 'USD';
  comprobanteUrl?: string;
  notas?: string;
}

export interface InventoryStats {
  totalItems: number;
  lowStockCount: number;
  valorTotal: number;
  itemsByCategory: Record<string, number>;
}

export async function getInventoryItems(params?: {
  categoria?: string;
  estado?: string;
  obraId?: string;
  search?: string;
  lowStock?: boolean;
  page?: number;
  limit?: number;
}) {
  const res = await apiClient.get("/inventory", { params });
  return res.data;
}

export async function getInventoryItem(id: string) {
  const res = await apiClient.get(`/inventory/${id}`);
  return res.data;
}

export async function createInventoryItem(payload: CreateInventoryItemPayload) {
  const res = await apiClient.post("/inventory", payload);
  return res.data;
}

export async function updateInventoryItem(id: string, payload: Partial<CreateInventoryItemPayload>) {
  const res = await apiClient.put(`/inventory/${id}`, payload);
  return res.data;
}

export async function deleteInventoryItem(id: string) {
  const res = await apiClient.delete(`/inventory/${id}`);
  return res.data;
}

export async function getItemMovements(itemId: string, params?: { page?: number; limit?: number }) {
  const res = await apiClient.get(`/inventory/${itemId}/movements`, { params });
  return res.data;
}

export async function createStockMovement(itemId: string, payload: CreateStockMovementPayload) {
  const res = await apiClient.post(`/inventory/${itemId}/movements`, payload);
  return res.data;
}

export async function getLowStockItems() {
  const res = await apiClient.get("/inventory/low-stock");
  return res.data;
}

export async function getInventoryStats() {
  const res = await apiClient.get("/inventory/stats");
  return res.data;
}

// Settings API
export interface UserSettings {
  _id: string;
  userId: string;
  dateFormat: '24hs' | '12hs';
  language: 'es' | 'en';
  emailNotifications: boolean;
  pushNotifications: boolean;
  theme?: 'dark' | 'light';
  createdAt: string;
  updatedAt: string;
}

export interface SystemSettings {
  _id: string;
  inventoryLowStockThreshold: number;
  inventoryAlertsEnabled: boolean;
  defaultReportFormat: 'pdf' | 'csv';
  includeLogoInReports: boolean;
  requireInvitationCode: boolean;
  defaultCurrency: 'ARS' | 'USD';
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserSettingsPayload {
  dateFormat?: '24hs' | '12hs';
  language?: 'es' | 'en';
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  theme?: 'dark' | 'light';
}

export interface UpdateSystemSettingsPayload {
  inventoryLowStockThreshold?: number;
  inventoryAlertsEnabled?: boolean;
  defaultReportFormat?: 'pdf' | 'csv';
  includeLogoInReports?: boolean;
  requireInvitationCode?: boolean;
  defaultCurrency?: 'ARS' | 'USD';
}

export async function getUserSettings() {
  const res = await apiClient.get("/settings/user");
  return res.data;
}

export async function updateUserSettings(payload: UpdateUserSettingsPayload) {
  const res = await apiClient.put("/settings/user", payload);
  return res.data;
}

export async function getSystemSettings() {
  const res = await apiClient.get("/settings/system");
  return res.data;
}

export async function updateSystemSettings(payload: UpdateSystemSettingsPayload) {
  const res = await apiClient.put("/settings/system", payload);
  return res.data;
}
