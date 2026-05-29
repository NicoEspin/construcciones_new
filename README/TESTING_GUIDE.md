# Guía Completa de Testing - MUROS

## 🎯 Estado Actual

**Rama actual:** `develop` ✅ (rama de desarrollo)

**Repositorio GitHub:** https://github.com/rikiippp/sistema_gestion.git

## ⚠️ ANTES DE EMPEZAR

1. **Verificar rama actual:**
   ```bash
   git branch
   ```
   Debe mostrar `* develop`

2. **Si estás en `main`, cambiar a `develop`:**
   ```bash
   git checkout develop
   ```

3. **Configurar código de registro en desarrollo:**
   - Editar `backend/.env`
   - Agregar: `REGISTRATION_CODE=TEST123`
   - Reiniciar servidor backend

## 📋 Checklist de Testing

### 1. 🔒 Testing de Seguridad (PRIORITARIO)

#### 1.1 Registro con Código de Invitación

**Configuración previa:**
1. Agregar en `backend/.env`:
   ```env
   REGISTRATION_CODE=TEST123
   ```
2. Reiniciar servidor backend

**Tests a realizar:**

✅ **Test 1: Registro sin código**
- Ir a `/register`
- Intentar registrarse sin código
- **Esperado:** Error "Código de invitación requerido"

✅ **Test 2: Registro con código incorrecto (1er intento)**
- Ingresar código incorrecto (ej: `WRONG`)
- **Esperado:** Error "Código de invitación inválido (Intento 1/2)"

✅ **Test 3: Registro con código incorrecto (2do intento)**
- Ingresar código incorrecto nuevamente
- **Esperado:** 
  - Error "Código de invitación inválido (Intento 2/2)"
  - Después de 2 segundos → Redirección automática a `https://murosnegocios.com`

✅ **Test 4: Limpiar intentos y probar con código correcto**
- Abrir DevTools → Application → Local Storage
- Eliminar `register_failed_attempts`
- Recargar página
- Ingresar código correcto: `TEST123`
- **Esperado:** Registro exitoso

✅ **Test 5: Verificar que intentos se limpian al registrar exitosamente**
- Después de registro exitoso
- Verificar en Local Storage que `register_failed_attempts` no existe

#### 1.2 Protección de Rutas

✅ **Test 6: Acceso sin autenticación**
- Cerrar sesión (o usar navegador privado)
- Intentar acceder directamente a:
  - `/dashboard`
  - `/projects`
  - `/expenses`
  - `/reports`
- **Esperado:** Redirección automática a `/login`

✅ **Test 7: Acceso con token inválido**
- En DevTools → Application → Local Storage
- Modificar `muros_token` a un valor inválido
- Intentar acceder a `/dashboard`
- **Esperado:** Redirección a `/login`

✅ **Test 8: Token expirado**
- (Requiere modificar token manualmente o esperar 7 días)
- **Esperado:** Redirección a `/login`

#### 1.3 Login y Autenticación

✅ **Test 9: Login con email incorrecto**
- Intentar login con email que no existe
- **Esperado:** Error específico "Email no registrado. Verifica tu correo electrónico."

✅ **Test 10: Login con contraseña incorrecta**
- Intentar login con email válido pero contraseña incorrecta
- **Esperado:** Error específico "Contraseña incorrecta. Verifica tu contraseña."

✅ **Test 11: Login exitoso**
- Login con credenciales válidas
- **Esperado:** 
  - Token guardado en Local Storage
  - Redirección a `/dashboard`
  - Sesión persistente al recargar página

### 2. 📧 Testing de Recuperación de Contraseña

#### 2.1 En Desarrollo (Consola)

✅ **Test 12: Solicitar recuperación**
- Ir a `/forgot-password`
- Ingresar email válido
- **Esperado:** 
  - Mensaje de éxito
  - Link de recuperación en consola del backend
  - Token visible en respuesta (solo desarrollo)

✅ **Test 13: Reset con token válido**
- Copiar token de consola
- Ir a `/reset-password?token=TOKEN_AQUI`
- Ingresar nueva contraseña
- **Esperado:** Contraseña actualizada, redirección a login

