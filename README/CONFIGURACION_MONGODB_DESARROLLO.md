# 🗄️ Configuración de MongoDB para Desarrollo

## 📋 Opciones Disponibles

Tienes **2 opciones** para MongoDB en desarrollo:

---

## ✅ Opción 1: MongoDB Local (Recomendado para Desarrollo)

### Ventajas
- ✅ Gratis
- ✅ Rápido (sin latencia de red)
- ✅ No consume cuota de Atlas
- ✅ Funciona offline
- ✅ Fácil de resetear/limpiar

### Configuración

1. **Instalar MongoDB Local** (si no lo tienes):

   **Windows**:
   ```bash
   # Con Chocolatey
   choco install mongodb
   
   # O descargar desde:
   # https://www.mongodb.com/try/download/community
   ```

   **Verificar instalación**:
   ```bash
   mongod --version
   ```

2. **Iniciar MongoDB** (si no está como servicio):
   ```bash
   # Windows (si está instalado como servicio, se inicia automáticamente)
   # Si no, ejecuta:
   mongod
   ```

3. **Configurar `.env` en backend**:
   ```env
   MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev
   ```

4. **Verificar conexión**:
   ```bash
   # Abrir MongoDB Shell
   mongosh
   
   # Ver bases de datos
   show dbs
   
   # Deberías ver muros_gastos_dev cuando la uses por primera vez
   ```

---

## ✅ Opción 2: MongoDB Atlas (Cluster Separado)

### Ventajas
- ✅ Mismo entorno que producción
- ✅ Accesible desde cualquier lugar
- ✅ No necesitas instalar nada local

### Configuración

1. **Crear un nuevo cluster en MongoDB Atlas**:
   - Ve a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Crea un nuevo cluster (puede ser el tier gratuito)
   - Nómbralo "Development" o "Dev"

2. **Crear base de datos de desarrollo**:
   - En el cluster, crea una base de datos llamada `muros_gastos_dev`
   - O usa el nombre que prefieras (ej: `muros_dev`)

3. **Obtener Connection String**:
   - Ve a "Connect" → "Connect your application"
   - Copia la connection string
   - Reemplaza `<password>` con tu contraseña
   - Reemplaza `<dbname>` con `muros_gastos_dev`

4. **Configurar `.env` en backend**:
   ```env
   MONGODB_URI=mongodb+srv://usuario:password@cluster-dev.mongodb.net/muros_gastos_dev?retryWrites=true&w=majority
   ```

5. **Configurar Network Access**:
   - En Atlas → Network Access
   - Agrega `0.0.0.0/0` (permite desde cualquier IP) para desarrollo
   - O agrega tu IP específica para más seguridad

---

## 🎯 Recomendación

**Para desarrollo local, usa MongoDB Local (Opción 1)** porque:
- Es más rápido
- No depende de internet
- No consume recursos de Atlas
- Es más fácil de resetear cuando necesites limpiar datos de prueba

**Usa Atlas (Opción 2)** solo si:
- No puedes instalar MongoDB localmente
- Necesitas acceder desde múltiples dispositivos
- Quieres el mismo entorno que producción

---

## 📝 Configuración Completa de `.env` para Desarrollo

### Backend (`backend/.env`)

```env
# MongoDB - DESARROLLO
# Opción 1: Local
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev

# Opción 2: Atlas (descomenta y usa esta si prefieres Atlas)
# MONGODB_URI=mongodb+srv://usuario:password@cluster-dev.mongodb.net/muros_gastos_dev?retryWrites=true&w=majority

# Server
PORT=3001
NODE_ENV=development

# JWT
JWT_SECRET=dev_secret_key_cambiar_en_produccion

# CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)

```env
# API Backend - DESARROLLO
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# O si usas IP local (como veo que tienes):
# NEXT_PUBLIC_API_URL=http://192.168.1.58:3001/api
```

---

## ✅ Verificar que Funciona

### 1. Verificar MongoDB Local

```bash
# Abrir MongoDB Shell
mongosh

# Ver bases de datos
show dbs

# Conectar a tu base de desarrollo
use muros_gastos_dev

# Ver colecciones (debería estar vacía al inicio)
show collections
```

### 2. Verificar Backend

```bash
cd backend
npm start

# Deberías ver en los logs:
# ✅ MongoDB conectado: localhost:27017
# 📡 Ambiente: development
```

### 3. Verificar Frontend

```bash
cd frontend
npm run dev

# Abre http://localhost:3000
# Intenta hacer login o crear un proyecto
# Verifica que se guarda en muros_gastos_dev (no en producción)
```

---

## 🔍 Diferencias Clave

| Aspecto | Desarrollo | Producción |
|---------|------------|------------|
| **Base de datos** | `muros_gastos_dev` | `muros_gastos_prod` |
| **MongoDB URI** | `mongodb://localhost:27017/...` o Atlas Dev | Atlas Production |
| **NODE_ENV** | `development` | `production` |
| **Frontend URL** | `http://localhost:3000` | `https://sistema.murosnegocios.com` |
| **API URL** | `http://localhost:3001/api` | `https://api.murosnegocios.com/api` |

---

## 🆘 Troubleshooting

### Problema: "Cannot connect to MongoDB"

**Solución**:
1. Verifica que MongoDB está corriendo:
   ```bash
   # Windows
   services.msc
   # Busca "MongoDB" y verifica que esté "Running"
   ```

2. Verifica que el puerto 27017 está libre:
   ```bash
   netstat -an | findstr 27017
   ```

3. Verifica la URI en `.env`:
   - Debe ser exactamente: `mongodb://localhost:27017/muros_gastos_dev`
   - Sin espacios extra
   - Sin caracteres especiales

### Problema: "Base de datos no existe"

**Solución**:
- No te preocupes, MongoDB crea la base de datos automáticamente cuando la uses por primera vez
- Solo asegúrate de que la URI tenga el nombre correcto: `muros_gastos_dev`

### Problema: "Sigue usando producción"

**Solución**:
1. Verifica que `.env` existe en `backend/`
2. Verifica que tiene `MONGODB_URI` correcto
3. Reinicia el servidor backend
4. Verifica los logs: debe decir `Ambiente: development`

---

## 📝 Resumen Rápido

**Para desarrollo local, usa**:
```env
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev
```

**Si no puedes instalar MongoDB local, usa Atlas**:
```env
MONGODB_URI=mongodb+srv://usuario:password@cluster-dev.mongodb.net/muros_gastos_dev
```

¡Listo! 🎉
