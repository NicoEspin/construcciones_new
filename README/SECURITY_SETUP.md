# Configuración de Seguridad - MUROS

## 🔒 Protección del Registro

El sistema ahora requiere un **código de invitación** para registrarse.

### Cómo Funciona

1. **En Producción**: Código OBLIGATORIO
   - Sin código → Registro bloqueado
   - Código incorrecto → Registro rechazado

2. **En Desarrollo**: Código opcional
   - Si está configurado → Se requiere
   - Si NO está configurado → Registro libre (solo para desarrollo)

### Configuración

**Backend (Railway):**
```env
REGISTRATION_CODE=tu_codigo_secreto_aqui
```

**Ejemplo de código seguro:**
- `MUROS2024-SEGURO`
- `muros-admin-2024`
- `MUROS-ADMIN-ABC123`

### Uso

1. Configura el código en Railway (variables de entorno)
2. Comparte el código SOLO con usuarios autorizados
3. Los usuarios deben ingresar el código al registrarse
4. Sin código correcto → No pueden registrarse

### Cambiar el Código

1. Cambiar `REGISTRATION_CODE` en Railway
2. Redeploy automático
3. Nuevo código activo inmediatamente

## 🛡️ Seguridad Adicional

- ✅ Rutas protegidas por autenticación JWT
- ✅ Registro protegido por código de invitación
- ✅ **Protección de intentos fallidos**: 2 intentos incorrectos → redirección al dominio principal
- ✅ Contraseñas hasheadas (bcrypt)
- ✅ Tokens de recuperación con expiración (1 hora)
- ✅ Validación de email y contraseña

### Protección de Intentos Fallidos

Si alguien intenta registrarse con código incorrecto:
1. **Primer intento fallido**: Muestra error con contador (1/2)
2. **Segundo intento fallido**: Muestra error con contador (2/2)
3. **Después del segundo**: Redirige automáticamente a `https://murosnegocios.com` (fuera del sistema)

El contador se guarda en `localStorage` y se limpia solo si el registro es exitoso.

## ⚠️ Recomendaciones

1. **Código fuerte**: Usa combinación de letras, números y guiones
2. **No compartir públicamente**: Solo a usuarios autorizados
3. **Cambiar periódicamente**: Cada cierto tiempo, cambia el código
4. **Mantener secreto**: No incluir en código fuente ni commits

