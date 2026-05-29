# Pasos para Deploy - MUROS

## ✅ Ya Configurado

1. ✅ Email service integrado (Resend)
2. ✅ Separación dev/prod en código
3. ✅ Variables de entorno preparadas
4. ✅ Estructura de ramas Git (main/develop)
5. ✅ Subruta `/sistema` configurada

## 📋 Próximos Pasos

### 1. Crear Cuentas (5 min)

**Resend (Email):**
- Ir a https://resend.com
- Crear cuenta gratis
- Verificar dominio `murosnegocios.com` (o usar dominio de prueba)
- Obtener API Key → Guardar para Railway

**Railway (Backend):**
- Ir a https://railway.app
- Login con GitHub
- Crear nuevo proyecto
- Conectar repositorio GitHub

**Vercel (Frontend):**
- Ir a https://vercel.com
- Login con GitHub
- Importar proyecto frontend
- Conectar repositorio GitHub

### 2. Configurar Ramas Git

```bash
# Si ya tienes código en main
git checkout -b develop
git push origin develop
```

**Configurar en GitHub:**
- Settings → Branches → Add rule para `main`
- Require pull request reviews
- Require status checks to pass

### 3. Configurar Backend en Railway

1. En Railway, crear nuevo servicio
2. Conectar repositorio `backend/` (o repositorio raíz con root path `backend/`)
3. **Branch**: `main` (producción)
4. Agregar variables de entorno:
   ```
   NODE_ENV=production
   MONGODB_URI=tu_mongo_atlas_uri
   JWT_SECRET=generar_secreto_fuerte_aqui
   FRONTEND_URL=https://murosnegocios.com/sistema
   API_BASE_URL=https://api.murosnegocios.com
   RESEND_API_KEY=re_tu_api_key_de_resend
   REGISTRATION_CODE=tu_codigo_secreto_aqui (OBLIGATORIO - proteger registro)
   PORT=3001 (Railway lo asigna automáticamente)
   ```
5. Railway detectará `package.json` y desplegará automáticamente
6. Obtener URL del backend (ej: `https://muros-backend.railway.app`)
7. Configurar dominio personalizado: `api.murosnegocios.com`

### 4. Configurar Frontend en Vercel

1. En Vercel, importar proyecto `frontend/` (o repositorio raíz con root path `frontend/`)
2. Framework: Next.js (detectado automáticamente)
3. **Production Branch**: `main`
4. Agregar variables de entorno:
   ```
   NEXT_PUBLIC_API_URL=https://api.murosnegocios.com/api
   NEXT_PUBLIC_BASE_PATH=/sistema
   ```
5. Deploy automático
6. Configurar dominio: `murosnegocios.com`

### 5. Configurar Dominio

**En tu proveedor de dominio (donde compraste murosnegocios.com):**

1. Agregar registro CNAME:
   - `api` → URL de Railway (ej: `muros-backend.railway.app`)
   - `@` → URL de Vercel (ej: `muros-frontend.vercel.app`)

2. En Railway:
   - Settings → Domains → Agregar `api.murosnegocios.com`

3. En Vercel:
   - Settings → Domains → Agregar `murosnegocios.com`

### 6. Configurar Subruta `/sistema`

**En Vercel:**
- Settings → General → Base Path: `/sistema`
- O usar variable de entorno `NEXT_PUBLIC_BASE_PATH=/sistema`

**Resultado:**
- Sistema accesible en: `https://murosnegocios.com/sistema`
- Login: `https://murosnegocios.com/sistema/login`
- Dashboard: `https://murosnegocios.com/sistema/dashboard`

**Seguridad:**
- ✅ Todas las rutas protegidas por autenticación
- ✅ Si alguien accede a `/sistema/dashboard` sin login → redirige a `/sistema/login`
- ✅ El sistema ya maneja esto automáticamente

### 7. Verificar

- ✅ Frontend: https://murosnegocios.com/sistema
- ✅ Backend: https://api.murosnegocios.com/health
- ✅ Email: Probar "Olvidé contraseña" (debe llegar email real)
- ✅ Seguridad: Intentar acceder a `/sistema/dashboard` sin login → debe redirigir

## 🔄 Desarrollo Continuo

### Flujo de Trabajo

**Desarrollo:**
1. Trabajar en rama `develop` o feature branch
2. `git commit` → `git push` a `develop`
3. No afecta producción

**Deploy a Producción:**
1. Crear Pull Request: `develop` → `main`
2. Revisar cambios
3. Merge a `main`
4. Railway/Vercel detectan cambios en `main` → Deploy automático
5. Producción actualizada

### Comandos Útiles

```bash
# Desarrollo
git checkout develop
git pull origin develop
git checkout -b feature/nueva-funcionalidad
# ... trabajar ...
git commit -m "Nueva funcionalidad"
git push origin feature/nueva-funcionalidad
# Crear PR en GitHub

# Deploy a producción (después de merge)
git checkout main
git pull origin main
# Railway/Vercel despliegan automáticamente
```

## ⚠️ Importante

- **NO** hacer commit de archivos `.env` (ya están en `.gitignore`)
- **NUNCA** commit directo a `main` (solo PR desde `develop`)
- Mantener desarrollo local funcionando
- Probar en producción antes de dar acceso a tu jefe
- Resend requiere verificar dominio para enviar desde `@murosnegocios.com`
- La subruta `/sistema` está protegida por autenticación automáticamente

## 📝 Cuando Tengas las Credenciales

Pasame:
- MongoDB Atlas URI
- Resend API Key
- Railway URL (si la tienes)
- Vercel URL (si la tienes)

Y yo organizo las variables de entorno para producción.
