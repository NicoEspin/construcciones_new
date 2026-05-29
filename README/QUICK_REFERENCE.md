# Referencia Rápida - MUROS

## 🌿 Estado Actual

**Rama actual:** `develop` ✅

**Repositorio:** https://github.com/rikiippp/sistema_gestion.git

## ⚡ Comandos Rápidos

### Ver en qué rama estás
```bash
git branch
```

### Trabajar (estás en develop)
```bash
# Hacer cambios...
git add .
git commit -m "Descripción"
git push
```

### Deploy a producción
```bash
git checkout main
git merge develop
git push
git checkout develop  # Volver a desarrollo
```

## 🔒 Seguridad - Configuración Mínima

### En Desarrollo (backend/.env)
```env
REGISTRATION_CODE=TEST123  # Para probar protección
```

### En Producción (Railway)
```env
REGISTRATION_CODE=CODIGO_FUERTE_AQUI  # OBLIGATORIO
```

## 🧪 Testing Rápido de Seguridad

1. **Registro sin código** → Debe fallar
2. **Registro código incorrecto (2 veces)** → Debe redirigir a murosnegocios.com
3. **Acceso a /dashboard sin login** → Debe redirigir a /login
4. **Login con credenciales incorrectas** → Mensajes específicos

## 📝 Archivos Importantes

- `TESTING_GUIDE.md` - Guía completa de testing
- `CURRENT_BRANCH_STATUS.md` - Estado de ramas
- `SECURITY_SETUP.md` - Configuración de seguridad
- `DEPLOYMENT_STEPS.md` - Pasos para deploy

