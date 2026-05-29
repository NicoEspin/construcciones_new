# Plan de Implementación: Configuraciones del Sistema

## Objetivo
Implementar todas las funcionalidades configuradas en la página de Configuración, desde las más simples hasta las más complejas.

---

## Clasificación por Complejidad

### 🟢 FÁCIL (1-2 horas cada una)

#### 1. Moneda por Defecto
**Estado actual:** Configuración guardada en backend, no aplicada en frontend.

**Implementación:**
- Crear hook `useSystemSettings()` que cargue las configuraciones del sistema
- Aplicar `defaultCurrency` en formularios de creación de gastos/proyectos
- Archivos a modificar:
  - `frontend/src/app/expenses/page.tsx` - Usar defaultCurrency en estado inicial del formulario
  - `frontend/src/app/projects/page.tsx` - Usar defaultCurrency en estado inicial del formulario
  - Crear hook `frontend/src/hooks/useSystemSettings.ts`

**Complejidad:** ⭐ (Muy fácil)
**Tiempo estimado:** 1 hora

---

#### 2. Formato por Defecto de Reportes
**Estado actual:** El usuario selecciona formato manualmente cada vez.

**Implementación:**
- Cargar `defaultReportFormat` desde systemSettings
- Usar como valor inicial del estado `format` en `reports/page.tsx`
- Archivos a modificar:
  - `frontend/src/app/reports/page.tsx` - Inicializar `format` con `defaultReportFormat`

**Complejidad:** ⭐ (Muy fácil)
**Tiempo estimado:** 30 minutos

---

#### 3. Incluir Logo en Reportes
**Estado actual:** El código PDF ya tiene lógica para incluir logo, pero está hardcodeado.

**Implementación:**
- Modificar `generatePDFReport()` en `backend/src/controllers/reportController.js`
- Leer `includeLogoInReports` desde SystemSettings
- Condicionar la inclusión del logo según esta configuración
- Archivos a modificar:
  - `backend/src/controllers/reportController.js` - Agregar parámetro `includeLogo` a `generatePDFReport()`
  - Obtener SystemSettings antes de generar PDF

**Complejidad:** ⭐ (Muy fácil)
**Tiempo estimado:** 1 hora

---

#### 4. Requerir Código de Invitación
**Estado actual:** Backend tiene validación, pero no lee desde SystemSettings.

**Implementación:**
- Modificar `register` en `backend/src/controllers/authController.js`
- Leer `requireInvitationCode` desde SystemSettings
- Si está activado y no se proporciona código, rechazar registro
- Archivos a modificar:
  - `backend/src/controllers/authController.js` - Validar código según SystemSettings
  - `frontend/src/app/register/page.tsx` - Mostrar/ocultar campo de código según configuración

**Complejidad:** ⭐⭐ (Fácil)
**Tiempo estimado:** 1.5 horas

---

### 🟡 MEDIO (3-6 horas cada una)

#### 5. Formato de Fecha/Hora (24hs vs 12hs)
**Estado actual:** Todo el sistema usa formato 24hs hardcodeado.

**Implementación:**
- Crear utilidad centralizada `frontend/src/utils/dateFormat.ts`
- Crear hook `useUserSettings()` para acceder a configuraciones del usuario
- Función `formatDateTime(date, format)` que respete la preferencia del usuario
- Reemplazar todos los `toLocaleString` y `toLocaleTimeString` por la nueva utilidad
- Archivos a modificar:
  - Crear `frontend/src/utils/dateFormat.ts` con funciones:
    - `formatDate(date, format?)` - Formatea fecha
    - `formatTime(date, format?)` - Formatea hora (24hs/12hs)
    - `formatDateTime(date, format?)` - Formatea fecha y hora
  - Crear hook `frontend/src/hooks/useUserSettings.ts`
  - Actualizar en ~14 archivos que usan formateo de fechas:
    - `frontend/src/utils/greeting.ts` - `getCurrentTime()`
    - `frontend/src/app/users/page.tsx` - `formatLastLogin()`
    - `frontend/src/app/settings/page.tsx` - `formatLastLogin()`
    - `frontend/src/components/dashboard/ExpenseTrendChart.tsx` - Labels de fechas
    - `frontend/src/app/expenses/page.tsx` - Fechas de gastos
    - `frontend/src/app/projects/[id]/page.tsx` - Fechas en detalle de obra
    - `frontend/src/components/dashboard/RecentExpenses.tsx` - Fechas de gastos recientes
    - Y otros...

