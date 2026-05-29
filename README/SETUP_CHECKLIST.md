# Checklist de Configuración - MUROS

## ✅ Completado

- [x] Email service (Resend) integrado
- [x] Separación dev/prod configurada
- [x] Estructura de ramas Git preparada
- [x] Subruta `/sistema` configurada
- [x] Variables de entorno preparadas

## 📋 Pendiente (Cuando tengas las credenciales)

### 1. Crear Cuentas
- [ ] Resend: https://resend.com
- [ ] Railway: https://railway.app
- [ ] Vercel: https://vercel.com

### 2. Configurar Ramas Git
- [ ] Crear rama `develop`
- [ ] Configurar protección de rama `main` en GitHub

### 3. Configurar Backend (Railway)
- [ ] Conectar repositorio
- [ ] Configurar branch: `main`
- [ ] Agregar variables de entorno (te paso las que faltan)
- [ ] Configurar dominio: `api.murosnegocios.com`

### 4. Configurar Frontend (Vercel)
- [ ] Conectar repositorio
- [ ] Configurar branch: `main`
- [ ] Agregar variables de entorno (te paso las que faltan)
- [ ] Configurar dominio: `murosnegocios.com`
- [ ] Configurar base path: `/sistema`

### 5. Verificar
- [ ] Frontend accesible en `/sistema`
- [ ] Backend responde en `/health`
- [ ] Email de recuperación funciona
- [ ] Seguridad: rutas protegidas funcionan

## 📝 Credenciales que Necesito

Cuando tengas las cuentas creadas, pasame:

1. **MongoDB Atlas URI** (ya lo tienes)
2. **Resend API Key** (después de crear cuenta)
3. **Railway URL** (opcional, si ya la tienes)
4. **Vercel URL** (opcional, si ya la tienes)

Y yo organizo todas las variables de entorno para producción.

