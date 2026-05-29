"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { PrivateShell } from "@components/layout/PrivateShell";
import { Input } from "@components/ui";
import { getMyProfile, updateMyProfile, updateMyPassword, uploadAvatar, deleteAvatar, confirmEmailChange, type Profile, type UpdateProfilePayload, type UpdatePasswordPayload } from "@lib/api";
import { useAuthStore } from "@store/authStore";
import Image from "next/image";

export default function ProfilePage() {
  const router = useRouter();
  const { user: authUser, token, isHydrated, login } = useAuthStore();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Refs para scroll automático a mensajes
  const errorRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  
  // Sección activa
  const [activeSection, setActiveSection] = useState<"info" | "security">("info");
  
  // Formulario de información personal
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    email: ""
  });
  
  // Avatar
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  
  // Formulario de seguridad (contraseña)
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  useEffect(() => {
    // Verificar si hay token de confirmación de email en la URL
    const urlParams = new URLSearchParams(window.location.search);
    const emailToken = urlParams.get('token');
    if (emailToken) {
      handleConfirmEmailChange(emailToken);
      return;
    }

    // Solo cargar perfil cuando isHydrated=true Y token existe
    // Esto previene el error 401 al recargar la página
    if (!isHydrated || !token) {
      return;
    }

    loadProfile();
  }, [isHydrated, token]);

  async function loadProfile() {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyProfile();
      if (res.success) {
        setProfile(res.data);
        setFormData({
          nombre: res.data.nombre || "",
          apellido: res.data.apellido || "",
          email: res.data.email || ""
        });
        // Establecer preview de avatar si existe
        if (res.data.avatarUrl) {
          // Si es una URL relativa, construir la URL completa
          let avatarUrl = res.data.avatarUrl;
          if (!avatarUrl.startsWith('http')) {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            const baseUrl = apiUrl.replace('/api', '');
            avatarUrl = `${baseUrl}${res.data.avatarUrl}`;
          }
          setAvatarPreview(avatarUrl);
        } else {
          setAvatarPreview(null);
        }
      } else {
        setError(res.message || "Error al cargar perfil");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al cargar perfil");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    
    try {
      const payload: UpdateProfilePayload = {
        nombre: formData.nombre.trim() || undefined,
        apellido: formData.apellido.trim() || undefined,
        email: formData.email.trim()
      };
      
      const res = await updateMyProfile(payload);
      if (res.success) {
        // Si se cambió el email, mostrar mensaje especial
        if (formData.email.trim() !== profile?.email) {
          setSuccess("Se ha enviado un email de confirmación a tu nuevo correo. Por favor, revisa tu bandeja de entrada para completar el cambio.");
        } else {
          setSuccess("Perfil actualizado exitosamente");
        }
        setProfile(res.data);
        // Scroll a mensaje de éxito
        setTimeout(() => {
          successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Actualizar authStore después del scroll (evita setState durante render)
          if (authUser) {
            login({
              user: {
                ...authUser,
                nombre: res.data.nombre,
                apellido: res.data.apellido,
                email: res.data.email,
                avatarUrl: res.data.avatarUrl
              },
              token: useAuthStore.getState().token || ""
            });
          }
        }, 100);
      } else {
        setError(res.message || "Error al actualizar perfil");
        // Scroll a mensaje de error
        setTimeout(() => {
          errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al actualizar perfil");
      // Scroll a mensaje de error
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError("Las contraseñas no coinciden");
      setSaving(false);
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      setSaving(false);
      return;
    }
    
    try {
      const payload: UpdatePasswordPayload = {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      };
      
      const res = await updateMyPassword(payload);
      if (res.success) {
        setSuccess("Contraseña actualizada exitosamente");
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });
        setShowPasswordSection(false);
      } else {
        setError(res.message || "Error al actualizar contraseña");
        setTimeout(() => {
          errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al actualizar contraseña");
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmEmailChange(token: string) {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await confirmEmailChange(token);
      if (res.success) {
        setSuccess("Email actualizado exitosamente");
        setProfile(res.data);
        // Limpiar URL
        router.replace('/profile');
        // Actualizar authStore y recargar perfil después (evita setState durante render)
        setTimeout(() => {
          if (authUser) {
            login({
              user: {
                ...authUser,
                email: res.data.email
              },
              token: useAuthStore.getState().token || ""
            });
          }
          loadProfile();
        }, 100);
      } else {
        setError(res.message || "Error al confirmar cambio de email");
        setTimeout(() => {
          errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al confirmar cambio de email");
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } finally {
      setLoading(false);
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      setError("Solo se permiten archivos de imagen");
      return;
    }

    // Validar tamaño (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen debe ser menor a 5MB");
      return;
    }

    setUploadingAvatar(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await uploadAvatar(file);
      if (res.success) {
        setSuccess("Avatar actualizado exitosamente");
        setProfile(res.data);
        // Actualizar preview
        let avatarUrl = res.data.avatarUrl;
        if (avatarUrl && !avatarUrl.startsWith('http')) {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
          const baseUrl = apiUrl.replace('/api', '');
          avatarUrl = `${baseUrl}${avatarUrl}`;
        }
        setAvatarPreview(avatarUrl || null);
        
        // Actualizar authStore inmediatamente (fuera de setTimeout para evitar warning)
        // Guardar la URL completa para que se actualice correctamente en el header
        if (authUser) {
          // Usar avatarUrl que ya tiene la URL completa construida
          login({
            user: {
              ...authUser,
              avatarUrl: avatarUrl || res.data.avatarUrl
            },
            token: useAuthStore.getState().token || ""
          });
        }
        
        // Scroll a mensaje de éxito después de actualizar estado
        setTimeout(() => {
          successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      } else {
        setError(res.message || "Error al subir avatar");
        setTimeout(() => {
          errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al subir avatar");
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } finally {
      setUploadingAvatar(false);
      // Limpiar input
      e.target.value = '';
    }
  }

  async function handleDeleteAvatar() {
    if (!confirm("¿Estás seguro de que deseas eliminar tu avatar?")) {
      return;
    }

    setUploadingAvatar(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await deleteAvatar();
      if (res.success) {
        setSuccess("Avatar eliminado exitosamente");
        setProfile(res.data);
        setAvatarPreview(null);
        
        // Actualizar authStore inmediatamente (fuera de setTimeout para evitar warning)
        if (authUser) {
          login({
            user: {
              ...authUser,
              avatarUrl: null
            },
            token: useAuthStore.getState().token || ""
          });
        }
        
        // Scroll a mensaje de éxito después de actualizar estado
        setTimeout(() => {
          successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      } else {
        setError(res.message || "Error al eliminar avatar");
        setTimeout(() => {
          errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Error al eliminar avatar");
      setTimeout(() => {
        errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    } finally {
      setUploadingAvatar(false);
    }
  }

  if (loading) {
    return (
      <PrivateShell>
        <div className="text-center py-8 text-white/70">Cargando perfil...</div>
      </PrivateShell>
    );
  }

  if (!profile) {
    return (
      <PrivateShell>
        <div className="text-center py-8 text-red-300">
          {error || "Error al cargar perfil"}
        </div>
      </PrivateShell>
    );
  }

  return (
    <PrivateShell>
      <div className="space-y-4 pb-6 pt-4">
        {/* Header — sin margen extra; antes había título que dejó espacio */}
        <div className="flex items-center justify-end mb-2">
          <button
            onClick={() => router.back()}
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition"
            aria-label="Volver"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Mensajes */}
        {error && (
          <div ref={errorRef} className="p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-sm text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div ref={successRef} className="p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-sm text-emerald-300">
            {success}
          </div>
        )}

        {/* Selector de secciones */}
        <div className="flex gap-2 border-b border-white/10">
          <button
            onClick={() => setActiveSection("info")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeSection === "info"
                ? "text-muros-orange border-b-2 border-muros-orange"
                : "text-white/70 hover:text-white"
            }`}
          >
            Información Personal
          </button>
          <button
            onClick={() => {
              setActiveSection("security");
              setShowPasswordSection(true);
            }}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeSection === "security"
                ? "text-muros-orange border-b-2 border-muros-orange"
                : "text-white/70 hover:text-white"
            }`}
          >
            Seguridad
          </button>
        </div>

        {/* Sección: Información Personal */}
        {activeSection === "info" && (
          <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Información Personal</h2>
            
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {/* Avatar */}
              <div className="flex flex-col items-center mb-6">
                <div className="relative">
                  {avatarPreview ? (
                    <Image
                      src={avatarPreview}
                      alt="Avatar"
                      width={100}
                      height={100}
                      className="w-24 h-24 rounded-full object-cover border-2 border-white/20"
                      unoptimized
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-muros-orange/20 flex items-center justify-center border-2 border-white/20">
                      <span className="text-3xl font-semibold text-muros-orange">
                        {profile.nombre?.charAt(0).toUpperCase() || profile.email?.charAt(0).toUpperCase() || "U"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-4 w-full max-w-xs space-y-2">
                  <label className="block text-sm font-medium text-white mb-2">
                    Avatar
                  </label>
                  <div className="flex gap-2">
                    <label className="flex-1 cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        disabled={uploadingAvatar}
                        className="hidden"
                      />
                      <span className="block w-full rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm px-3.5 py-2.5 text-sm text-center font-medium text-white hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed">
                        {uploadingAvatar ? "Subiendo..." : "Subir Imagen"}
                      </span>
                    </label>
                    {avatarPreview && (
                      <button
                        type="button"
                        onClick={handleDeleteAvatar}
                        disabled={uploadingAvatar}
                        className="px-3.5 py-2.5 rounded-xl border border-red-500/30 bg-red-500/20 text-sm font-medium text-red-300 hover:bg-red-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-white/60">
                    Formatos: JPG, PNG, GIF, WEBP. Máximo 5MB
                  </p>
                </div>
              </div>

              {/* Nombre */}
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">
                  Nombre
                </label>
                <Input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Tu nombre"
                />
              </div>

              {/* Apellido */}
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">
                  Apellido
                </label>
                <Input
                  type="text"
                  value={formData.apellido}
                  onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                  placeholder="Tu apellido"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-white mb-1.5">
                  Email <span className="text-red-300">*</span>
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="tu@email.com"
                  required
                />
              </div>

              {/* Información adicional (solo lectura) */}
              <div className="pt-4 border-t border-white/10">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-white/70">Rol</p>
                    <p className="font-medium text-white mt-1">
                      {profile.role === 'admin' ? 'Administrador' : 'Usuario'}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/70">Miembro desde</p>
                    <p className="font-medium text-white mt-1">
                      {new Date(profile.createdAt).toLocaleDateString("es-AR")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Botón guardar */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-full bg-muros-orange text-white text-base font-semibold py-3.5 shadow-sm hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
                >
                  {saving ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Sección: Seguridad */}
        {activeSection === "security" && (
          <div className="bg-white/15 backdrop-blur-lg rounded-2xl shadow-lg p-4 md:p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Seguridad</h2>
            
            {!showPasswordSection ? (
              <div className="text-center py-8">
                <p className="text-sm text-white/70 mb-4">
                  Gestiona la seguridad de tu cuenta
                </p>
                <button
                  onClick={() => setShowPasswordSection(true)}
                  className="rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium px-6 py-2.5 hover:bg-white/20 transition"
                >
                  Cambiar Contraseña
                </button>
              </div>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1.5">
                    Contraseña Actual <span className="text-red-300">*</span>
                  </label>
                  <Input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1.5">
                    Nueva Contraseña <span className="text-red-300">*</span>
                  </label>
                  <Input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    placeholder="Mínimo 6 caracteres"
                    required
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1.5">
                    Confirmar Nueva Contraseña <span className="text-red-300">*</span>
                  </label>
                  <Input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    placeholder="Repite la nueva contraseña"
                    required
                    minLength={6}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordSection(false);
                      setPasswordData({
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: ""
                      });
                      setError(null);
                    }}
                    className="flex-1 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-white text-base font-medium py-3 hover:bg-white/20 transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 rounded-full bg-muros-orange text-white text-base font-semibold py-3 shadow-sm hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
                  >
                    {saving ? "Actualizando..." : "Actualizar Contraseña"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </PrivateShell>
  );
}