✅ **Test 14: Reset con token inválido**
- Intentar reset con token falso
- **Esperado:** Error "Token inválido o expirado"

✅ **Test 15: Reset con token expirado**
- (Requiere modificar fecha de expiración en BD o esperar 1 hora)
- **Esperado:** Error "Token inválido o expirado"

#### 2.2 En Producción (Email Real)

✅ **Test 16: Email de recuperación**
- Solicitar recuperación en producción
- **Esperado:** 
  - Email recibido en bandeja de entrada
  - Link funcional en el email
  - NO aparece token en respuesta (por seguridad)

### 3. 🏗️ Testing de Funcionalidades Core

#### 3.1 Obras (Projects)

✅ **Test 17: Crear obra**
- Ir a `/projects`
- Crear nueva obra
- **Esperado:** Obra creada y visible en lista

✅ **Test 18: Ver detalles de obra**
- Click en card de obra
- **Esperado:** Muestra detalles y gastos asociados

✅ **Test 19: Editar obra**
- Editar nombre, estado, etc.
- **Esperado:** Cambios guardados

✅ **Test 20: Filtrar obras**
- Filtrar por estado (activa/finalizada)
- **Esperado:** Lista filtrada correctamente

#### 3.2 Gastos (Expenses)

✅ **Test 21: Crear gasto general**
- Ir a `/expenses`
- Crear gasto sin asociar obra
- **Esperado:** Gasto creado como "General"

✅ **Test 22: Crear gasto con obra**
- Crear gasto asociado a una obra
- **Esperado:** Gasto vinculado a la obra

✅ **Test 23: Subir comprobante (imagen)**
- Crear gasto con imagen de comprobante
- **Esperado:** 
  - Imagen subida
  - Link "Ver PDF (Comprobante)" funcional
  - Imagen visible al hacer click

✅ **Test 24: Subir comprobante (PDF)**
- Crear gasto con PDF
- **Esperado:** 
  - PDF subido
  - Link "Ver PDF (Comprobante)" abre el PDF

✅ **Test 25: Editar gasto**
- Editar todos los campos de un gasto
- **Esperado:** Cambios guardados correctamente

✅ **Test 26: Eliminar gasto**
- Eliminar un gasto
- **Esperado:** Gasto eliminado, no aparece en lista

✅ **Test 27: Filtrar gastos**
- Filtrar por fecha, obra, tipo
- **Esperado:** Filtros funcionan correctamente

#### 3.3 Dashboard

✅ **Test 28: Ver estadísticas generales**
- Ir a `/dashboard`
- **Esperado:** 
  - Total general correcto
  - Total por obra correcto
  - Gráfico circular muestra tipos de gasto

✅ **Test 29: Cambiar vista (General/Por Obra)**
- Toggle entre "General" y "Por Obra"
- **Esperado:** Gráfico y datos cambian correctamente

✅ **Test 30: Ver últimos gastos**
- Expandir sección "Últimos gastos"
- **Esperado:** Lista de gastos recientes

#### 3.4 Reportes

✅ **Test 31: Exportar reporte general (PDF)**
- Ir a `/reports`
- Seleccionar "Gastos Generales" → PDF
- **Esperado:** 
  - PDF descargado
  - Nombre: `MUROS-Reporte-Gastos-Generales-FECHA.pdf`
  - Contiene logo, resumen, tabla de gastos

✅ **Test 32: Exportar reporte por obra (PDF)**
- Seleccionar obra → PDF
- **Esperado:** 
  - PDF descargado
  - Nombre incluye nombre de obra y cliente
  - Contiene información de la obra

✅ **Test 33: Exportar reporte (CSV)**
- Exportar en formato CSV
- **Esperado:** 
  - Archivo CSV descargado
  - Datos correctos en formato tabla

### 4. 🔐 Testing de Seguridad Adicional

#### 4.1 Validación de Datos

✅ **Test 34: Email inválido en registro**
- Intentar registrar con email sin formato válido
- **Esperado:** Error de validación

✅ **Test 35: Contraseña muy corta**
- Intentar registrar con contraseña < 6 caracteres
- **Esperado:** Error de validación

