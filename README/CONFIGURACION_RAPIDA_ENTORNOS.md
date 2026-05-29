# ⚡ Configuración Rápida: Separar Desarrollo de Producción

## 🎯 Objetivo

Tener bases de datos separadas para que tus cambios en desarrollo NO afecten producción.

---

## 📝 Pasos Rápidos

### 1. Backend - Crear `.env` de Desarrollo

En la carpeta `backend/`, crea un archivo `.env` con este contenido:

```env
# Base de datos de DESARROLLO (diferente a producción)
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev

PORT=3001
NODE_ENV=development

JWT_SECRET=dev_secret_key_cambiar_en_produccion

FRONTEND_URL=http://localhost:3000
```

**Si usas MongoDB Atlas**, cambia `MONGODB_URI` por:
```env
MONGODB_URI=mongodb+srv://usuario:password@cluster-dev.mongodb.net/muros_gastos_dev
```

### 2. Frontend - Crear `.env.local` de Desarrollo

En la carpeta `frontend/`, crea un archivo `.env.local` con este contenido:

```env
# URL del API de DESARROLLO
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

**Si usas IP local**, cambia por:
```env
NEXT_PUBLIC_API_URL=http://192.168.1.56:3001/api
```

### 3. Reiniciar Servidores

```bash
# Backend
cd backend
npm start

# Frontend (en otra terminal)
cd frontend
npm run dev
```

---

## ✅ Verificar que Funciona

1. **Crea un proyecto de prueba** en la aplicación
2. **Verifica en MongoDB** que se guardó en `muros_gastos_dev` (no en producción)
3. **Confirma** que la app en producción NO muestra este proyecto

---

## 🔄 Cambiar entre Desarrollo y Producción

### Para Desarrollo:
- Backend: Usa `.env` con `MONGODB_URI` de desarrollo
- Frontend: Usa `.env.local` con `NEXT_PUBLIC_API_URL` de desarrollo

### Para Producción:
- Backend: Configura variables en Railway/Render con `MONGODB_URI` de producción
- Frontend: Configura variables en Vercel con `NEXT_PUBLIC_API_URL` de producción

---

## ⚠️ Importante

- ✅ `.env` y `.env.local` NO se suben al repositorio (ya están en .gitignore)
- ✅ Desarrollo usa `muros_gastos_dev`
- ✅ Producción usa `muros_gastos_prod` (o el nombre que tengas)
- ✅ Nunca mezcles las bases de datos

---

## 🆘 Problemas Comunes

**"Sigue usando producción"**
→ Verifica que `.env` existe y tiene `MONGODB_URI` correcto
→ Reinicia el servidor backend

**"Frontend no conecta"**
→ Verifica que `.env.local` existe y tiene `NEXT_PUBLIC_API_URL` correcto
→ Reinicia `npm run dev`
