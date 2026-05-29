# 🚂 Configuración Paso a Paso - Railway (Backend)

## 📋 Paso 1: Crear el Proyecto

1. Ir a https://railway.app
2. Login con GitHub
3. Click en **"New Project"** (botón verde arriba a la derecha)
4. Seleccionar **"Deploy from GitHub repo"**
5. Buscar y seleccionar tu repositorio: `rikiippp/sistema_gestion`
6. Railway comenzará a desplegar automáticamente

---

## 📁 Paso 2: Configurar Root Directory (IMPORTANTE)

**⚠️ Esto es CRÍTICO**: Railway necesita saber que el código está en la carpeta `backend/`, no en la raíz.

### Opción A: Si el proyecto ya está creado

1. En Railway, click en tu servicio/proyecto `sistema_gestion`
2. Ir a la pestaña **"Settings"** (arriba, junto a "Deployments", "Variables", "Metrics")
3. Scroll hacia abajo hasta encontrar la sección **"Source"** o **"Configuration"**
4. Buscar **"Root Directory"** o **"Working Directory"**
5. Cambiar de `./` (o vacío) a: `backend`
6. Click en **"Save"** o **"Update"**

### Opción B: Si no ves "Root Directory" en Settings

1. En Railway, click en tu servicio
2. Ir a **"Settings"**
3. Buscar la sección **"Source"**
4. Si no aparece "Root Directory", busca **"Configure Service"** o **"Service Settings"**
5. También puede estar en **"Deployments"** → Click en el deployment más reciente → **"Settings"**

### Opción C: Si aún no lo encuentras

1. En Railway Dashboard, click en tu proyecto
2. Click en el servicio (puede llamarse `sistema_gestion` o `web`)
3. En la parte superior, verás pestañas: **Deployments | Variables | Metrics | Settings**
4. Click en **"Settings"**
5. Scroll hasta encontrar:
   - **"Source"** → Aquí debería estar "Root Directory"
   - O **"Build & Deploy"** → Aquí puede estar "Root Directory"
   - O **"Configuration"** → Aquí puede estar "Root Directory"

---

## 🔧 Paso 3: Configurar Variables de Entorno

1. En Railway, click en tu servicio
2. Ir a la pestaña **"Variables"** (arriba)
3. Click en **"New Variable"** o **"Raw Editor"** (arriba a la derecha)
4. Agregar cada variable una por una:

```env
NODE_ENV=production
```

```env
PORT=3001
```

```env
MONGODB_URI=tu_mongodb_atlas_uri_completo
```

```env
JWT_SECRET=aed189b5d72ae729ea438eec898e178ac7beab1b08d47c7c3640cae45fe29f731558b53705f3c2bf4979e98bdc4e832a4090f692f090abf4f17532127f238416
```

```env
FRONTEND_URL=https://murosnegocios.com/sistema
```

```env
API_BASE_URL=https://api.murosnegocios.com
```

```env
RESEND_API_KEY=re_tu_api_key_de_resend
```

5. Click en **"Save"** después de agregar cada variable

**💡 Tip**: Si usas "Raw Editor", puedes pegar todas las variables de una vez:
```
NODE_ENV=production
PORT=3001
MONGODB_URI=tu_uri
JWT_SECRET=aed189b5d72ae729ea438eec898e178ac7beab1b08d47c7c3640cae45fe29f731558b53705f3c2bf4979e98bdc4e832a4090f692f090abf4f17532127f238416
FRONTEND_URL=https://murosnegocios.com/sistema
API_BASE_URL=https://api.murosnegocios.com
RESEND_API_KEY=re_tu_key
```

---

## 🌐 Paso 4: Configurar Dominio Personalizado

1. En Railway, click en tu servicio
2. Ir a **"Settings"**
3. Scroll hasta **"Networking"** o **"Domains"**
4. Click en **"Custom Domain"** o **"Generate Domain"**
5. Si usas "Custom Domain":
   - Escribir: `api.murosnegocios.com`
   - Railway te dará un registro CNAME
   - Copiar ese valor para agregarlo en tu DNS

---

## 🔍 Paso 5: Verificar que Root Directory esté configurado

1. Ir a **"Settings"**
2. Buscar **"Source"** o **"Build & Deploy"**
3. Verificar que **"Root Directory"** diga: `backend`
4. Si dice `./` o está vacío, cambiarlo a `backend` y guardar

---

## ⚠️ Si el Root Directory no aparece

Railway a veces oculta esta opción. Alternativas:

### Alternativa 1: Usar railway.json
Crear archivo `railway.json` en la raíz del proyecto:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "cd backend && npm install && npm run build"
  },
  "deploy": {
    "startCommand": "cd backend && npm start",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

### Alternativa 2: Configurar en el servicio
1. Click en el servicio
2. **"Settings"** → **"Deploy"**
3. Buscar **"Start Command"** y cambiarlo a:
   ```
   cd backend && npm start
   ```
4. Buscar **"Build Command"** y cambiarlo a:
   ```
   cd backend && npm install
   ```

---

## ✅ Verificar que todo funciona

1. Ir a **"Deployments"** en Railway
2. Verificar que el último deployment sea exitoso (verde)
3. Click en el deployment para ver logs
4. Probar el endpoint: `https://tu-dominio-railway.railway.app/health`
   - O si configuraste dominio: `https://api.murosnegocios.com/health`
5. Debe responder: `{"success":true,"message":"API funcionando correctamente",...}`

---

## 🐛 Problemas Comunes

### Error: "Cannot find package.json"
- **Causa**: Root Directory no está configurado
- **Solución**: Configurar Root Directory a `backend` (ver Paso 2)

### Error: "Module not found"
- **Causa**: Railway está buscando en la raíz, no en `backend/`
- **Solución**: Verificar Root Directory en Settings

### El servicio no inicia
- **Causa**: Puede ser que el comando de inicio esté mal
- **Solución**: En Settings → Deploy → Start Command, poner: `cd backend && npm start`

---

## 📸 Ubicación Visual de Root Directory

En Railway Settings, el Root Directory generalmente aparece en:

```
Settings
├── Source
│   ├── Repository: rikiippp/sistema_gestion
│   ├── Branch: main
│   └── Root Directory: [backend] ← AQUÍ
├── Build & Deploy
│   └── ...
└── Networking
    └── ...
```

O puede estar en:

```
Settings
├── Configuration
│   └── Root Directory: [backend] ← AQUÍ
└── ...
```

---

**Si aún no lo encuentras**, dime qué ves exactamente en la pestaña "Settings" y te ayudo a ubicarlo.