✅ **Test 36: Monto negativo en gasto**
- Intentar crear gasto con monto negativo
- **Esperado:** Error de validación

#### 4.2 Protección de API

✅ **Test 37: Acceso a API sin token**
- En Postman/Thunder Client:
  - GET `/api/expenses` sin header Authorization
- **Esperado:** Error 401 "No se proporcionó token"

✅ **Test 38: Acceso a API con token inválido**
- GET `/api/expenses` con token falso
- **Esperado:** Error 401 "Token inválido"

#### 4.3 Subruta `/sistema`

✅ **Test 39: Acceso directo a `/sistema`**
- Ir a `https://murosnegocios.com/sistema`
- **Esperado:** Redirección a `/sistema/login`

✅ **Test 40: Acceso a `/sistema/dashboard` sin login**
- Ir directamente a `/sistema/dashboard`
- **Esperado:** Redirección a `/sistema/login`

## 🧪 Cómo Ejecutar los Tests

### Setup Inicial

1. **Backend:**
   ```bash
   cd backend
   npm install
   # Configurar .env con REGISTRATION_CODE=TEST123
   npm run dev
   ```

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Abrir navegador:**
   - Frontend: `http://localhost:3000`
   - Backend: `http://localhost:3001`

### Orden Recomendado de Testing

1. **Primero:** Tests de seguridad (1-15)
2. **Segundo:** Tests de autenticación (9-11)
3. **Tercero:** Tests de funcionalidades (17-33)
4. **Cuarto:** Tests de validación (34-40)

## ⚠️ Puntos Críticos de Seguridad

### 🔴 CRÍTICO - Verificar en Producción

1. **REGISTRATION_CODE configurado** en Railway
2. **JWT_SECRET fuerte** (no el de ejemplo)
3. **MONGODB_URI correcto** (con password real)
4. **FRONTEND_URL** apunta a `/sistema`
5. **Email service funcionando** (Resend configurado)

### 🟡 IMPORTANTE - Verificar

1. **Intentos fallidos** redirigen correctamente
2. **Rutas protegidas** no accesibles sin token
3. **Tokens expiran** correctamente
4. **Comprobantes** solo accesibles con autenticación

## 📝 Notas de Testing

- **Desarrollo:** Algunos tests requieren código configurado
- **Producción:** Todos los tests de seguridad deben pasar
- **Local Storage:** Limpiar si necesitas resetear estado
- **Tokens:** Puedes ver/modificar en DevTools → Application → Local Storage

## 🐛 Si Algo Falla

1. **Verificar consola del navegador (F12)**
   - Errores en rojo
   - Network tab para ver requests

2. **Verificar consola del backend**
   - Errores de conexión
   - Errores de validación

3. **Verificar Local Storage**
   - DevTools → Application → Local Storage
   - Limpiar `register_failed_attempts` si necesitas resetear intentos
   - Verificar `muros_token` existe si estás logueado

4. **Verificar variables de entorno**
   - `backend/.env` existe y tiene valores correctos
   - `REGISTRATION_CODE` configurado para testing

5. **Reiniciar servidores**
   ```bash
   # Backend
   Ctrl+C y luego npm run dev
   
   # Frontend
   Ctrl+C y luego npm run dev
   ```

## 🔐 Seguridad - Resumen Ejecutivo

### Lo que Protege el Sistema

1. **Registro:**
   - Código de invitación obligatorio (producción)
   - 2 intentos fallidos → Expulsión del sistema
   - Sin código → No puede registrarse

2. **Acceso:**
   - Todas las rutas protegidas por JWT
   - Sin token válido → Redirección a login
   - Token expira en 7 días

3. **Datos:**
   - Contraseñas hasheadas (nunca en texto plano)
   - Validación en frontend y backend
   - Comprobantes solo accesibles con autenticación

4. **Dominio:**
   - Sistema en subruta `/sistema`
   - No accesible desde dominio principal sin autenticación

### Quién Puede Acceder

- ✅ Usuarios con código de invitación válido
- ✅ Usuarios ya registrados (con login)
- ❌ Cualquiera sin código (registro bloqueado)
- ❌ Cualquiera sin login (rutas protegidas)
- ❌ Intentos fallidos (expulsados después de 2)