**Complejidad:** ⭐⭐⭐ (Medio)
**Tiempo estimado:** 4-5 horas

**Consideraciones:**
- Usar Context API o Zustand para compartir configuración globalmente
- Cachear configuración del usuario para evitar requests repetidos
- Fallback a formato 24hs si no hay configuración

---

#### 6. Umbral de Stock Bajo
**Estado actual:** Backend tiene endpoint `/inventory/low-stock`, pero usa valor hardcodeado.

**Implementación:**
- Modificar `getLowStockItems()` en `backend/src/controllers/inventoryController.js`
- Leer `inventoryLowStockThreshold` desde SystemSettings
- Filtrar items con `stockActual < threshold`
- Archivos a modificar:
  - `backend/src/controllers/inventoryController.js` - Usar threshold desde SystemSettings
  - `frontend/src/components/dashboard/InventoryWidget.tsx` - Ya usa el endpoint, debería funcionar automáticamente

**Complejidad:** ⭐⭐ (Fácil-Medio)
**Tiempo estimado:** 1 hora

---

#### 7. Alertas Automáticas de Inventario
**Estado actual:** Sistema de notificaciones existe, pero no hay verificación automática de stock bajo.

**Implementación:**
- Crear job/cron que verifique stock bajo periódicamente
- Opciones:
  - **Opción A (Simple):** Verificar al acceder al dashboard (frontend)
  - **Opción B (Recomendada):** Job backend que corre cada X horas
- Si stock < threshold y `inventoryAlertsEnabled === true`, crear notificación
- Archivos a crear/modificar:
  - `backend/src/jobs/inventoryCheck.js` - Job para verificar stock
  - `backend/src/utils/cron.js` - Sistema de cron jobs (usar `node-cron`)
  - Integrar en `backend/src/server.js` o `backend/src/app.js`
  - Modificar `backend/src/utils/notifications.js` - Agregar función `notifyLowStock()`

**Complejidad:** ⭐⭐⭐ (Medio)
**Tiempo estimado:** 3-4 horas

**Librería recomendada:** `node-cron` (npm install node-cron)

---

### 🔴 COMPLEJO (1-2 semanas cada una)

#### 8. Notificaciones Push Mobile
**Estado actual:** Sistema de notificaciones existe solo en backend (notificaciones in-app).

**Implementación:**

**Opción A: PWA con Service Workers (Recomendada para MVP)**
- **Librería:** `workbox` o Service Worker nativo
- **Ventajas:** Funciona en mobile sin app nativa, fácil de implementar
- **Desventajas:** Requiere HTTPS, limitaciones en iOS

**Opción B: Capacitor con Push Notifications**
- **Librería:** `@capacitor/push-notifications`
- **Ventajas:** Funciona como app nativa, mejor experiencia
- **Desventajas:** Requiere build de app nativa (APK/IPA)

**Opción C: Firebase Cloud Messaging (FCM)**
- **Librería:** `firebase/messaging`
- **Ventajas:** Muy confiable, funciona en web y mobile
- **Desventajas:** Requiere cuenta Firebase, más complejo

**Recomendación:** **Opción A (PWA)** para empezar, luego migrar a **Opción B (Capacitor)** si se necesita app nativa.

**Pasos para PWA:**

