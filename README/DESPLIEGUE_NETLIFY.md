# 🚀 Despliegue Frontend en Netlify - MUROS

## ¿Por qué Netlify?

- ✅ **Gratis** para siempre (con límites generosos)
- ✅ **Más fácil** de configurar con dominios personalizados que Vercel
- ✅ **Mejor soporte** para Next.js con `basePath`
- ✅ **SSL automático** incluido
- ✅ **Deploy automático** desde GitHub
- ✅ **Sin problemas** con configuración de dominios

---

## 📋 Pasos para Desplegar

### 1. Crear Cuenta en Netlify

1. Ir a https://netlify.com
2. Clic en "Sign up" → "GitHub"
3. Autorizar acceso a tu repositorio

### 2. Conectar Repositorio

1. En Netlify Dashboard → "Add new site" → "Import an existing project"
2. Seleccionar "GitHub"
3. Buscar tu repositorio: `rikiippp/sistema_gestion`
4. Configurar **EXACTAMENTE** así:
   - **Base directory**: `frontend` (sin barra inicial)
   - **Build command**: `npm run build` (Netlify ya está en el directorio `frontend`)
   - **Publish directory**: ⚠️ **DEJAR VACÍO** (Netlify con plugin Next.js lo maneja automáticamente)
   - **Branch to deploy**: `main`
   
   **IMPORTANTE**: Para Next.js, el "Publish directory" debe estar **VACÍO**. Netlify detecta automáticamente `.next` cuando usas el plugin de Next.js.

### 3. Configurar Variables de Entorno

En Netlify → Site settings → Environment variables → Add variable:

```
NEXT_PUBLIC_API_URL = https://api.murosnegocios.com/api
NEXT_PUBLIC_BASE_PATH = /sistema
```

### 4. Configurar Next.js para Netlify

Netlify necesita un archivo de configuración especial. Crear `netlify.toml` en la raíz del proyecto:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/sistema/:splat"
  status = 200
  force = false
```

**IMPORTANTE**: Este archivo debe estar en la **raíz del repositorio** (no en `frontend/`), porque Netlify necesita encontrarlo.

### 5. Configurar Dominio Personalizado

1. En Netlify → Site settings → Domain management
2. Clic en "Add custom domain"
3. Ingresar: `murosnegocios.com`
4. Netlify te dará instrucciones de DNS

### 6. Configurar DNS en Hostinger

En tu panel de Hostinger (donde compraste el dominio):

1. Ir a "DNS" o "Zona DNS"
2. Agregar registro **A** o **CNAME** según lo que Netlify indique:

   **Opción A (Recomendada - CNAME):**
   ```
   Tipo: CNAME
   Nombre: @ (o murosnegocios.com)
   Valor: tu-sitio.netlify.app
   TTL: 3600
   ```

   **Opción B (Si CNAME no funciona - A Record):**
   ```
   Tipo: A
   Nombre: @ (o murosnegocios.com)
   Valor: (IP que Netlify te dará, ej: 75.2.60.5)
   TTL: 3600
   ```

3. **Esperar propagación DNS** (5-30 minutos, máximo 24 horas)

### 7. Verificar SSL

Netlify configura SSL automáticamente. Esperar unos minutos después de agregar el dominio.

---

## 🔧 Configuración Adicional

### Si el subpath `/sistema` no funciona

Si después de configurar todo, acceder a `murosnegocios.com` te da 404, pero `murosnegocios.com/sistema` funciona, necesitas configurar un redirect:

En `netlify.toml` (ya incluido arriba), el redirect maneja esto automáticamente.

### Verificar que funciona

1. Esperar 5-10 minutos después del primer deploy
2. Acceder a: `https://murosnegocios.com/sistema`
3. Deberías ver el login

---

## 🐛 Solución de Problemas

### Error 404 en el dominio

**Problema**: Accedes a `murosnegocios.com` y sale 404.

**Solución**:
1. Verificar que `NEXT_PUBLIC_BASE_PATH=/sistema` esté configurado en Netlify
2. Verificar que `netlify.toml` esté en la raíz del repositorio
3. Hacer un nuevo deploy después de agregar `netlify.toml`

### El dominio no se conecta

**Problema**: DNS no resuelve.

**Solución**:
1. Verificar en Hostinger que el registro DNS esté correcto
2. Usar herramienta online: https://dnschecker.org
3. Verificar que el dominio apunte a Netlify (puede tardar hasta 24 horas)

### Build falla

**Problema**: El build en Netlify falla.

**Solución**:
1. Verificar logs en Netlify → Deploys
2. Asegurarse de que `basePath` esté configurado correctamente
3. Verificar que todas las variables de entorno estén configuradas

---

## ✅ Checklist Final

- [ ] Cuenta Netlify creada
- [ ] Repositorio conectado
- [ ] Variables de entorno configuradas
- [ ] `netlify.toml` creado en la raíz del proyecto
- [ ] Dominio agregado en Netlify
- [ ] DNS configurado en Hostinger
- [ ] SSL activado (automático, esperar unos minutos)
- [ ] Acceso a `https://murosnegocios.com/sistema` funciona

---

## 🎉 ¡Listo!

Una vez completado, tu frontend estará disponible en:
- **Producción**: `https://murosnegocios.com/sistema`
- **Login**: `https://murosnegocios.com/sistema/login`
- **Dashboard**: `https://murosnegocios.com/sistema/dashboard`

---

## 📝 Notas Importantes

1. **Netlify es más tolerante** con la configuración de dominios que Vercel
2. **El SSL se configura automáticamente** (puede tardar 5-10 minutos)
3. **Los deploys son automáticos** cuando haces push a `main`
4. **Puedes tener múltiples dominios** apuntando al mismo sitio

---

## 🔄 Alternativa: Cloudflare Pages

Si Netlify tampoco funciona, puedes probar **Cloudflare Pages**:

1. Crear cuenta en https://pages.cloudflare.com
2. Conectar repositorio GitHub
3. Configurar:
   - **Framework preset**: Next.js
   - **Build command**: `cd frontend && npm run build`
   - **Build output directory**: `frontend/.next`
4. Agregar variables de entorno (igual que Netlify)
5. Configurar dominio personalizado

Cloudflare Pages es **gratis** y generalmente funciona muy bien con dominios personalizados.

