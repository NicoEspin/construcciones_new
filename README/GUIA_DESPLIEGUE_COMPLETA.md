# 🚀 Guía Completa de Despliegue - MUROS

## 📋 Resumen

Esta guía te lleva paso a paso para desplegar el sistema MUROS en producción usando:
- **Frontend**: Vercel (Next.js)
- **Backend**: Railway (Node.js/Express)
- **Email**: Resend
- **Base de datos**: MongoDB Atlas

---

## 🔑 Paso 1: Generar y Guardar Credenciales

### JWT_SECRET (Ya generado)
```
aed189b5d72ae729ea438eec898e178ac7beab1b08d47c7c3640cae45fe29f731558b53705f3c2bf4979e98bdc4e832a4090f692f090abf4f17532127f238416
```
**⚠️ IMPORTANTE**: Guarda este valor de forma segura. Lo necesitarás para Railway.

### MongoDB Atlas
- Ya tienes tu `MONGODB_URI` configurado
- Verifica que la base de datos esté accesible desde cualquier IP (o configura whitelist en Atlas)

---

## 📧 Paso 2: Configurar Resend (Email Service)

### 2.1 Crear cuenta en Resend
1. Ir a https://resend.com
2. Crear cuenta (plan gratuito incluye 3,000 emails/mes)
3. Verificar tu email

### 2.2 Verificar dominio (IMPORTANTE)
1. En Resend Dashboard → Domains
2. Agregar dominio: `murosnegocios.com`
3. Agregar los registros DNS que Resend te indique:
   - Registro TXT para verificación
   - Registro MX (opcional, para recibir emails)
4. Esperar verificación (puede tardar hasta 24 horas, pero generalmente es rápido)

### 2.3 Obtener API Key
1. En Resend Dashboard → API Keys
2. Crear nueva API Key
3. **Copiar el valor** (empieza con `re_`)
4. Guardarlo para Railway

**⚠️ NOTA**: Si no puedes verificar el dominio ahora, puedes usar el dominio de prueba de Resend (`onboarding@resend.dev`) temporalmente, pero los emails llegarán desde ese dominio.

---

## 🚂 Paso 3: Desplegar Backend en Railway

### 3.1 Crear cuenta y proyecto
1. Ir a https://railway.app
2. Login con GitHub
3. Click en "New Project"
4. Seleccionar "Deploy from GitHub repo"
5. Conectar tu repositorio: `rikiippp/sistema_gestion`
6. Seleccionar la rama: `main`

### 3.2 Configurar el servicio
1. Railway detectará automáticamente que es un proyecto Node.js
2. **IMPORTANTE**: Configurar el "Root Directory":
   - Click en el servicio
   - Settings → Root Directory
   - Cambiar a: `backend`
   - Guardar

### 3.3 Configurar variables de entorno
En Railway → Variables, agregar:

```env
NODE_ENV=production
PORT=3001
MONGODB_URI=tu_mongodb_atlas_uri_completo
JWT_SECRET=aed189b5d72ae729ea438eec898e178ac7beab1b08d47c7c3640cae45fe29f731558b53705f3c2bf4979e98bdc4e832a4090f692f090abf4f17532127f238416
FRONTEND_URL=https://murosnegocios.com/sistema
API_BASE_URL=https://api.murosnegocios.com
RESEND_API_KEY=re_tu_api_key_de_resend
```

**⚠️ IMPORTANTE**:
- Reemplaza `tu_mongodb_atlas_uri_completo` con tu URI real
- Reemplaza `re_tu_api_key_de_resend` con tu API key de Resend
- El `JWT_SECRET` ya está generado arriba

### 3.4 Configurar dominio personalizado
1. En Railway → Settings → Domains
2. Agregar dominio: `api.murosnegocios.com`
3. Railway te dará un registro CNAME
4. Agregar el registro CNAME en tu proveedor DNS:
   - Nombre: `api`
   - Tipo: `CNAME`
   - Valor: (el que Railway te da)
5. Esperar propagación DNS (5-30 minutos)

### 3.5 Verificar despliegue
1. Railway desplegará automáticamente
2. Verificar logs en Railway → Deployments
3. Probar endpoint: `https://api.murosnegocios.com/health`
4. Debe responder: `{"success":true,"message":"API funcionando correctamente",...}`

---

## ▲ Paso 4: Desplegar Frontend en Vercel

### 4.1 Crear cuenta y proyecto
1. Ir a https://vercel.com
2. Login con GitHub
3. Click en "Add New..." → "Project"
4. Importar repositorio: `rikiippp/sistema_gestion`
5. Configurar proyecto:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build` (automático)
   - **Output Directory**: `.next` (automático)

### 4.2 Configurar variables de entorno
En Vercel → Settings → Environment Variables, agregar:

```env
NEXT_PUBLIC_API_URL=https://api.murosnegocios.com/api
NEXT_PUBLIC_BASE_PATH=/sistema
```

**⚠️ IMPORTANTE**: 
- `NEXT_PUBLIC_API_URL` debe apuntar a tu backend en Railway
- `NEXT_PUBLIC_BASE_PATH` debe ser `/sistema` para la subruta

### 4.3 Configurar basePath en next.config.mjs
Verificar que `frontend/next.config.mjs` tenga:
```javascript
const nextConfig = {
  basePath: '/sistema',
  // ...
};
```

### 4.4 Configurar dominio personalizado
1. En Vercel → Settings → Domains
2. Agregar dominio: `murosnegocios.com`
3. Vercel te dará registros DNS
4. Agregar los registros en tu proveedor DNS:
   - Registro A o CNAME (Vercel te indica cuál)
5. Esperar propagación DNS (5-30 minutos)

### 4.5 Configurar subruta `/sistema`
1. En Vercel → Settings → Domains
2. Para `murosnegocios.com`, configurar:
   - Path: `/sistema`
   - Esto permite que el frontend funcione en `murosnegocios.com/sistema`

**⚠️ NOTA**: Si Vercel no permite configurar subrutas directamente, el `basePath` en `next.config.mjs` debería ser suficiente.

### 4.6 Verificar despliegue
1. Vercel desplegará automáticamente
2. Verificar logs en Vercel → Deployments
3. Probar acceso: `https://murosnegocios.com/sistema`
4. Debe mostrar la página de login

