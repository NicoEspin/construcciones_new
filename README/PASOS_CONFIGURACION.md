# 📝 Pasos para Configurar Entornos Separados

## 🎯 Objetivo

Tener desarrollo y producción completamente separados.

---

## ✅ Paso 1: Verificar Archivos Locales

### Backend - Archivo `.env`

En `backend/.env` debe tener:
```env
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
JWT_SECRET=dev_secret_key_cambiar_en_produccion
PORT=3001
```

### Frontend - Archivo `.env.local`

En `frontend/.env.local` debe tener:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

---

## ✅ Paso 2: Configurar Railway (Backend)

1. **Ve a Railway** → Tu proyecto → **Settings** → **Variables**

2. **Agrega/Verifica estas variables**:

   | Variable | Valor | Notas |
   |----------|-------|-------|
   | `MONGODB_URI` | `mongodb+srv://...@cluster.mongodb.net/muros_gastos_prod` | Base de datos de **PRODUCCIÓN** (diferente a dev) |
   | `NODE_ENV` | `production` | **MUY IMPORTANTE** - debe ser exactamente "production" |
   | `JWT_SECRET` | `tu_secret_key_super_segura_de_produccion` | Diferente al de desarrollo |
   | `FRONTEND_URL` | `https://sistema.murosnegocios.com` | URL de tu frontend en Vercel |
   | `API_BASE_URL` | `https://api.murosnegocios.com` | URL de tu API (opcional) |
   | `RESEND_API_KEY` | `re_...` | Solo si envías emails (opcional) |

3. **Guarda los cambios**

4. **Redeploy** el proyecto (Railway lo hace automáticamente)

---

## ✅ Paso 3: Configurar Vercel (Frontend)

1. **Ve a Vercel** → Tu proyecto → **Settings** → **Environment Variables**

2. **Agrega/Verifica esta variable**:

   | Variable | Valor | Ambiente |
   |----------|-------|----------|
   | `NEXT_PUBLIC_API_URL` | `https://api.murosnegocios.com/api` | Production (y Preview si quieres) |

3. **Guarda los cambios**

4. **Redeploy** el proyecto (Vercel lo hace automáticamente)

---

## ✅ Paso 4: Verificar que Funciona

### 1. Verificar Railway

1. Ve a Railway → Deployments → Último deployment → **View Logs**
2. Busca estas líneas:
   ```
   ✅ MongoDB conectado: [cluster].mongodb.net
   📡 Ambiente: production  ← Debe decir "production"
   🔗 CORS configurado para: https://sistema.murosnegocios.com
   ```

### 2. Verificar Vercel

1. Ve a Vercel → Deployments → Último deployment → **Build Logs**
2. Verifica que no hay errores

### 3. Probar en Producción

1. Abre `https://sistema.murosnegocios.com`
2. Intenta hacer login
3. Si funciona ✅, todo está bien configurado

---

## ✅ Paso 5: Probar Desarrollo Local

1. **Backend**:
   ```bash
   cd backend
   npm start
   ```
   Debe mostrar: `📡 Ambiente: development`

2. **Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Crear un proyecto de prueba** en `http://localhost:3000`

4. **Verificar** que NO aparece en producción

---

## 🔍 Verificación Final

### ✅ Desarrollo Local
- [ ] Backend conecta a `muros_gastos_dev`
- [ ] Frontend usa `http://localhost:3001/api`
- [ ] Los datos de prueba NO aparecen en producción

### ✅ Producción
- [ ] Railway tiene `NODE_ENV=production`
- [ ] Railway conecta a `muros_gastos_prod`
- [ ] Vercel usa `https://api.murosnegocios.com/api`
- [ ] La aplicación funciona correctamente

---

## 🆘 Si Algo No Funciona

### Problema: "Sigue usando producción en desarrollo"

**Solución**:
1. Verifica que `.env` existe en `backend/`
2. Verifica que `.env.local` existe en `frontend/`
3. Reinicia los servidores
4. Verifica que los valores son correctos (no tienen espacios extra)

### Problema: "No puedo hacer login en producción"

**Solución**:
1. Verifica que `NODE_ENV=production` en Railway
2. Verifica que `FRONTEND_URL` en Railway coincide con tu dominio
3. Verifica que `NEXT_PUBLIC_API_URL` en Vercel es correcto
4. Revisa los logs de Railway para ver errores

---

## 📞 Resumen Rápido

**Desarrollo**:
- Backend: `.env` → `muros_gastos_dev`
- Frontend: `.env.local` → `localhost:3001`

**Producción**:
- Railway: Variables → `muros_gastos_prod` + `NODE_ENV=production`
- Vercel: Variables → `https://api.murosnegocios.com/api`

¡Listo! 🎉
