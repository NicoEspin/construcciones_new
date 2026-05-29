# 🚀 Guía Completa: Desplegar en Vercel con Subdominio

## 📋 Resumen de la Solución

- ✅ **Frontend**: Vercel → `sistema.murosnegocios.com`
- ✅ **Backend**: Railway → `api.murosnegocios.com`
- ✅ **WordPress**: Sigue en `www.murosnegocios.com` (intacto)
- ✅ **Subdominios son GRATIS** (solo configurar DNS, no se compran)

---

## 🎯 ¿Qué es un Subdominio?

Un subdominio es **GRATIS** y se configura solo en DNS. Ejemplos:
- `sistema.murosnegocios.com` ← Este usaremos
- `api.murosnegocios.com` ← Ya lo tienes
- `www.murosnegocios.com` ← WordPress (ya existe)

**NO necesitas comprar nada**, solo configurar DNS en Hostinger.

---

## ✅ Cambios Realizados en el Código

Ya he adaptado TODO el código:

1. ✅ Eliminado `basePath` de `next.config.mjs`
2. ✅ Eliminado referencias a `basePath` en `email.js`
3. ✅ Simplificado `netlify.toml` (aunque usaremos Vercel)
4. ✅ Código listo para subdominio

---

## 📝 PASO A PASO - Configuración Completa

### PASO 1: Verificar Código en GitHub

1. Asegúrate de que todos los cambios estén en `main`:
   ```bash
   git checkout main
   git merge develop
   git push origin main
   ```

---

### PASO 2: Configurar Vercel

#### 2.1. Crear/Conectar Proyecto en Vercel

1. Ir a https://vercel.com
2. Login con GitHub
3. "Add New Project"
4. Seleccionar repositorio: `rikiippp/sistema_gestion`
5. Configurar:

   **Framework Preset**: Next.js (detectado automáticamente)
   
   **Root Directory**: `frontend`
   
   **Build Command**: `npm run build` (Vercel lo detecta automáticamente)
   
   **Output Directory**: `.next` (Vercel lo detecta automáticamente)
   
   **Install Command**: `npm install` (automático)

#### 2.2. Variables de Entorno en Vercel

En Vercel → Project Settings → Environment Variables:

**Agregar estas variables** (para Production):

```
NEXT_PUBLIC_API_URL = https://api.murosnegocios.com/api
```

**IMPORTANTE**: 
- ❌ NO agregar `NEXT_PUBLIC_BASE_PATH` (ya no se necesita)
- ✅ Solo `NEXT_PUBLIC_API_URL`

#### 2.3. Configurar Dominio en Vercel

1. En Vercel → Project → Settings → Domains
2. Clic en "Add Domain"
3. Ingresar: `sistema.murosnegocios.com`
4. Vercel te dará instrucciones de DNS

**IMPORTANTE**: 
- Vercel puede pedirte verificar el dominio primero
- Puede tardar unos minutos en configurar SSL

---

### PASO 3: Configurar DNS en Hostinger

#### 3.1. Acceder a DNS

1. Login en Hostinger
2. Ir a "Dominios" → Tu dominio `murosnegocios.com`
3. Ir a "Zona DNS" o "DNS"

#### 3.2. Agregar Registro CNAME

**Agregar nuevo registro:**

```
Tipo: CNAME
Nombre: sistema
Valor: cname.vercel-dns.com (o el que Vercel te indique)
TTL: 3600 (o Auto)
```

**IMPORTANTE**:
- El nombre es solo `sistema` (sin punto, sin dominio completo)
- El valor lo da Vercel (puede ser `cname.vercel-dns.com` o similar)
- NO toques los registros de `www` (WordPress)
- NO toques el registro `@` (dominio raíz)

#### 3.3. Verificar DNS

1. Esperar 5-30 minutos (máximo 24 horas)
2. Verificar con: https://dnschecker.org
3. Buscar: `sistema.murosnegocios.com`
4. Debe apuntar a Vercel

---

### PASO 4: Actualizar Backend (Railway)

#### 4.1. Actualizar Variable de Entorno

En Railway → Tu proyecto → Variables:

**Actualizar `FRONTEND_URL`:**

```
FRONTEND_URL = https://sistema.murosnegocios.com
```

**IMPORTANTE**: 
- Eliminar cualquier referencia a `/sistema` en la URL
- Debe ser solo `https://sistema.murosnegocios.com` (sin subpath)

#### 4.2. Verificar Otras Variables

Asegúrate de que estas variables estén configuradas:

```
NODE_ENV = production
MONGODB_URI = (tu URI de MongoDB Atlas)
JWT_SECRET = (tu secreto)
FRONTEND_URL = https://sistema.murosnegocios.com
API_BASE_URL = https://api.murosnegocios.com
RESEND_API_KEY = (tu API key de Resend)
PORT = (Railway lo asigna automáticamente)
```

---

### PASO 5: Verificar que Todo Funciona

#### 5.1. Verificar Frontend

1. Esperar 5-10 minutos después de configurar DNS
2. Acceder a: `https://sistema.murosnegocios.com`
3. Deberías ver el login

#### 5.2. Verificar Backend

