"use client";

import { useEffect, useState } from "react";
import { PrivateShell } from "@components/layout/PrivateShell";
import { useAuthStore } from "@store/authStore";
import { CustomSelect } from "@components/ui/CustomSelect";
import { Input } from "@components/ui";
import {
  getUserSettings,
  updateUserSettings,
  getSystemSettings,
  updateSystemSettings,
  type UserSettings,
  type SystemSettings,
  type UpdateUserSettingsPayload,
  type UpdateSystemSettingsPayload
} from "@lib/api";
import { USER_SETTINGS_UPDATED_EVENT } from "../../hooks/useUserSettings";
import { useThemeStore } from "@store/themeStore";

// Componente Switch simple (estilo oscuro)
function Switch({
  checked,
  onChange,
  label,
  description
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-white">{label}</p>
        {description && (
          <p className="text-xs text-white/60 mt-0.5">{description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-muros-orange focus:ring-offset-2 focus:ring-offset-transparent ${
          checked ? "bg-muros-orange" : "bg-white/30"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

// Helper para formatear fecha de último acceso
function formatLastLogin(lastLoginAt: string | null | undefined): string {
  if (!lastLoginAt) return "Nunca";
  const date = new Date(lastLoginAt);
  const formatted = date.toLocaleString('es-AR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  return `${formatted} hs`;
}

export default function SettingsPage() {
  const { user, token, isHydrated } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  // Estados de carga
  const [loading, setLoading] = useState(true);
  const [savingUser, setSavingUser] = useState(false);
  const [savingSystem, setSavingSystem] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Estados de configuraciones
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);

  // Estados locales para formularios
  const [userFormData, setUserFormData] = useState<UpdateUserSettingsPayload>({
    dateFormat: '24hs',
    language: 'es',
    emailNotifications: true,
    pushNotifications: false,
    theme: 'dark'
  });

  const [systemFormData, setSystemFormData] = useState<UpdateSystemSettingsPayload>({
    inventoryLowStockThreshold: 10,
    inventoryAlertsEnabled: true,
    defaultReportFormat: 'pdf',
    includeLogoInReports: true,
    requireInvitationCode: true,
    defaultCurrency: 'ARS'
  });

  // Cargar configuraciones
  useEffect(() => {
    if (!isHydrated || !token) return;

    loadSettings();
  }, [isHydrated, token]);

  async function loadSettings() {
    setLoading(true);
    setError(null);
    try {
      // Cargar configuraciones de usuario
      const userRes = await getUserSettings();
      if (userRes.success) {
        setUserSettings(userRes.data);
        setUserFormData({
          dateFormat: userRes.data.dateFormat,
          language: userRes.data.language,
          emailNotifications: userRes.data.emailNotifications,
          pushNotifications: userRes.data.pushNotifications
        });
      }

      // Cargar configuraciones del sistema (solo admin)
      if (isAdmin) {
        try {
          const systemRes = await getSystemSettings();
          if (systemRes.success) {
            setSystemSettings(systemRes.data);
            setSystemFormData({
              inventoryLowStockThreshold: systemRes.data.inventoryLowStockThreshold,
              inventoryAlertsEnabled: systemRes.data.inventoryAlertsEnabled,
              defaultReportFormat: systemRes.data.defaultReportFormat,
              includeLogoInReports: systemRes.data.includeLogoInReports,
              requireInvitationCode: systemRes.data.requireInvitationCode,
              defaultCurrency: systemRes.data.defaultCurrency
            });
          }
        } catch (err) {
          // Si no es admin, ignorar error silenciosamente
          console.log('No se pueden cargar configuraciones del sistema (no admin)');
        }
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al cargar configuraciones");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveUserSettings() {
    setSavingUser(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await updateUserSettings(userFormData);
      if (res.success) {
        setUserSettings(res.data);
        if (res.data?.theme) useThemeStore.getState().setTheme(res.data.theme);
        setSuccess("Preferencias guardadas correctamente");
        setTimeout(() => setSuccess(null), 3000);
        if (typeof window !== "undefined" && res.data) {
          window.dispatchEvent(new CustomEvent(USER_SETTINGS_UPDATED_EVENT, { detail: res.data }));
        }
      } else {
        setError(res.message || "Error al guardar preferencias");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al guardar preferencias");
    } finally {
      setSavingUser(false);
    }
  }

  async function handleSaveSystemSettings() {
    setSavingSystem(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await updateSystemSettings(systemFormData);
      if (res.success) {
        setSystemSettings(res.data);
        setSuccess("Configuraciones del sistema guardadas correctamente");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(res.message || "Error al guardar configuraciones");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al guardar configuraciones");
    } finally {
      setSavingSystem(false);
    }
  }

  if (loading) {
    return (
      <PrivateShell>
        <div className="flex items-center justify-center py-12">
          <div className="text-white/60">Cargando configuraciones...</div>
        </div>
      </PrivateShell>
    );
  }

  return (
    <PrivateShell>
      <div className="space-y-6 pb-6 pt-4">
        {/* Header */}
        <div>
          <h1 className="text-lg md:text-xl font-semibold text-white mb-1">
            Configuración
          </h1>
          <p className="text-sm text-white/60">
            Ajustes del sistema y preferencias personales
          </p>
        </div>

        {/* Mensajes de éxito/error */}
        {error && (
          <div className="bg-red-500/20 border border-red-400/50 rounded-xl p-4">
            <p className="text-sm text-red-200">{error}</p>
          </div>
        )}
        {success && (
          <div className="bg-green-500/20 border border-green-400/50 rounded-xl p-4">
            <p className="text-sm text-green-200">{success}</p>
          </div>
        )}

        {/* 1. Información del Usuario */}
        <div className="bg-white/15 backdrop-blur-lg rounded-2xl border border-white/10 p-4 md:p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <h2 className="text-lg font-semibold text-white">
              Información del Usuario
            </h2>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-white/60 mb-1">Email</p>
              <p className="text-base font-medium text-white">{user?.email}</p>
            </div>
            {user?.nombre && (
              <div>
                <p className="text-sm text-white/60 mb-1">Nombre</p>
                <p className="text-base font-medium text-white">
                  {user.nombre} {user.apellido || ''}
                </p>
              </div>
            )}
            {user?.role && (
              <div>
                <p className="text-sm text-white/60 mb-1">Rol</p>
                <p className="text-base font-medium text-white">
                  {user.role === 'admin' ? 'Administrador' : 'Usuario'}
                </p>
              </div>
            )}
            {user?.lastLoginAt !== undefined && (
              <div>
                <p className="text-sm text-white/60 mb-1">Último acceso</p>
                <p className="text-base font-medium text-white">
                  {formatLastLogin(user.lastLoginAt)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 2. Preferencias Personales */}
        <div className="bg-white/15 backdrop-blur-lg rounded-2xl border border-white/10 p-4 md:p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <h2 className="text-lg font-semibold text-white">
              Preferencias Personales
            </h2>
          </div>
          <div className="space-y-6">
            {/* Tema (oscuro / claro) - Switch con luna/sol */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-white">Tema</p>
                <p className="text-xs text-white/60 mt-0.5">
                  {userFormData.theme === 'light' ? 'Modo claro' : 'Modo oscuro'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newTheme = userFormData.theme === 'light' ? 'dark' : 'light';
                  setUserFormData({ ...userFormData, theme: newTheme });
                  useThemeStore.getState().setTheme(newTheme);
                }}
                className={`relative inline-flex h-10 w-20 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-muros-orange focus:ring-offset-2 focus:ring-offset-transparent ${
                  userFormData.theme === 'light' ? 'bg-amber-400' : 'bg-slate-700'
                }`}
              >
                {/* Luna (izquierda - tema oscuro) */}
                <span className={`absolute left-1.5 transition-opacity ${userFormData.theme === 'dark' ? 'opacity-100' : 'opacity-30'}`}>
                  <svg className="w-6 h-6 text-slate-300" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                  </svg>
                </span>
                {/* Sol (derecha - tema claro) */}
                <span className={`absolute right-1.5 transition-opacity ${userFormData.theme === 'light' ? 'opacity-100' : 'opacity-30'}`}>
                  <svg className="w-6 h-6 text-yellow-100" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                  </svg>
                </span>
                {/* Indicador deslizante - va hacia el icono activo */}
                <span
                  className={`inline-block h-7 w-7 transform rounded-full bg-white shadow-lg transition-transform ${
                    userFormData.theme === 'light' ? 'translate-x-11' : 'translate-x-1.5'
                  }`}
                />
              </button>
            </div>

            {/* Formato de fecha/hora */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Formato de fecha/hora
              </label>
              <CustomSelect
                value={userFormData.dateFormat || '24hs'}
                onChange={(v) => setUserFormData({ ...userFormData, dateFormat: v as '24hs' | '12hs' })}
                options={[
                  { value: '24hs', label: '24 horas (18:30 hs)' },
                  { value: '12hs', label: '12 horas (6:30 PM)' }
                ]}
                placeholder="Seleccionar formato"
              />
            </div>

            {/* Notificaciones */}
            <div className="space-y-4 pt-2">
              <Switch
                checked={userFormData.emailNotifications ?? true}
                onChange={(checked) => setUserFormData({ ...userFormData, emailNotifications: checked })}
                label="Notificaciones por email"
                description="Recibir notificaciones importantes por correo electrónico"
              />
              <Switch
                checked={userFormData.pushNotifications ?? false}
                onChange={(checked) => setUserFormData({ ...userFormData, pushNotifications: checked })}
                label="Notificaciones push"
                description="Recibir notificaciones en tiempo real (próximamente)"
              />
            </div>

            {/* Botón guardar */}
            <button
              onClick={handleSaveUserSettings}
              disabled={savingUser}
              className="w-full md:w-auto px-6 py-2.5 bg-muros-orange text-white rounded-xl font-medium hover:bg-muros-orange/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingUser ? "Guardando..." : "Guardar Preferencias"}
            </button>
          </div>
        </div>

        {/* 3. Configuraciones del Sistema (solo admin) */}
        {isAdmin && (
          <div className="bg-white/15 backdrop-blur-lg rounded-2xl border border-white/10 p-4 md:p-6 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <h2 className="text-lg font-semibold text-white">
                Configuraciones del Sistema
              </h2>
            </div>
            <div className="space-y-6">
              {/* Alertas de Inventario */}
              <div className="space-y-4">
                <h3 className="text-base font-medium text-white">Alertas de Inventario</h3>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Umbral de stock bajo
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={systemFormData.inventoryLowStockThreshold?.toString() || '10'}
                    onChange={(e) => setSystemFormData({
                      ...systemFormData,
                      inventoryLowStockThreshold: parseInt(e.target.value) || 10
                    })}
                    className="max-w-xs bg-white/10 border-white/20 text-white placeholder:text-white/50"
                  />
                  <p className="text-xs text-white/60 mt-1">
                    Se enviará una alerta cuando el stock esté por debajo de este valor
                  </p>
                </div>
                <Switch
                  checked={systemFormData.inventoryAlertsEnabled ?? true}
                  onChange={(checked) => setSystemFormData({ ...systemFormData, inventoryAlertsEnabled: checked })}
                  label="Activar alertas automáticas"
                  description="Enviar notificaciones cuando el stock esté bajo"
                />
              </div>

              {/* Configuración de Reportes */}
              <div className="space-y-4 pt-2 border-t border-white/10">
                <h3 className="text-base font-medium text-white">Reportes</h3>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Formato por defecto
                  </label>
                  <CustomSelect
                    value={systemFormData.defaultReportFormat || 'pdf'}
                    onChange={(v) => setSystemFormData({ ...systemFormData, defaultReportFormat: v as 'pdf' | 'csv' })}
                    options={[
                      { value: 'pdf', label: 'PDF' },
                      { value: 'csv', label: 'CSV' }
                    ]}
                    placeholder="Seleccionar formato"
                  />
                </div>
                <Switch
                  checked={systemFormData.includeLogoInReports ?? true}
                  onChange={(checked) => setSystemFormData({ ...systemFormData, includeLogoInReports: checked })}
                  label="Incluir logo en reportes"
                  description="Agregar el logo de la empresa en los reportes PDF"
                />
              </div>

              {/* Configuración de Invitaciones */}
              <div className="space-y-4 pt-2 border-t border-white/10">
                <h3 className="text-base font-medium text-white">Invitaciones</h3>
                <Switch
                  checked={systemFormData.requireInvitationCode ?? true}
                  onChange={(checked) => setSystemFormData({ ...systemFormData, requireInvitationCode: checked })}
                  label="Requerir código de invitación"
                  description="Los usuarios necesitan un código para registrarse"
                />
              </div>

              {/* Moneda por defecto */}
              <div className="space-y-4 pt-2 border-t border-white/10">
                <h3 className="text-base font-medium text-white">General</h3>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Moneda por defecto
                  </label>
                  <CustomSelect
                    value={systemFormData.defaultCurrency || 'ARS'}
                    onChange={(v) => setSystemFormData({ ...systemFormData, defaultCurrency: v as 'ARS' | 'USD' })}
                    options={[
                      { value: 'ARS', label: 'Pesos Argentinos (ARS)' },
                      { value: 'USD', label: 'Dólares (USD)' }
                    ]}
                    placeholder="Seleccionar moneda"
                  />
                </div>
              </div>

              {/* Botón guardar */}
              <button
                onClick={handleSaveSystemSettings}
                disabled={savingSystem}
                className="w-full md:w-auto px-6 py-2.5 bg-muros-orange text-white rounded-xl font-medium hover:bg-muros-orange/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {savingSystem ? "Guardando..." : "Guardar Configuraciones"}
              </button>
            </div>
          </div>
        )}

        {/* 4. Información del Sistema */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/10 p-4 md:p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <svg className="w-5 h-5 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-lg font-semibold text-white">
              Información del Sistema
            </h2>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-white/60 mb-1">Versión</p>
              <p className="text-base font-medium text-white">1.0.0</p>
            </div>
            <div>
              <p className="text-sm text-white/60 mb-1">Estado de conexión</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <p className="text-base font-medium text-white">En línea</p>
              </div>
            </div>
            {process.env.NEXT_PUBLIC_API_URL && (
              <div>
                <p className="text-sm text-white/60 mb-1">URL del backend</p>
                <p className="text-base font-medium text-white break-all">
                  {process.env.NEXT_PUBLIC_API_URL}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </PrivateShell>
  );
}
