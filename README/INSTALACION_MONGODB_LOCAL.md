# 🗄️ Instalación de MongoDB Local (Windows)

## 📋 Pasos de Instalación

### 1. Descargar MongoDB Community Edition

1. Ve a: https://www.mongodb.com/try/download/community
2. Selecciona:
   - **Version**: 7.0 (o la más reciente estable)
   - **Platform**: Windows
   - **Package**: MSI
3. Haz clic en "Download"

### 2. Instalar MongoDB

1. Ejecuta el instalador `.msi`
2. Sigue el asistente:
   - ✅ Marca "Complete" (instalación completa)
   - ✅ Marca "Install MongoDB as a Service" (se inicia automáticamente)
   - ✅ Marca "Install MongoDB Compass" (interfaz gráfica, opcional pero útil)
3. Completa la instalación

### 3. Verificar Instalación

Abre una terminal (PowerShell o CMD) y ejecuta:

```bash
mongod --version
```

Deberías ver algo como:
```
db version v7.0.x
```

### 4. Verificar que MongoDB está Corriendo

```bash
# Verificar servicio (Windows)
services.msc
# Busca "MongoDB" y verifica que esté "Running"
```

O verifica el puerto:
```bash
netstat -an | findstr 27017
```

Deberías ver algo como:
```
TCP    0.0.0.0:27017          0.0.0.0:0              LISTENING
```

---

## 🔧 Configuración para Usar IP Local

### Backend - Archivo `.env`

Como usas IP local (`192.168.1.58`) para acceder desde el celular, MongoDB local funcionará igual porque escucha en todas las interfaces (`0.0.0.0`).

En `backend/.env`:

```env
# MongoDB Local - Funciona con localhost Y con IP local
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev
# O si prefieres usar la IP directamente (también funciona):
# MONGODB_URI=mongodb://192.168.1.58:27017/muros_gastos_dev

PORT=3001
NODE_ENV=development

JWT_SECRET=dev_secret_key_cambiar_en_produccion

# CORS - Permite acceso desde IP local y localhost
FRONTEND_URL=http://localhost:3000
```

**Nota**: MongoDB local escucha en `0.0.0.0:27017`, así que funciona tanto con `localhost` como con `192.168.1.58`.

### Frontend - Archivo `.env.local`

Ya lo tienes configurado correctamente:

```env
NEXT_PUBLIC_API_URL=http://192.168.1.58:3001/api
```

Esto está bien porque:
- ✅ Funciona desde tu PC (`localhost`)
- ✅ Funciona desde tu celular (misma red WiFi)
- ✅ El backend puede conectarse a MongoDB local sin problemas

---

## ✅ Verificar que Todo Funciona

### 1. Verificar MongoDB

```bash
# Abrir MongoDB Shell
mongosh

# Ver bases de datos
show dbs

# Deberías ver "admin", "config", "local" (y muros_gastos_dev cuando la uses)
```

### 2. Verificar Backend

```bash
cd backend
npm start

# Deberías ver:
# ✅ MongoDB conectado: localhost:27017
# 📡 Ambiente: development
# 🚀 Servidor corriendo en 0.0.0.0:3001
```

### 3. Verificar Frontend

```bash
cd frontend
npm run dev

# Abre desde tu PC: http://localhost:3000
# O desde tu celular: http://192.168.1.58:3000
```

### 4. Probar Conexión

1. Desde tu PC o celular, abre la app
2. Intenta hacer login o crear un proyecto
3. Verifica en MongoDB:
   ```bash
   mongosh
   use muros_gastos_dev
   show collections
   # Deberías ver las colecciones creadas
   ```

---

## 🔍 Configuración de CORS (Ya está bien)

El backend ya está configurado para aceptar conexiones desde:
- `localhost:3000`
- `192.168.x.x:3000` (cualquier IP local)

No necesitas cambiar nada en el código.

---

## 📝 Resumen de Configuración

### Backend (`backend/.env`)
```env
MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev
PORT=3001
NODE_ENV=development
JWT_SECRET=dev_secret_key_cambiar_en_produccion
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://192.168.1.58:3001/api
```

---

## ✅ Checklist Final

- [ ] MongoDB instalado y corriendo
- [ ] Backend `.env` configurado con `muros_gastos_dev`
- [ ] Frontend `.env.local` configurado con IP local
- [ ] Backend inicia sin errores
- [ ] Frontend inicia sin errores
- [ ] Puedes acceder desde PC y celular
- [ ] Los datos se guardan en `muros_gastos_dev` (no en producción)

---

## 🆘 Troubleshooting

### Problema: "Cannot connect to MongoDB"

**Solución**:
1. Verifica que el servicio MongoDB está corriendo:
   ```bash
   services.msc
   # Busca "MongoDB" → debe estar "Running"
   ```

2. Si no está corriendo, inícialo:
   ```bash
   # Como administrador
   net start MongoDB
   ```

### Problema: "MongoDB no se inicia"

**Solución**:
1. Verifica los logs en: `C:\Program Files\MongoDB\Server\7.0\log\mongod.log`
2. Verifica que el puerto 27017 no esté ocupado:
   ```bash
   netstat -an | findstr 27017
   ```

### Problema: "No puedo acceder desde el celular"

**Solución**:
1. Verifica que PC y celular están en la misma red WiFi
2. Verifica el firewall de Windows:
   - Permite conexiones entrantes en puerto 3001
   - O desactiva temporalmente el firewall para probar
3. Verifica la IP de tu PC:
   ```bash
   ipconfig
   # Busca "IPv4 Address" en tu adaptador WiFi
   ```

---

## 🎯 Respuesta Directa

**Sí, solo necesitas configurar los `.env`**, no hay que cambiar código porque:

1. ✅ MongoDB local escucha en todas las interfaces (`0.0.0.0:27017`)
2. ✅ El backend ya acepta conexiones desde IP local (CORS configurado)
3. ✅ El frontend ya está configurado con tu IP
4. ✅ Todo el código ya está preparado para usar variables de entorno

**Solo configura**:
- Backend `.env` → `MONGODB_URI=mongodb://localhost:27017/muros_gastos_dev`
- Frontend `.env.local` → Ya lo tienes bien (`http://192.168.1.58:3001/api`)

¡Y listo! 🎉
