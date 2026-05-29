# Plan de Despliegue - MUROS

## 🎯 Arquitectura Propuesta

### Desarrollo Local
- Frontend: `localhost:3000`
- Backend: `localhost:3001`
- MongoDB: Atlas (gratis)
- Email: Solo consola (no envía)

### Producción
- Frontend: **Vercel** (gratis) → `https://murosnegocios.com`
- Backend: **Railway** (gratis) → `https://api.murosnegocios.com`
- MongoDB: Atlas (ya lo tienes)
- Email: **Resend** (gratis hasta 3,000/mes)

## 📦 Servicios Gratuitos Recomendados

### 1. Frontend → Vercel
- ✅ Gratis para siempre
- ✅ Deploy automático desde GitHub
- ✅ SSL incluido
- ✅ Dominio personalizado fácil
- ✅ Perfecto para Next.js

### 2. Backend → Railway
- ✅ $5 crédito gratis/mes (suficiente para MVP)
- ✅ Deploy automático desde GitHub
- ✅ Variables de entorno fáciles
- ✅ SSL incluido
- ✅ Alternativa: Render (mismo concepto)

### 3. Email → Resend
- ✅ Gratis hasta 3,000 emails/mes
- ✅ Muy fácil de integrar
- ✅ Alternativa: SendGrid (100 emails/día gratis)

## 🔧 Configuración Necesaria

### Variables de Entorno - Producción

**Backend (.env en Railway):**
```env
NODE_ENV=production
MONGODB_URI=tu_mongo_atlas_uri
JWT_SECRET=generar_secreto_fuerte
FRONTEND_URL=https://murosnegocios.com
API_BASE_URL=https://api.murosnegocios.com
RESEND_API_KEY=tu_key_de_resend
```

**Frontend (.env en Vercel):**
```env
NEXT_PUBLIC_API_URL=https://api.murosnegocios.com
```

## 📝 Pasos para Implementar

1. **Configurar Email Service (Resend)**
   - Crear cuenta en resend.com
   - Obtener API key
   - Integrar en `authController.js`

2. **Separar Configuraciones Dev/Prod**
   - Crear `.env.development` y `.env.production`
   - Ajustar código para usar según NODE_ENV

3. **Preparar para Deploy**
   - Crear repositorio GitHub (si no existe)
   - Configurar Railway para backend
   - Configurar Vercel para frontend
   - Conectar dominio murosnegocios.com

## 🚀 Orden de Implementación

1. ✅ Integrar Resend para emails
2. ✅ Separar variables de entorno dev/prod
3. ✅ Crear cuenta Railway + Vercel
4. ✅ Deploy backend a Railway
5. ✅ Deploy frontend a Vercel
6. ✅ Configurar dominio murosnegocios.com
7. ✅ Probar en producción

## ⚠️ Importante

- Mantener desarrollo local funcionando
- No romper nada existente
- Todo debe funcionar en ambos ambientes
- Variables de entorno separadas por ambiente

