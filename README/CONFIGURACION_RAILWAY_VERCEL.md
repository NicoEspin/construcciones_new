# 🚀 Configuración de Railway (Backend) y Vercel (Frontend)

## 📋 Estado Actual

✅ **Railway**: Tiene MongoDB configurado  
✅ **Vercel**: Tiene `NEXT_PUBLIC_API_URL=https://api.murosnegocios.com/api`

---

## 🔧 Configuración en Railway (Backend)

### Variables de Entorno Necesarias

Ve a tu proyecto en Railway → Settings → Variables y asegúrate de tener estas variables:

```env
# Base de datos de PRODUCCIÓN (la que ya tienes)
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/muros_gastos_prod

# Ambiente (IMPORTANTE: debe ser "production")
NODE_ENV=production

# JWT Secret (debe ser diferente al de desarrollo)
JWT_SECRET=tu_secret_key_super_segura_de_produccion_cambiar

# URL del frontend en producción (Vercel)
FRONTEND_URL=https://sistema.murosnegocios.com

# API Base URL (para construir URLs completas de comprobantes)
API_BASE_URL=https://api.murosnegocios.com

# Email Service (Resend) - Solo si envías emails
RESEND_API_KEY=re_tu_api_key_aqui

# Puerto (Railway lo maneja automáticamente, pero puedes dejarlo)
PORT=3001
```

### ✅ Checklist Railway

- [ ] `MONGODB_URI` → Base de datos de **PRODUCCIÓN** (diferente a desarrollo)
- [ ] `NODE_ENV=production` → **MUY IMPORTANTE** para que funcione correctamente
- [ ] `JWT_SECRET` → Diferente al de desarrollo (más seguro)
- [ ] `FRONTEND_URL` → URL de tu frontend en Vercel
- [ ] `API_BASE_URL` → URL de tu API en Railway (opcional pero recomendado)

---

## 🔧 Configuración en Vercel (Frontend)

### Variables de Entorno Necesarias

Ve a tu proyecto en Vercel → Settings → Environment Variables y asegúrate de tener:

```env
# URL del API Backend en PRODUCCIÓN (Railway)
NEXT_PUBLIC_API_URL=https://api.murosnegocios.com/api
```

### ✅ Checklist Vercel

- [ ] `NEXT_PUBLIC_API_URL` → URL de tu API en Railway (producción)
- [ ] Verificar que está configurado para **Production**, **Preview** y **Development** (o solo Production si prefieres)

---

## 🔍 Verificación de Configuración

### 1. Verificar Railway

1. Ve a Railway → Tu proyecto → **Deployments**
2. Haz clic en el último deployment → **View Logs**
3. Busca estas líneas en los logs:
   ```
   ✅ MongoDB conectado: [tu-cluster].mongodb.net
   📡 Ambiente: production
   🔗 CORS configurado para: https://sistema.murosnegocios.com
   ```

### 2. Verificar Vercel

1. Ve a Vercel → Tu proyecto → **Deployments**
2. Haz clic en el último deployment → **Build Logs**
3. Verifica que no hay errores relacionados con `NEXT_PUBLIC_API_URL`

### 3. Verificar Conexión

1. Abre tu aplicación en producción: `https://sistema.murosnegocios.com`
2. Intenta hacer login
3. Si funciona, la configuración está correcta ✅

---

## 🆚 Comparación: Desarrollo vs Producción

### Desarrollo (Local)

**Backend** (archivo `.env`):
```env
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Frontend** (archivo `.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Producción (Railway + Vercel)

**Railway** (Variables de entorno):
```env
MONGODB_URI=mongodb+srv://...@cluster.mongodb.net/muros_gastos_prod
NODE_ENV=production
FRONTEND_URL=https://sistema.murosnegocios.com
```

**Vercel** (Variables de entorno):
```env
NEXT_PUBLIC_API_URL=https://api.murosnegocios.com/api
```

---

## ⚠️ Importante

1. **Nunca mezcles entornos**: 
   - Desarrollo usa `muros_gastos_dev`
   - Producción usa `muros_gastos_prod`

2. **NODE_ENV es crítico**:
   - En Railway debe ser `production`
   - En desarrollo debe ser `development`
   - Esto afecta seguridad, cookies, emails, etc.

3. **JWT_SECRET debe ser diferente**:
   - Desarrollo: `dev_secret_key...`
   - Producción: `prod_secret_key...` (más largo y seguro)

4. **FRONTEND_URL debe coincidir**:
   - Railway: `https://sistema.murosnegocios.com`
   - Vercel: Debe ser el dominio donde está desplegado el frontend

---

## 🔄 Flujo de Trabajo

### Cuando trabajas en Desarrollo:

1. ✅ Backend usa `.env` → `muros_gastos_dev`
2. ✅ Frontend usa `.env.local` → `http://localhost:3001/api`
3. ✅ Los cambios NO afectan producción

### Cuando despliegas a Producción:

1. ✅ Railway usa variables de entorno → `muros_gastos_prod`
2. ✅ Vercel usa variables de entorno → `https://api.murosnegocios.com/api`
3. ✅ Los usuarios reales ven los datos de producción

---

## 🆘 Troubleshooting

### Problema: "No puedo hacer login en producción"

**Solución**:
1. Verifica que `NODE_ENV=production` en Railway
2. Verifica que `FRONTEND_URL` en Railway coincide con tu dominio de Vercel
3. Verifica que `NEXT_PUBLIC_API_URL` en Vercel apunta a Railway

### Problema: "Los datos de desarrollo aparecen en producción"

**Solución**:
1. Verifica que `MONGODB_URI` en Railway apunta a `muros_gastos_prod` (no `dev`)
2. Verifica que tu `.env` local tiene `muros_gastos_dev`

### Problema: "CORS error en producción"

**Solución**:
1. Verifica que `FRONTEND_URL` en Railway es exactamente `https://sistema.murosnegocios.com`
2. Verifica que no hay espacios extra o diferencias de mayúsculas/minúsculas

---

## 📝 Resumen de Variables

### Railway (Backend - Producción)
```
MONGODB_URI          → Base de datos de producción
NODE_ENV            → production
JWT_SECRET          → Secret de producción (diferente a dev)
FRONTEND_URL        → https://sistema.murosnegocios.com
API_BASE_URL        → https://api.murosnegocios.com
RESEND_API_KEY      → API key de Resend (si usas emails)
```

### Vercel (Frontend - Producción)
```
NEXT_PUBLIC_API_URL → https://api.murosnegocios.com/api
```

---

## ✅ Checklist Final

Antes de considerar que todo está configurado:

- [ ] Railway tiene `NODE_ENV=production`
- [ ] Railway tiene `MONGODB_URI` de producción (no desarrollo)
- [ ] Railway tiene `FRONTEND_URL` correcto
- [ ] Vercel tiene `NEXT_PUBLIC_API_URL` correcto
- [ ] Desarrollo local usa `.env` con base de datos `dev`
- [ ] Desarrollo local usa `.env.local` con `localhost:3001`
- [ ] Los logs de Railway muestran "Ambiente: production"
- [ ] La aplicación en producción funciona correctamente
