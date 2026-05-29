# 🔧 Solución: Error "Ruta no encontrada" al Registrar Usuario

## 🚨 Problema

Al intentar crear la primera cuenta en el sistema desplegado en la nube, aparece el error:
- "Ruta no encontrada" o "404 Not Found"
- El registro de usuario falla

## 🔍 Causas Posibles

### 1. Variable de Entorno `NEXT_PUBLIC_API_URL` Incorrecta

**Problema más común**: La URL del API no está configurada correctamente en Vercel.

**Síntoma**: El frontend intenta hacer una petición a una URL incorrecta.

**Solución**:
1. Ir a Vercel → Tu proyecto → Settings → Environment Variables
2. Verificar que existe: `NEXT_PUBLIC_API_URL`
3. Verificar que el valor sea: `https://api.murosnegocios.com/api`
   - ⚠️ **IMPORTANTE**: Debe terminar en `/api`
   - ❌ Incorrecto: `https://api.murosnegocios.com`
   - ✅ Correcto: `https://api.murosnegocios.com/api`

### 2. Backend No Responde

**Problema**: El backend en Railway no está funcionando o no responde.

**Verificar**:
1. Ir a Railway → Tu proyecto → Deployments
2. Verificar que el último deployment esté "Active"
3. Probar el health check: `https://api.murosnegocios.com/health`
   - Debe responder: `{"success":true,"message":"API funcionando correctamente"}`

### 3. CORS Bloqueando la Petición

**Problema**: El backend está bloqueando peticiones del frontend.

**Verificar**:
1. En Railway → Variables de entorno
2. Verificar que `FRONTEND_URL` sea: `https://sistema.murosnegocios.com`
   - ⚠️ Sin `/sistema` al final, solo el subdominio

### 4. Ruta del Backend Incorrecta

**Problema**: La ruta `/api/auth/register` no existe o está mal configurada.

**Verificar**:
- El backend tiene la ruta: `POST /api/auth/register`
- Está correctamente montada en `app.js`

---

## ✅ Solución Paso a Paso

### PASO 1: Verificar Variable de Entorno en Vercel

1. Ir a https://vercel.com
2. Seleccionar tu proyecto
3. Settings → Environment Variables
4. Buscar: `NEXT_PUBLIC_API_URL`
5. **Valor correcto**: `https://api.murosnegocios.com/api`

**Si no existe o está mal**:
1. Agregar/Editar la variable
2. Nombre: `NEXT_PUBLIC_API_URL`
3. Valor: `https://api.murosnegocios.com/api`
4. Environment: Production (y Preview si quieres)
5. Guardar

### PASO 2: Hacer Nuevo Deploy

Después de cambiar variables de entorno:
1. Vercel → Deployments
2. Click en "..." del último deploy
3. "Redeploy" o hacer un nuevo push a `main`

### PASO 3: Verificar Backend

1. Probar health check: `https://api.murosnegocios.com/health`
2. Debe responder JSON con `success: true`
3. Si no responde, revisar Railway

### PASO 4: Verificar CORS en Railway

1. Railway → Tu proyecto → Variables
2. Verificar: `FRONTEND_URL = https://sistema.murosnegocios.com`
3. Si cambiaste, reiniciar el servicio

### PASO 5: Verificar en Consola del Navegador

1. Abrir `https://sistema.murosnegocios.com/register`
2. Abrir DevTools (F12) → Console
3. Intentar registrar
4. Ver el error exacto:
   - ¿Qué URL está intentando llamar?
   - ¿Qué error específico muestra?

---

## 🔍 Diagnóstico Rápido

### Verificar URL del API en el Frontend

1. Abrir `https://sistema.murosnegocios.com/register`
2. Abrir DevTools (F12) → Network
3. Intentar registrar
4. Buscar la petición a `/auth/register`
5. Ver la URL completa que está usando
6. Debe ser: `https://api.murosnegocios.com/api/auth/register`

**Si la URL es incorrecta**:
- El problema es `NEXT_PUBLIC_API_URL` en Vercel

**Si la URL es correcta pero da 404**:
- El problema es el backend (Railway)

---

## 📋 Checklist de Verificación

- [ ] `NEXT_PUBLIC_API_URL` en Vercel = `https://api.murosnegocios.com/api`
- [ ] Backend responde en `https://api.murosnegocios.com/health`
- [ ] `FRONTEND_URL` en Railway = `https://sistema.murosnegocios.com`
- [ ] Servicio de Railway está "Active"
- [ ] Último deploy de Vercel fue después de configurar variables
- [ ] Hard refresh en el navegador (`Ctrl + Shift + R`)

---

## 🐛 Errores Comunes

### Error 1: "Network Error" o "Failed to fetch"
**Causa**: `NEXT_PUBLIC_API_URL` no está configurada o es incorrecta
**Solución**: Configurar en Vercel como se indica arriba

### Error 2: "404 Not Found" con URL correcta
**Causa**: Backend no está funcionando o ruta no existe
**Solución**: Verificar Railway y health check

### Error 3: "CORS policy" error
**Causa**: `FRONTEND_URL` en Railway es incorrecta
**Solución**: Actualizar a `https://sistema.murosnegocios.com` y reiniciar

### Error 4: "Ruta no encontrada" del backend
**Causa**: La petición no está llegando a `/api/auth/register`
**Solución**: Verificar que la URL completa sea correcta

---

## 🎯 Verificación Final

Después de aplicar las soluciones:

1. **Esperar 2-3 minutos** (tiempo de deploy)
2. **Hard refresh**: `Ctrl + Shift + R`
3. **Intentar registrar** de nuevo
4. **Verificar en Network tab** la URL que se está usando
5. **Verificar respuesta** del backend

---

## 📝 Nota Importante

**La URL del API debe terminar en `/api`**:
- ✅ Correcto: `https://api.murosnegocios.com/api`
- ❌ Incorrecto: `https://api.murosnegocios.com`

Esto es porque todas las rutas del backend están montadas bajo `/api` en `app.js`.

