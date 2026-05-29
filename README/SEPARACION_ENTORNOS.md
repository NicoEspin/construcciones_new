# 🔐 Separación de Entornos: Desarrollo vs Producción

## 📋 Problema

Actualmente, cuando trabajas en desarrollo local (localhost o IP local), los cambios y datos se guardan en la misma base de datos que usa la aplicación en producción. Esto significa que:

- ❌ Los datos de prueba aparecen en producción
- ❌ Los cambios de desarrollo afectan a usuarios reales
- ❌ No puedes hacer pruebas sin miedo

## ✅ Solución

Separar completamente los entornos usando diferentes bases de datos y configuraciones.

---

## 🛠️ Configuración Paso a Paso

### 1. Backend - Configurar Base de Datos de Desarrollo

#### Opción A: MongoDB Local (Recomendado para desarrollo)

1. **Instalar MongoDB localmente** (si no lo tienes):
   ```bash
   # Windows (con Chocolatey)
   choco install mongodb
   
   # O descargar desde: https://www.mongodb.com/try/download/community
   ```

2. **Crear base de datos de desarrollo**:
   - MongoDB se conecta automáticamente a `mongodb://localhost:27017`
   - La base de datos se crea automáticamente cuando se usa por primera vez

#### Opción B: MongoDB Atlas (Cluster Separado)

1. **Crear un nuevo cluster en MongoDB Atlas** llamado "Development" o "Dev"
2. **Crear una base de datos separada** (ej: `muros_gastos_dev`)
3. **Obtener la connection string** del nuevo cluster

### 2. Backend - Configurar Archivo .env

1. **En la carpeta `backend/`**, crea un archivo `.env` (copia de `.env.development.example`):

```bash
# Base de datos de DESARROLLO (diferente a producción)
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev
# O si usas Atlas:
# MONGODB_URI=mongodb+srv://usuario:password@cluster-dev.mongodb.net/muros_gastos_dev

PORT=3001
NODE_ENV=development

JWT_SECRET=dev_secret_key_cambiar_en_produccion

FRONTEND_URL=http://localhost:3000
```

2. **IMPORTANTE**: Asegúrate de que `.env` esté en `.gitignore` (no se sube al repositorio)

### 3. Frontend - Configurar Variables de Entorno

1. **En la carpeta `frontend/`**, crea un archivo `.env.local` (copia de `.env.development.example`):

```bash
# URL del API de DESARROLLO
NEXT_PUBLIC_API_URL=http://localhost:3001/api
# O si usas IP local:
# NEXT_PUBLIC_API_URL=http://192.168.1.56:3001/api
```

2. **IMPORTANTE**: Asegúrate de que `.env.local` esté en `.gitignore`

### 4. Verificar .gitignore

Asegúrate de que estos archivos estén en `.gitignore`:

```
# Backend
backend/.env
backend/.env.local
backend/.env.development
backend/.env.production

# Frontend
frontend/.env.local
frontend/.env.development.local
frontend/.env.production.local
```

---

## 🚀 Uso Diario

### Desarrollo Local

1. **Backend**:
   ```bash
   cd backend
   # Asegúrate de tener .env con MONGODB_URI de desarrollo
   npm start
   ```

2. **Frontend**:
   ```bash
   cd frontend
   # Asegúrate de tener .env.local con NEXT_PUBLIC_API_URL de desarrollo
   npm run dev
   ```

3. **Resultado**: 
   - ✅ Los datos se guardan en `muros_gastos_dev`
   - ✅ No afecta producción
   - ✅ Puedes hacer pruebas sin miedo

### Producción

1. **Backend**: Configura las variables de entorno en Railway/Render/etc. con:
   - `MONGODB_URI` → Base de datos de producción
   - `NODE_ENV=production`
   - `FRONTEND_URL` → URL de producción

2. **Frontend**: Configura en Vercel/etc.:
   - `NEXT_PUBLIC_API_URL` → URL del API de producción

---

## 📊 Estructura de Bases de Datos

```
MongoDB
├── muros_gastos_dev      ← Desarrollo (localhost)
│   ├── users
│   ├── projects
│   ├── expenses
│   └── ...
│
└── muros_gastos_prod     ← Producción (Atlas)
    ├── users
    ├── projects
    ├── expenses
    └── ...
```

---

## 🔍 Verificar que Funciona

### 1. Verificar Base de Datos de Desarrollo

```bash
# Conectar a MongoDB local
mongosh

# Ver bases de datos
show dbs

# Deberías ver muros_gastos_dev (desarrollo)
# Y NO deberías ver muros_gastos_prod (producción)
```

### 2. Verificar Variables de Entorno

**Backend**:
```bash
cd backend
node -e "require('dotenv').config(); console.log('MongoDB:', process.env.MONGODB_URI)"
```

**Frontend**:
```bash
cd frontend
# En el código, puedes hacer:
console.log('API URL:', process.env.NEXT_PUBLIC_API_URL)
```

---

## ⚠️ Checklist de Seguridad

- [ ] `.env` está en `.gitignore`
- [ ] `.env.local` está en `.gitignore`
- [ ] Base de datos de desarrollo es diferente a producción
- [ ] `JWT_SECRET` es diferente en desarrollo y producción
- [ ] `NEXT_PUBLIC_API_URL` apunta al backend correcto según el entorno

---

## 🆘 Troubleshooting

### Problema: Sigue usando la base de datos de producción

**Solución**: 
1. Verifica que el archivo `.env` existe en `backend/`
2. Verifica que `MONGODB_URI` apunta a la base de desarrollo
3. Reinicia el servidor backend

### Problema: Frontend no conecta al backend de desarrollo

**Solución**:
1. Verifica que `.env.local` existe en `frontend/`
2. Verifica que `NEXT_PUBLIC_API_URL` es correcta
3. Reinicia el servidor de desarrollo (`npm run dev`)

### Problema: No puedo crear usuarios en desarrollo

**Solución**:
1. Asegúrate de que la base de datos de desarrollo existe
2. Puedes crear un usuario admin manualmente o usar el script de migración

---

## 📝 Notas Importantes

1. **Nunca mezcles entornos**: Si trabajas en desarrollo, usa siempre la base de desarrollo
2. **Backup antes de cambios grandes**: Si vas a hacer cambios grandes en producción, haz backup primero
3. **Datos de prueba**: En desarrollo puedes crear datos de prueba sin miedo
4. **Sincronización**: Si necesitas datos reales en desarrollo, puedes exportar/importar desde producción (con cuidado)

---

## 🎯 Resumen

- ✅ Desarrollo → Base de datos `muros_gastos_dev` → No afecta producción
- ✅ Producción → Base de datos `muros_gastos_prod` → Datos reales
- ✅ Separación completa entre entornos
- ✅ Puedes hacer pruebas sin miedo
