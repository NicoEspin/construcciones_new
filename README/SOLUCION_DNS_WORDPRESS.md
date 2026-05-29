# 🔧 Solución: Error 404 en WordPress (murosnegocios.com)

## 🚨 Problema

Después de borrar y recrear el registro DNS de `www`, WordPress muestra error 404 de Vercel:
- `https://murosnegocios.com` → Error 404 "DEPLOYMENT_NOT_FOUND"
- `https://www.murosnegocios.com` → Error 404 "DEPLOYMENT_NOT_FOUND"

**Causa**: Los registros DNS de `www` y/o `@` están apuntando a Vercel en lugar de a WordPress.

---

## ✅ Solución: Configurar DNS Correctamente

### Configuración Correcta en Hostinger

Necesitas tener estos registros DNS configurados:

#### 1. Para WordPress (Página Principal)

**Registro A o CNAME para `www`:**
```
Tipo: CNAME (o A según lo que WordPress requiera)
Nombre: www
Valor: (La URL que WordPress/Hostinger te da, ej: tu-sitio.hosting.com o IP de WordPress)
TTL: 3600
```

**Registro A para dominio raíz `@`:**
```
Tipo: A
Nombre: @ (o murosnegocios.com)
Valor: (La IP que WordPress/Hostinger te da)
TTL: 3600
```

#### 2. Para Sistema (Vercel)

**Registro CNAME para `sistema`:**
```
Tipo: CNAME
Nombre: sistema
Valor: cname.vercel-dns.com (o el que Vercel te indique)
TTL: 3600
```

#### 3. Para API (Railway)

**Registro CNAME para `api`:**
```
Tipo: CNAME
Nombre: api
Valor: (La URL que Railway te da)
TTL: 3600
```

---

## 📋 Pasos para Solucionar

### PASO 1: Verificar Registros DNS Actuales

1. Login en Hostinger
2. Ir a "Dominios" → `murosnegocios.com`
3. Ir a "Zona DNS" o "DNS"
4. **Revisar TODOS los registros** que tienes

### PASO 2: Identificar el Problema

Busca registros que tengan:
- **Nombre**: `www` o `@` (dominio raíz)
- **Valor**: Que contenga `vercel` o `cname.vercel-dns.com`

**Estos registros están mal** y deben apuntar a WordPress, NO a Vercel.

### PASO 3: Corregir Registros DNS

#### Opción A: Si WordPress está en Hostinger

1. En Hostinger, busca la información de tu hosting de WordPress
2. Deberías tener:
   - Una IP para el registro A de `@`
   - Una URL para el CNAME de `www`

**Configurar:**
```
Registro A:
Nombre: @
Tipo: A
Valor: (IP de WordPress en Hostinger)
TTL: 3600

Registro CNAME:
Nombre: www
Tipo: CNAME
Valor: (URL de WordPress, ej: tu-sitio.hosting.com)
TTL: 3600
```

#### Opción B: Si WordPress está en otro hosting

1. Contacta a tu proveedor de hosting de WordPress
2. Pide:
   - La IP para el registro A de `@`
   - La URL para el CNAME de `www`

**Configurar igual que Opción A**

### PASO 4: Eliminar Registros Incorrectos

Si encuentras registros de `www` o `@` que apuntan a Vercel:
1. **Elimínalos**
2. Crea los nuevos registros apuntando a WordPress (Paso 3)

### PASO 5: Verificar que Solo `sistema` Apunta a Vercel

Asegúrate de que:
- ✅ `sistema` → Vercel (CNAME)
- ✅ `api` → Railway (CNAME)
- ✅ `www` → WordPress (CNAME o A)
- ✅ `@` → WordPress (A)

---

## 🔍 Cómo Verificar los Valores Correctos

### Para WordPress en Hostinger:

1. En Hostinger → "Hosting" → Tu plan de hosting
2. Busca información de:
   - **IP del servidor**
   - **Nombre del servidor** o **URL de hosting**

### Para WordPress en otro hosting:

1. Revisa el panel de control de tu hosting
2. Busca "DNS" o "Configuración de dominio"
3. Ahí deberías ver los valores correctos

---

## ⏱️ Tiempo de Propagación

Después de corregir los registros DNS:
- **Tiempo mínimo**: 5-10 minutos
- **Tiempo máximo**: 24 horas
- **Típico**: 30 minutos - 2 horas

**Verificar propagación**: https://dnschecker.org
- Buscar: `www.murosnegocios.com`
- Debe apuntar a WordPress, NO a Vercel

---

## ✅ Verificación Final

Después de esperar la propagación:

1. **WordPress debe funcionar**:
   - ✅ `https://www.murosnegocios.com` → Página de WordPress
   - ✅ `https://murosnegocios.com` → Redirige a WordPress

2. **Sistema debe funcionar**:
   - ✅ `https://sistema.murosnegocios.com` → Sistema de gestión

3. **API debe funcionar**:
   - ✅ `https://api.murosnegocios.com/health` → Respuesta del API

---

## 🚨 Si WordPress Sigue Sin Funcionar

### Opción 1: Contactar Soporte de Hostinger

1. Ir a Hostinger → Soporte
2. Explicar: "Borré el registro DNS de www y ahora mi sitio WordPress no funciona"
3. Pedirles que te den los valores correctos para:
   - Registro A de `@`
   - Registro CNAME de `www`

### Opción 2: Restaurar desde Backup de DNS

Si Hostinger tiene backup de configuración DNS:
1. Buscar opción "Restaurar configuración DNS"
2. Restaurar a una fecha anterior (antes de borrar el registro)

### Opción 3: Verificar en WordPress

1. Login en WordPress Admin
2. Settings → General
3. Verificar que "WordPress Address (URL)" y "Site Address (URL)" sean correctos
4. Deben ser: `https://www.murosnegocios.com` o `https://murosnegocios.com`

---

## 📝 Resumen de Configuración Correcta

```
┌─────────────────────────────────────────┐
│ Registros DNS Correctos                │
├─────────────────────────────────────────┤
│ @ (raíz)     → A      → IP WordPress    │
│ www          → CNAME  → URL WordPress   │
│ sistema      → CNAME  → Vercel          │
│ api          → CNAME  → Railway         │
└─────────────────────────────────────────┘
```

**IMPORTANTE**: 
- `www` y `@` → WordPress
- `sistema` → Vercel
- `api` → Railway

---

## 🆘 Si Necesitas Ayuda Inmediata

1. **Screenshot de tu Zona DNS** en Hostinger
2. **Valores actuales** de los registros `www` y `@`
3. **Dónde está alojado WordPress** (Hostinger u otro)

Con esa información puedo darte los valores exactos para configurar.