1. Acceder a: `https://api.murosnegocios.com/health`
2. Debería responder: `{"success":true,"message":"API funcionando correctamente"}`

#### 5.3. Verificar WordPress

1. Acceder a: `https://www.murosnegocios.com`
2. Debe seguir funcionando normalmente

#### 5.4. Probar Login

1. Ir a: `https://sistema.murosnegocios.com/login`
2. Intentar login (o crear primer usuario si no existe)

---

## 🔧 Configuración de Vercel - Detalles

### Build Settings (Automático)

Vercel detecta Next.js automáticamente, pero puedes verificar:

- **Framework**: Next.js
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### Branch para Deploy

- **Production Branch**: `main`
- Cada push a `main` → Deploy automático

---

## 🐛 Solución de Problemas

### Problema 1: DNS no resuelve

**Síntoma**: `sistema.murosnegocios.com` no carga

**Solución**:
1. Verificar en https://dnschecker.org que el CNAME esté propagado
2. Esperar más tiempo (hasta 24 horas)
3. Verificar que el registro CNAME en Hostinger sea correcto

### Problema 2: SSL no funciona

**Síntoma**: "Not Secure" o error de certificado

**Solución**:
1. Esperar 5-10 minutos después de agregar dominio en Vercel
2. Vercel configura SSL automáticamente
3. Verificar en Vercel → Domains que el SSL esté "Valid"

### Problema 3: 404 en subdominio

**Síntoma**: `sistema.murosnegocios.com` muestra 404

**Solución**:
1. Verificar que `NEXT_PUBLIC_BASE_PATH` NO esté en variables de entorno
2. Verificar que el build en Vercel fue exitoso
3. Revisar logs de deploy en Vercel

### Problema 4: CORS errors

**Síntoma**: Errores de CORS en la consola del navegador

**Solución**:
1. Verificar que `FRONTEND_URL` en Railway sea `https://sistema.murosnegocios.com`
2. Reiniciar el servicio en Railway después de cambiar variables
3. Verificar que no haya espacios extra en la URL

### Problema 5: WordPress roto

**Síntoma**: `www.murosnegocios.com` no funciona

**Solución**:
1. Verificar que NO hayas tocado el registro CNAME de `www` en Hostinger
2. Verificar que el registro `@` (dominio raíz) siga apuntando a WordPress
3. Si lo tocaste, restaurar el valor original

---

## ✅ Checklist Final

### Frontend (Vercel)
- [ ] Proyecto creado y conectado a GitHub
- [ ] Root Directory configurado: `frontend`
- [ ] Variable `NEXT_PUBLIC_API_URL` configurada
- [ ] Variable `NEXT_PUBLIC_BASE_PATH` ELIMINADA (si existía)
- [ ] Dominio `sistema.murosnegocios.com` agregado
- [ ] SSL configurado (automático, esperar 5-10 min)
- [ ] Deploy exitoso

### DNS (Hostinger)
- [ ] Registro CNAME `sistema` agregado
- [ ] Valor apunta a Vercel (cname.vercel-dns.com o similar)
- [ ] Registros `www` y `@` NO tocados (WordPress intacto)
- [ ] DNS propagado (verificar en dnschecker.org)

### Backend (Railway)
- [ ] Variable `FRONTEND_URL` actualizada a `https://sistema.murosnegocios.com`
- [ ] Servicio reiniciado después de cambiar variables
- [ ] Health check responde correctamente

### Verificación
- [ ] `https://sistema.murosnegocios.com` carga correctamente
- [ ] `https://www.murosnegocios.com` sigue funcionando (WordPress)
- [ ] Login funciona
- [ ] No hay errores de CORS
- [ ] Emails de invitación funcionan (verificar link en email)

---

## 🎉 Resultado Final

Después de completar todos los pasos:

- ✅ **WordPress**: `https://www.murosnegocios.com` (intacto)
- ✅ **Sistema**: `https://sistema.murosnegocios.com` (nuevo)
- ✅ **Login**: `https://sistema.murosnegocios.com/login`
- ✅ **Dashboard**: `https://sistema.murosnegocios.com/dashboard`
- ✅ **API**: `https://api.murosnegocios.com/api`

---

## 📝 Notas Importantes

1. **Subdominios son GRATIS**: No necesitas comprar nada, solo configurar DNS
2. **WordPress intacto**: No toques los registros `www` o `@` en DNS
3. **SSL automático**: Vercel configura SSL automáticamente (esperar 5-10 min)
4. **Deploy automático**: Cada push a `main` → Deploy automático en Vercel
5. **Sin basePath**: Ya no necesitas `/sistema` en las URLs, todo es directo

---

## 🆘 Si Necesitas Ayuda

Si algo no funciona:
1. Revisar logs en Vercel → Deploys → Último deploy
2. Revisar logs en Railway → Deployments → Último deployment
3. Verificar DNS en https://dnschecker.org
4. Verificar variables de entorno en ambos servicios

---

## 🎯 Próximos Pasos Después del Deploy

1. Crear primer usuario admin (registro sin invitación)
2. Enviar invitaciones a otros usuarios
3. Probar todas las funcionalidades
4. Configurar backups de MongoDB Atlas (recomendado)

