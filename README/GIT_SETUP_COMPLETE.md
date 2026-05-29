# ✅ Git Configurado Correctamente

## 🌿 Ramas Creadas

- ✅ `main` - Rama de producción
- ✅ `develop` - Rama de desarrollo

## 📍 Estado Actual

Estás en la rama: **`develop`**

## 🔄 Comandos para Trabajar

### Ver en qué rama estás
```bash
git branch
```

### Cambiar a producción
```bash
git checkout main
```

### Cambiar a desarrollo
```bash
git checkout develop
```

### Trabajar en desarrollo (recomendado)
```bash
# Ya estás en develop, puedes trabajar normalmente
git add .
git commit -m "Descripción de cambios"
git push origin develop
```

### Deploy a producción
```bash
# 1. Cambiar a main
git checkout main

# 2. Traer cambios de develop
git merge develop

# 3. Push a GitHub
git push origin main

# Railway y Vercel detectarán cambios y desplegarán automáticamente
```

## ⚠️ Importante

- **NO** hacer commit directo a `main`
- **SIEMPRE** trabajar en `develop`
- Para producción: hacer merge de `develop` → `main`

## 📝 Próximo Paso

Conectar el repositorio a GitHub:
1. Crear repositorio en GitHub (privado)
2. Agregar remote:
   ```bash
   git remote add origin https://github.com/tu-usuario/tu-repo.git
   git push -u origin main
   git push -u origin develop
   ```

