# Estado Actual del Repositorio

## 🌿 Rama Actual

**Estás en:** `develop` ✅

Esta es la rama de **desarrollo**. Aquí puedes trabajar sin afectar producción.

## 📍 Cómo Verificar tu Rama

```bash
# Desde la raíz del proyecto
git branch
```

La rama con `*` es la actual.

## 🔄 Comandos Esenciales

### Ver en qué rama estás
```bash
git branch
```

### Cambiar a producción
```bash
git checkout main
```

### Cambiar a desarrollo (recomendado para trabajar)
```bash
git checkout develop
```

### Trabajar normalmente (estás en develop)
```bash
# Hacer cambios...
git add .
git commit -m "Descripción de cambios"
git push origin develop
```

## ⚠️ IMPORTANTE - Reglas de Ramas

1. **SIEMPRE trabajar en `develop`**
   - Hacer commits aquí
   - Probar cambios aquí
   - No afecta producción

2. **NUNCA hacer commit directo a `main`**
   - `main` es solo para producción
   - Solo se actualiza con merge desde `develop`

3. **Para deploy a producción:**
   ```bash
   git checkout main
   git merge develop
   git push origin main
   # Railway y Vercel despliegan automáticamente
   ```

## 🔗 Repositorio GitHub

**Conectado a:** https://github.com/rikiippp/sistema_gestion.git

**Ramas en GitHub:**
- `main` - Producción
- `develop` - Desarrollo

## ✅ Estado Actual

- ✅ Repositorio inicializado
- ✅ Ramas creadas (main, develop)
- ✅ Conectado a GitHub
- ✅ Estás en `develop` (seguro para trabajar)

