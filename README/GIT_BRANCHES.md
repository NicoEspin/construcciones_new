# Estructura de Ramas Git - MUROS

## 🌿 Ramas Configuradas

### `main` (Producción)
- **Propósito**: Código estable en producción
- **Deploy**: Automático a Railway (backend) y Vercel (frontend)
- **Protección**: Solo merge desde `develop` (pull requests)
- **URLs**:
  - Frontend: `https://murosnegocios.com/sistema`
  - Backend: `https://api.murosnegocios.com`

### `develop` (Desarrollo)
- **Propósito**: Código en desarrollo y testing
- **Deploy**: Opcional (puedes configurar ambiente de staging)
- **Merge**: Desde feature branches
- **URLs**: (Si configuras staging)
  - Frontend: `https://dev.murosnegocios.com` o similar
  - Backend: `https://api-dev.murosnegocios.com` o similar

## 🔄 Flujo de Trabajo

### Desarrollo Normal
```bash
# 1. Crear rama desde develop
git checkout develop
git pull origin develop
git checkout -b feature/nueva-funcionalidad

# 2. Trabajar y hacer commits
git add .
git commit -m "Agregar nueva funcionalidad"

# 3. Push y crear Pull Request
git push origin feature/nueva-funcionalidad
# Crear PR en GitHub: feature/nueva-funcionalidad → develop
```

### Deploy a Producción
```bash
# 1. Cuando develop esté estable, crear PR a main
# En GitHub: develop → main

# 2. Después del merge, main se despliega automáticamente
# Railway y Vercel detectan cambios en main
```

## 📋 Comandos Útiles

### ⚠️ IMPORTANTE: Dónde ejecutar los comandos

**Todos los comandos Git se ejecutan desde la RAIZ del proyecto:**
```
SOFTWARE_BACKEND_M/          ← AQUÍ ejecutas los comandos Git
├── backend/
├── frontend/
└── .git/                    ← El repositorio Git está aquí
```

**NO ejecutes los comandos dentro de `backend/` o `frontend/`**

### Inicializar ramas (solo primera vez)

**Paso 1: Abrir terminal en la raíz del proyecto**
```bash
# Asegúrate de estar aquí:
cd C:\Users\muros\OneDrive\Escritorio\SOFTWARE_BACKEND_M
```

**Paso 2: Crear rama develop**
```bash
# Verificar que estás en main
git branch

# Crear rama develop desde main
git checkout -b develop

# Subirla a GitHub
git push origin develop
```

### Cambiar entre ramas
```bash
# Desde la raíz del proyecto
git checkout develop  # Ir a desarrollo
git checkout main     # Ir a producción
```

### Ver diferencias entre ramas
```bash
git diff develop..main
```

### Trabajar en desarrollo
```bash
# 1. Cambiar a develop
git checkout develop

# 2. Actualizar desde GitHub
git pull origin develop

# 3. Crear rama de feature
git checkout -b feature/nueva-funcionalidad

# 4. Trabajar, hacer cambios...

# 5. Commit (desde la raíz)
git add .
git commit -m "Descripción de cambios"

# 6. Push
git push origin feature/nueva-funcionalidad
```

## ⚙️ Configuración en Railway/Vercel

### Railway (Backend)
- **Branch**: `main`
- **Auto-deploy**: Solo cuando hay cambios en `main`

### Vercel (Frontend)
- **Production Branch**: `main`
- **Preview Branches**: `develop` (opcional, para testing)

## ⚠️ Reglas Importantes

1. **NUNCA** hacer commit directo a `main`
2. **SIEMPRE** trabajar en `develop` o feature branches
3. **SIEMPRE** hacer PR para merge a `main`
4. **NUNCA** hacer commit de `.env` (ya está en `.gitignore`)

## 🔒 Seguridad

- Repositorio privado (ya configurado)
- Variables de entorno solo en Railway/Vercel (no en código)
- Credenciales nunca en commits

