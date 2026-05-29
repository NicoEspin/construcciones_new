# 🔧 Solución: Build Lento/Cancelado en Vercel

## ❌ Problema

El build en Vercel se cancela después de 45 minutos porque el **Build Command** está configurado incorrectamente.

## 🔍 Diagnóstico

En la configuración de Vercel veo:
- **Build Command**: `npm run dev` ❌ **INCORRECTO**
- **Output Directory**: `.next` ✅ Correcto
- **Root Directory**: `frontend` ✅ Correcto

## ✅ Solución

### Paso 1: Corregir Build Command

1. En Vercel → Tu proyecto → **Settings** → **General**
2. Buscar la sección **"Framework Settings"**
3. En **"Build Command"**, cambiar de:
   ```
   npm run dev
   ```
   A:
   ```
   npm run build
   ```
4. Click en **"Save"**

### ¿Por qué?

- `npm run dev` → Modo desarrollo, **nunca termina** (por eso se cancela)
- `npm run build` → Build de producción, **termina cuando completa**

---

## 📋 Configuración Correcta en Vercel

### Framework Settings

- **Framework Preset**: `Next.js` ✅
- **Build Command**: `npm run build` ✅ (CORREGIR)
- **Output Directory**: `.next` ✅
- **Install Command**: `npm install` ✅
- **Development Command**: `next` (puede quedar como está)

### Root Directory

- **Root Directory**: `frontend` ✅
- **Include files outside the root directory**: Enabled ✅

---

## 🔄 Después de Corregir

1. **Guardar** los cambios en Vercel
2. Vercel automáticamente hará un nuevo deploy
3. O puedes hacer un deploy manual:
   - Ir a **Deployments**
   - Click en **"Redeploy"** en el último deployment

---

## ⏱️ Tiempo Esperado

Con la configuración correcta:
- **Install**: ~20-30 segundos
- **Build**: ~1-3 minutos
- **Total**: ~2-4 minutos (no 45 minutos)

---

## ✅ Verificación

Después del deploy, verificar:

1. **Build exitoso**: Debe completarse en 2-4 minutos
2. **Logs**: Debe mostrar "Build completed" sin errores
3. **URL**: El frontend debe ser accesible

---

## 🐛 Si Aún Tarda

### Verificar package.json

El `package.json` en `frontend/` debe tener:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",  // ← Este es el que Vercel debe usar
    "start": "next start",
    "lint": "next lint"
  }
}
```

### Verificar que Root Directory esté correcto

- Debe ser: `frontend`
- No: `.` o vacío

---

## 📝 Resumen

**Cambio necesario:**
- ❌ Build Command: `npm run dev` 
- ✅ Build Command: `npm run build`

**Tiempo esperado después del cambio:**
- 2-4 minutos (no 45 minutos)

