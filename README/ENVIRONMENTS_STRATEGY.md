# Estrategia de Entornos - Desarrollo vs Producción

## 🎯 Problema Actual

No queremos mezclar URLs de desarrollo con producción. Necesitamos una separación clara.

## ✅ Solución Recomendada

### Arquitectura de Entornos

```
DESARROLLO (Local)
├── backend/.env.local (NO en Git)
├── frontend/.env.local (NO en Git)
└── URLs: localhost:3001, localhost:3000

PRODUCCIÓN (Cloud)
├── Railway (Backend) → Variables de entorno en dashboard
├── Vercel (Frontend) → Variables de entorno en dashboard
└── URLs: api.murosnegocios.com, murosnegocios.com/sistema
```

## 📁 Estructura de Archivos

### Backend

**Archivos que SÍ van en Git (ejemplos):**
- `backend/env.example.txt` - Template para desarrollo
- `backend/env.production.example.txt` - Template para producción

**Archivos que NO van en Git:**
- `backend/.env` - Desarrollo local (crear manualmente)
- `backend/.env.local` - Desarrollo local (crear manualmente)
- `backend/.env.production` - NO usar, mejor variables en Railway

### Frontend

**Archivos que SÍ van en Git:**
- Ninguno (Next.js maneja esto automáticamente)

**Archivos que NO van en Git:**
- `frontend/.env.local` - Desarrollo local
- `frontend/.env.production.local` - NO usar, mejor variables en Vercel

## 🔧 Configuración por Entorno

### Desarrollo Local

**Backend (`backend/.env.local`):**
```env
NODE_ENV=development
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/muros_dev
JWT_SECRET=dev_secret_123 (solo para desarrollo)
FRONTEND_URL=http://localhost:3000
API_BASE_URL=http://localhost:3001
REGISTRATION_CODE=TEST123 (solo para desarrollo)
RESEND_API_KEY= (opcional en desarrollo)
```

**Frontend (`frontend/.env.local`):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_BASE_PATH=
NEXT_PUBLIC_REQUIRE_INVITATION_CODE=true
```

### Producción (Cloud)

**Railway (Backend) - Variables de Entorno:**
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/muros_prod
JWT_SECRET=secreto_fuerte_generado (OBLIGATORIO)
FRONTEND_URL=https://murosnegocios.com/sistema
API_BASE_URL=https://api.murosnegocios.com
REGISTRATION_CODE= (ver sección de registro mejorado)
RESEND_API_KEY=re_tu_api_key_real
```

**Vercel (Frontend) - Variables de Entorno:**
```env
NEXT_PUBLIC_API_URL=https://api.murosnegocios.com/api
NEXT_PUBLIC_BASE_PATH=/sistema
NEXT_PUBLIC_REQUIRE_INVITATION_CODE=true
```

## 🚀 Flujo de Trabajo

### Desarrollo

1. **Clonar repositorio:**
   ```bash
   git clone https://github.com/rikiippp/sistema_gestion.git
   cd sistema_gestion
   ```

2. **Crear archivos `.env.local` (NO se commitean):**
   ```bash
   # Backend
   cp backend/env.example.txt backend/.env.local
   # Editar backend/.env.local con tus valores locales
   
   # Frontend
   # Crear frontend/.env.local manualmente
   ```

3. **Trabajar normalmente:**
   - Cambios en `develop`
   - Testing local con URLs de localhost
   - No afecta producción

### Deploy a Producción

1. **Merge a `main`:**
   ```bash
   git checkout main
   git merge develop
   git push origin main
   ```

2. **Railway y Vercel despliegan automáticamente:**
   - Railway lee variables de entorno del dashboard
   - Vercel lee variables de entorno del dashboard
   - NO leen archivos `.env` del repositorio

## ⚠️ Reglas de Oro

1. **NUNCA commitear archivos `.env` o `.env.local`**
2. **NUNCA poner URLs de producción en archivos locales**
3. **NUNCA poner secrets en código**
4. **SIEMPRE usar variables de entorno en producción (Railway/Vercel)**
5. **SIEMPRE usar archivos `.env.local` en desarrollo**

## 🔍 Verificación

### Antes de Commit

```bash
# Verificar que NO hay archivos .env en Git
git status
# No debe aparecer:
# - backend/.env
# - backend/.env.local
# - frontend/.env.local
```

### Verificar .gitignore

**`backend/.gitignore` debe incluir:**
```
.env
.env.local
.env*.local
```

**`frontend/.gitignore` debe incluir:**
```
.env.local
.env*.local
```

## 💡 Ventajas de Esta Estrategia

✅ **Separación clara**: Desarrollo y producción nunca se mezclan
✅ **Seguridad**: Secrets solo en variables de entorno (no en Git)
✅ **Flexibilidad**: Cada desarrollador puede tener su propia configuración
✅ **Escalable**: Fácil agregar más entornos (staging, testing, etc.)

## 🎯 Recomendación Final

**Para desarrollo:**
- Usar archivos `.env.local` (no en Git)
- URLs: `localhost:3000`, `localhost:3001`
- Código de registro: `TEST123` (solo para testing)

**Para producción:**
- Usar variables de entorno en Railway/Vercel
- URLs: `murosnegocios.com/sistema`, `api.murosnegocios.com`
- Sistema de registro mejorado (ver siguiente documento)