---

## ✅ Paso 5: Verificaciones Post-Despliegue

### 5.1 Backend
- [ ] `https://api.murosnegocios.com/health` responde correctamente
- [ ] Logs en Railway no muestran errores
- [ ] MongoDB se conecta correctamente (verificar logs)

### 5.2 Frontend
- [ ] `https://murosnegocios.com/sistema` carga correctamente
- [ ] Redirige a `/sistema/login` si no estás autenticado
- [ ] No hay errores en la consola del navegador

### 5.3 Funcionalidades
- [ ] **Login**: Probar login con usuario existente
- [ ] **Registro**: El primer usuario puede registrarse sin invitación (será admin)
- [ ] **Invitaciones**: Admin puede enviar invitaciones desde "Invitaciones"
- [ ] **Email**: Verificar que las invitaciones se envían (revisar inbox)
- [ ] **Gastos**: Crear un gasto de prueba
- [ ] **Obras**: Crear una obra de prueba
- [ ] **Dashboard**: Verificar que muestra datos correctamente
- [ ] **Reportes**: Generar un reporte PDF/CSV

### 5.4 Seguridad
- [ ] Acceso a `/sistema/dashboard` sin login redirige a login
- [ ] Token inválido redirige a login
- [ ] Solo admins pueden acceder a "Invitaciones"

---

## 🔧 Paso 6: Configuración DNS (Resumen)

### Registros DNS necesarios

En tu proveedor DNS (donde gestionas `murosnegocios.com`):

1. **Para Railway (Backend)**:
   ```
   Tipo: CNAME
   Nombre: api
   Valor: (el que Railway te da)
   ```

2. **Para Vercel (Frontend)**:
   ```
   Tipo: A o CNAME (Vercel te indica)
   Nombre: @ (o murosnegocios.com)
   Valor: (el que Vercel te da)
   ```

3. **Para Resend (Email)**:
   ```
   Tipo: TXT
   Nombre: @ (o murosnegocios.com)
   Valor: (el que Resend te da para verificación)
   ```

---

## 🐛 Solución de Problemas

### Backend no responde
- Verificar logs en Railway
- Verificar que `MONGODB_URI` sea correcto
- Verificar que `PORT` esté configurado (Railway lo asigna automáticamente)

### Frontend muestra errores
- Verificar que `NEXT_PUBLIC_API_URL` apunte al backend correcto
- Verificar que `NEXT_PUBLIC_BASE_PATH` sea `/sistema`
- Revisar consola del navegador para errores específicos

### Emails no se envían
- Verificar que `RESEND_API_KEY` esté configurado
- Verificar que el dominio esté verificado en Resend
- Revisar logs en Railway para errores de email

### CORS errors
- Verificar que `FRONTEND_URL` en Railway sea `https://murosnegocios.com/sistema`
- Verificar que el frontend use `https://api.murosnegocios.com/api`

### Dominio no funciona
- Esperar propagación DNS (puede tardar hasta 24 horas, pero generalmente 5-30 min)
- Verificar registros DNS con herramientas como `dig` o `nslookup`

---

## 📝 Checklist Final

Antes de considerar el despliegue completo:

### Backend (Railway)
- [ ] Servicio desplegado y funcionando
- [ ] Variables de entorno configuradas
- [ ] Dominio `api.murosnegocios.com` configurado
- [ ] Health check responde correctamente
- [ ] MongoDB conectado

### Frontend (Vercel)
- [ ] Proyecto desplegado y funcionando
- [ ] Variables de entorno configuradas
- [ ] Dominio `murosnegocios.com` configurado
- [ ] Accesible en `murosnegocios.com/sistema`
- [ ] Login funciona

### Email (Resend)
- [ ] Cuenta creada
- [ ] Dominio verificado (o usando dominio de prueba)
- [ ] API Key configurada en Railway
- [ ] Invitaciones se envían correctamente

### Funcionalidades
- [ ] Primer usuario puede registrarse (será admin)
- [ ] Admin puede enviar invitaciones
- [ ] Usuarios pueden registrarse con invitación
- [ ] Login funciona
- [ ] Dashboard muestra datos
- [ ] Gastos y obras funcionan
- [ ] Reportes se generan

---

## 🎉 ¡Listo!

Una vez completados todos los pasos, tu sistema estará en producción y listo para usar.

**Próximos pasos sugeridos**:
1. Crear el primer usuario admin (registro sin invitación)
2. Enviar invitaciones a otros usuarios
3. Probar todas las funcionalidades
4. Configurar backups de MongoDB Atlas (recomendado)

---

## 📞 Soporte

Si encuentras problemas:
1. Revisar logs en Railway/Vercel
2. Verificar variables de entorno
3. Revisar esta guía paso a paso
4. Verificar documentación de Railway/Vercel/Resend

**Última actualización**: 2025-01-XX

