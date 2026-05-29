# 🎯 Solución: Usar Subdominio en lugar de Subpath

## 📋 El Problema

- ✅ Ya tienes `www.murosnegocios.com` funcionando con WordPress
- ❌ No puedes usar el dominio raíz `murosnegocios.com` porque WordPress lo usa
- ❌ No puedes usar `www` porque rompería WordPress
- ✅ **Solución**: Usar un **subdominio** como `sistema.murosnegocios.com`

---

## ✅ Solución: Subdominio `sistema.murosnegocios.com`

### Ventajas:
- ✅ **No rompe WordPress** (sigue en `www.murosnegocios.com`)
- ✅ **Más fácil de configurar** en DNS
- ✅ **No necesita `basePath`** complicado
- ✅ **Más profesional** y limpio
- ✅ **SSL automático** en Netlify

---

## 🔧 Pasos para Configurar

### 1. Cambiar Configuración de Next.js

**Eliminar `basePath`** porque ya no lo necesitamos:

En `frontend/next.config.mjs`:
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Ya NO necesitamos basePath porque usamos subdominio
  // basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  trailingSlash: false,
};

export default nextConfig;
```

### 2. Actualizar Variables de Entorno en Netlify

En Netlify → Site settings → Environment variables:

**ELIMINAR**:
```
NEXT_PUBLIC_BASE_PATH = /sistema  ← ELIMINAR ESTA
```

**MANTENER**:
```
NEXT_PUBLIC_API_URL = https://api.murosnegocios.com/api
```

### 3. Configurar Subdominio en Netlify

1. En Netlify → Site settings → Domain management
2. Clic en "Add custom domain"
3. Ingresar: `sistema.murosnegocios.com`
4. Netlify te dará instrucciones de DNS

### 4. Configurar DNS en Hostinger

En tu panel de Hostinger (DNS):

**Agregar registro CNAME:**
```
Tipo: CNAME
Nombre: sistema
Valor: tu-sitio.netlify.app (o el que Netlify te indique)
TTL: 3600
```

**IMPORTANTE**: 
- El nombre es solo `sistema` (sin el dominio completo)
- NO toques los registros de `www` (dejan WordPress intacto)

### 5. Esperar Propagación DNS

- Tiempo: 5-30 minutos (máximo 24 horas)
- Verificar con: https://dnschecker.org
- Buscar: `sistema.murosnegocios.com`

---

## 🎉 Resultado Final

Después de configurar:

- ✅ **WordPress**: `https://www.murosnegocios.com` (sigue funcionando)
- ✅ **Sistema**: `https://sistema.murosnegocios.com` (nuevo)
- ✅ **Login**: `https://sistema.murosnegocios.com/login`
- ✅ **Dashboard**: `https://sistema.murosnegocios.com/dashboard`
- ✅ **API**: `https://api.murosnegocios.com/api`

---

## 🔄 Actualizar Backend (Railway)

Si ya tienes el backend configurado, actualizar:

**Variable de entorno en Railway:**
```
FRONTEND_URL = https://sistema.murosnegocios.com
```

Esto es para CORS y redirecciones.

---

## 📝 Actualizar netlify.toml

El archivo `netlify.toml` puede simplificarse:

```toml
[build]
  base = "frontend"
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "18"

# Ya no necesitamos redirects porque no hay basePath
```

---

## ✅ Checklist

- [ ] Eliminar `basePath` de `next.config.mjs`
- [ ] Eliminar `NEXT_PUBLIC_BASE_PATH` de variables de entorno en Netlify
- [ ] Agregar dominio `sistema.murosnegocios.com` en Netlify
- [ ] Configurar CNAME `sistema` en Hostinger
- [ ] Actualizar `FRONTEND_URL` en Railway
- [ ] Esperar propagación DNS
- [ ] Verificar acceso a `https://sistema.murosnegocios.com`

---

## 🎯 Alternativas de Subdominio

Si `sistema.murosnegocios.com` no te gusta, puedes usar:

- `app.murosnegocios.com`
- `admin.murosnegocios.com`
- `panel.murosnegocios.com`
- `gestor.murosnegocios.com`

Todos funcionan igual, solo cambia el nombre en el registro CNAME.

---

## 🚨 Importante

**NO toques estos registros DNS** (son de WordPress):
- `www` → WordPress
- `@` (dominio raíz) → WordPress (si lo usas)

**Solo agrega**:
- `sistema` → Netlify (nuevo)

---

## 💡 ¿Por qué es mejor?

1. **Separación clara**: WordPress y sistema en dominios diferentes
2. **Sin conflictos**: No hay riesgo de romper WordPress
3. **Más fácil**: Configuración DNS más simple
4. **Profesional**: Subdominios son estándar en la industria
5. **Escalable**: Fácil agregar más subdominios después

---

## 📞 Si Tienes Problemas

1. **DNS no resuelve**: Esperar más tiempo (hasta 24 horas)
2. **SSL no funciona**: Esperar 5-10 minutos después de agregar dominio
3. **404 en subdominio**: Verificar que `basePath` esté eliminado
4. **WordPress roto**: Verificar que NO hayas tocado registros `www` o `@`

