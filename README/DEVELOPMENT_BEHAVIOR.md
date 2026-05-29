# Comportamiento en Desarrollo vs Producción

## 🔍 Sobre el Registro en Desarrollo

### Comportamiento Actual

**En Desarrollo (NODE_ENV !== 'production'):**
- Si **NO** hay `REGISTRATION_CODE` configurado → Registro LIBRE (cualquiera puede registrarse)
- Si **SÍ** hay `REGISTRATION_CODE` configurado → Registro PROTEGIDO (requiere código)

**En Producción (NODE_ENV === 'production'):**
- Si **NO** hay `REGISTRATION_CODE` → Registro BLOQUEADO completamente
- Si **SÍ** hay `REGISTRATION_CODE` → Registro PROTEGIDO (requiere código)

### Por qué funciona así

En desarrollo, es útil poder crear usuarios sin código para testing rápido. Pero si configuras el código, se activa la protección.

### Para Probar la Protección en Desarrollo

1. Agregar en `backend/.env`:
   ```env
   REGISTRATION_CODE=test123
   ```

2. Reiniciar el servidor backend

3. Intentar registrarse:
   - Sin código → Error "Código de invitación requerido"
   - Con código incorrecto → Error "Código de invitación inválido" (contador 1/2)
   - Segundo intento incorrecto → Redirección a `murosnegocios.com`

### En Producción

**SIEMPRE** configurar `REGISTRATION_CODE` en Railway, de lo contrario el registro estará completamente bloqueado.

