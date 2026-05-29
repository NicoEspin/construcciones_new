# Checklist para Producción - MUROS

## 🔴 CRÍTICO - Antes de Deploy

### 1. Variables de Entorno en Railway (Backend)

**OBLIGATORIAS:**
```env
NODE_ENV=production
MONGODB_URI=tu_mongo_atlas_uri_completo
JWT_SECRET=generar_secreto_fuerte_aqui (NO usar el de ejemplo)
FRONTEND_URL=https://murosnegocios.com/sistema
API_BASE_URL=https://api.murosnegocios.com
REGISTRATION_CODE=CODIGO_FUERTE_AQUI (OBLIGATORIO)
RESEND_API_KEY=re_tu_api_key_de_resend
```

**Generar JWT_SECRET seguro:**
```bash
# Opción 1: Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Opción 2: Online
# https://randomkeygen.com/ (usar "CodeIgniter Encryption Keys")
```

### 2. Variables de Entorno en Vercel (Frontend)

**OBLIGATORIAS:**
```env
NEXT_PUBLIC_API_URL=https://api.murosnegocios.com/api
NEXT_PUBLIC_BASE_PATH=/sistema
```

### 3. Verificar en Código

**NO debe haber:**
- ❌ URLs hardcodeadas (`localhost`, IPs locales)
- ❌ Códigos de prueba en variables de entorno
- ❌ `console.log` con información sensible
- ❌ Tokens o credenciales en código

**SÍ debe haber:**
- ✅ Todas las URLs desde variables de entorno
- ✅ `NODE_ENV=production` en Railway
- ✅ Código de registro configurado

## 🧹 Limpiar para Producción

### Backend

1. **Verificar `backend/.env` NO está en Git:**
   ```bash
   git status
   # No debe aparecer backend/.env
   ```

2. **Verificar `.gitignore` incluye:**
   ```
   .env
   .env.local
   .env.production.local
   ```

3. **Eliminar archivos de desarrollo (si existen):**
   - `backend/.env` (no debe estar en repo)
   - Cualquier archivo de test temporal

### Frontend

1. **Verificar `frontend/.env.local` NO está en Git:**
   ```bash
   git status
   # No debe aparecer frontend/.env.local
   ```

2. **Verificar `.gitignore` incluye:**
   ```
   .env.local
   .env*.local
   ```

3. **Eliminar archivos de desarrollo:**
   - `frontend/.env.local` (no debe estar en repo)

## ✅ Verificaciones Finales

### Antes de Deploy

- [ ] `REGISTRATION_CODE` configurado en Railway (OBLIGATORIO)
- [ ] `JWT_SECRET` generado y configurado (NO el de ejemplo)
- [ ] `MONGODB_URI` correcto con password real
- [ ] `FRONTEND_URL` apunta a `/sistema`
- [ ] `RESEND_API_KEY` configurado
- [ ] `NODE_ENV=production` en Railway
- [ ] No hay archivos `.env` en el repositorio
- [ ] Ramas `main` y `develop` están en GitHub

### Después de Deploy

- [ ] Frontend accesible en `https://murosnegocios.com/sistema`
- [ ] Backend responde en `https://api.murosnegocios.com/health`
- [ ] Login funciona
- [ ] Registro requiere código (probar sin código → debe fallar)
- [ ] Email de recuperación funciona (en producción)
- [ ] Rutas protegidas redirigen sin token
- [ ] Token inválido redirige a login (Test 7 y 8)
- [ ] Mensajes de error específicos en registro (Test 34 y 35)

## 🔐 Seguridad en Producción

### Lo que DEBE estar configurado:

1. **REGISTRATION_CODE:**
   - ✅ Configurado en Railway
   - ✅ Código fuerte (no "test123" o similar)
   - ✅ Solo compartido con usuarios autorizados

2. **JWT_SECRET:**
   - ✅ Generado aleatoriamente
   - ✅ Largo (mínimo 32 caracteres)
   - ✅ Nunca compartido ni commitado

3. **MONGODB_URI:**
   - ✅ Con password real (no de ejemplo)
   - ✅ Con nombre de base de datos correcto
   - ✅ IP whitelist configurada en Atlas (si aplica)

4. **Email Service:**
   - ✅ Resend API Key configurado
   - ✅ Dominio verificado en Resend
   - ✅ Email "from" configurado correctamente

### Lo que NO debe estar:

- ❌ Códigos de prueba (`TEST123`, etc.)
- ❌ Secrets de ejemplo
- ❌ URLs de localhost
- ❌ Archivos `.env` en el repositorio

## 📝 Comandos Útiles

### Verificar que no hay archivos sensibles en Git
```bash
git ls-files | grep -E "\.env$|\.env\.local$"
# No debe mostrar nada
```

### Verificar variables de entorno en Railway
- Ir a Railway → Tu proyecto → Variables
- Verificar que todas las variables estén configuradas

### Verificar variables de entorno en Vercel
- Ir a Vercel → Tu proyecto → Settings → Environment Variables
- Verificar que todas las variables estén configuradas

## ⚠️ IMPORTANTE

**NUNCA hacer commit de:**
- Archivos `.env`
- Archivos `.env.local`
- Códigos de registro
- Secrets o tokens
- URLs con credenciales

**SIEMPRE verificar:**
- Que `.gitignore` esté configurado correctamente
- Que las variables de entorno estén solo en Railway/Vercel
- Que el código funcione con variables de entorno (no hardcodeado)