1. **Service Worker:**
   - Crear `frontend/public/sw.js` para manejar notificaciones
   - Registrar Service Worker en `frontend/src/app/layout.tsx`
   - Solicitar permisos de notificación al usuario

2. **Backend:**
   - Endpoint para enviar notificaciones push: `POST /api/notifications/push`
   - Guardar tokens de dispositivos en modelo `DeviceToken`
   - Integrar con sistema de notificaciones existente

3. **Frontend:**
   - Hook `usePushNotifications()` para solicitar permisos y manejar tokens
   - Integrar con `useUserSettings()` para respetar `pushNotifications: false`
   - Mostrar notificaciones cuando lleguen

**Complejidad:** ⭐⭐⭐⭐ (Complejo)
**Tiempo estimado:** 1 semana

**Archivos a crear/modificar:**
- `frontend/public/sw.js` - Service Worker
- `frontend/src/hooks/usePushNotifications.ts` - Hook para push
- `backend/src/models/DeviceToken.js` - Modelo para tokens
- `backend/src/controllers/pushController.js` - Endpoint para enviar push
- `backend/src/utils/pushNotifications.js` - Utilidad para enviar notificaciones

**Consideraciones:**
- Solo activar en mobile (detectar con `navigator.userAgent` o `window.innerWidth`)
- Respetar preferencia `pushNotifications: false` del usuario
- Manejar permisos denegados gracefully

---

## Plan de Ejecución Recomendado

### Fase 1: Configuraciones Simples (1 semana)
1. ✅ Moneda por defecto
2. ✅ Formato por defecto de reportes
3. ✅ Incluir logo en reportes
4. ✅ Requerir código de invitación

### Fase 2: Configuraciones Medias (1 semana)
5. ✅ Formato de fecha/hora
6. ✅ Umbral de stock bajo
7. ✅ Alertas automáticas de inventario

### Fase 3: Configuraciones Complejas (2-3 semanas)
8. ✅ Notificaciones push mobile

---

## Dependencias a Instalar

```bash
# Para cron jobs (alertas de inventario)
npm install node-cron --save

# Para notificaciones push (PWA)
# No requiere instalación adicional, usa Service Workers nativos

# Para notificaciones push (Capacitor - futuro)
npm install @capacitor/push-notifications --save
```

---

## Archivos Nuevos a Crear

### Hooks
- `frontend/src/hooks/useUserSettings.ts` - Hook para configuraciones de usuario
- `frontend/src/hooks/useSystemSettings.ts` - Hook para configuraciones del sistema
- `frontend/src/hooks/usePushNotifications.ts` - Hook para push notifications (Fase 3)

### Utilidades
- `frontend/src/utils/dateFormat.ts` - Utilidades de formateo de fecha/hora

### Backend
- `backend/src/jobs/inventoryCheck.js` - Job para verificar stock bajo
- `backend/src/utils/cron.js` - Sistema de cron jobs
- `backend/src/models/DeviceToken.js` - Modelo para tokens de push (Fase 3)
- `backend/src/controllers/pushController.js` - Controlador de push (Fase 3)
- `backend/src/utils/pushNotifications.js` - Utilidad para enviar push (Fase 3)

### Service Worker
- `frontend/public/sw.js` - Service Worker para push notifications (Fase 3)

---

## Notas Importantes

1. **Orden de implementación:** Seguir el orden propuesto (fácil → medio → complejo)
2. **Testing:** Probar cada funcionalidad antes de pasar a la siguiente
3. **Backward compatibility:** Mantener valores por defecto si no hay configuración guardada
4. **Performance:** Cachear configuraciones del usuario/sistema para evitar requests repetidos
5. **Mobile-first:** Las notificaciones push solo deben funcionar en mobile, no en desktop

---

## Preguntas para Decidir

1. **Push notifications:** ¿Empezamos con PWA o vamos directo a Capacitor?
2. **Cron jobs:** ¿Usamos `node-cron` o preferimos verificación en tiempo real (más complejo)?
