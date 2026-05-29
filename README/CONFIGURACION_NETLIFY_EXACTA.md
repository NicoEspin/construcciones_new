# ⚙️ Configuración Exacta de Netlify - MUROS

## 📋 Valores Exactos para Cada Campo

### En la Configuración de Build Settings:

1. **Branch to deploy:**
   ```
   main
   ```

2. **Base directory:**
   ```
   frontend
   ```
   ⚠️ **IMPORTANTE**: Sin barra inicial (`/`), solo `frontend`

3. **Build command:**
   ```
   npm run build
   ```
   ⚠️ **IMPORTANTE**: NO poner `cd frontend && npm run build` porque Netlify ya está en el directorio `frontend` gracias al "Base directory"

4. **Publish directory:**
   ```
   (DEJAR VACÍO)
   ```
   ⚠️ **CRÍTICO**: Debe estar **COMPLETAMENTE VACÍO**. Netlify con el plugin de Next.js detecta automáticamente `.next`

5. **Functions directory:**
   ```
   (DEJAR VACÍO o poner: netlify/functions)
   ```
   No es necesario para este proyecto, puedes dejarlo vacío.

---

## 🔧 Variables de Entorno

En Netlify → Site settings → Environment variables → Add variable:

### Para Production:

```
NEXT_PUBLIC_API_URL = https://api.murosnegocios.com/api
NEXT_PUBLIC_BASE_PATH = /sistema
```

### Para Branch Deploys (opcional):

Si quieres que los deploys de otras ramas también funcionen, agrega las mismas variables pero para "All deploys" o "Branch deploys".

---

## ✅ Resumen Visual

```
┌─────────────────────────────────────┐
│ Branch to deploy:                    │
│ [main                    ▼]         │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Base directory:                    │
│ [frontend              ]            │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Build command:                      │
│ [npm run build        ]             │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Publish directory:                  │
│ [                    ]  ← VACÍO     │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Functions directory:                │
│ [                    ]  ← VACÍO     │
└─────────────────────────────────────┘
```

---

## 🚨 Errores Comunes

### ❌ Error 1: Publish directory con valor
**Síntoma**: Build falla o muestra 404
**Causa**: Poner `/frontend/` o `.next` en Publish directory
**Solución**: Dejar completamente vacío

### ❌ Error 2: Build command incorrecto
**Síntoma**: Build falla con "directory not found"
**Causa**: Poner `cd frontend && npm run build` cuando Base directory ya es `frontend`
**Solución**: Solo `npm run build`

### ❌ Error 3: Base directory con barra
**Síntoma**: Build no encuentra el directorio
**Causa**: Poner `/frontend` en lugar de `frontend`
**Solución**: Sin barra inicial, solo `frontend`

---

## 🎯 Después de Configurar

1. **Guardar** la configuración
2. **Hacer un deploy manual** (si es necesario):
   - Deploys → Trigger deploy → Deploy site
3. **Verificar logs** del build:
   - Deploys → Click en el último deploy → Ver logs
4. **Esperar** a que termine el build (2-5 minutos)

---

## ✅ Verificación

Si todo está correcto, deberías ver en los logs:

```
✓ Compiled successfully
✓ Linting and checking validity of types
✓ Collecting page data
✓ Generating static pages
```

Y el sitio debería estar disponible en:
- `https://sistema-gestionmuros.netlify.app/sistema` (temporal)
- `https://murosnegocios.com/sistema` (después de configurar dominio)

---

## 📝 Nota sobre el Plugin de Next.js

Netlify detecta automáticamente Next.js y usa el plugin `@netlify/plugin-nextjs` que:
- Detecta automáticamente `.next` como directorio de salida
- Maneja correctamente el `basePath`
- Configura los redirects necesarios

Por eso el "Publish directory" debe estar vacío.

