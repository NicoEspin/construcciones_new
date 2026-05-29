# Análisis: Configuraciones del Sistema MUROS

Estado real de cada opción modificable: qué se guarda, dónde se usa y si se aplica.

---

## Preferencias de usuario (UserSettings)

| Opción | Dónde se guarda | Dónde se usa | ¿Se aplica? |
|--------|-----------------|--------------|-------------|
| **Formato de fecha/hora (24hs / 12hs)** | Backend: `UserSettings.dateFormat` | Header (hora actual) en `PrivateShell` → `formatTime(now, dateFormat)` desde `useUserSettings()` | ✅ Sí. 24hs → "18:06 hs"; 12hs → "12:40 p. m." (español). Al guardar en Configuración se dispara evento y el header actualiza al instante. |
| **Notificaciones por email** | Backend: `UserSettings.emailNotifications` | No hay código que envíe emails según esta preferencia | ⚠️ Guardado; no aplicado (no hay flujo de envío de emails condicionado a esta opción). |
| **Notificaciones push** | Backend: `UserSettings.pushNotifications` | No hay implementación de push | ⚠️ Guardado; no aplicado (funcionalidad “próximamente”). |

---

## Configuraciones del sistema (SystemSettings) – solo admin

| Opción | Dónde se guarda | Dónde se usa | ¿Se aplica? |
|--------|-----------------|--------------|-------------|
| **Moneda por defecto** | Backend: `SystemSettings.defaultCurrency` | Gastos: estado inicial del formulario (`expenses/page.tsx`). Detalle de obra: modal financiero (`projects/[id]/page.tsx`) cuando la obra no tiene moneda. | ✅ Sí. Solo admin tiene `useSystemSettings`; usuarios no admin mantienen ARS por defecto. |
| **Formato por defecto de reportes (PDF/CSV)** | Backend: `SystemSettings.defaultReportFormat` | Página Reportes: estado inicial del selector de formato (`reports/page.tsx`). | ✅ Sí. Se aplica al cargar la página (solo admin recibe systemSettings). |
| **Incluir logo en reportes** | Backend: `SystemSettings.includeLogoInReports` | Backend: `reportController.js` → `generatePDFReport(..., includeLogo)`. Reportes general y por obra leen `SystemSettings` y pasan `includeLogo`. | ✅ Sí. Si está en `false`, el PDF no dibuja logo ni texto "MUROS" en el encabezado. |
| **Requerir código de invitación** | Backend: `SystemSettings.requireInvitationCode` | Backend: `authController.js` → `register()`: si `requireInvitationCode !== false` y no es el primer usuario, exige `invitationToken`. Frontend: `checkUsersApi()` devuelve `requireInvitationCode`; página Registro redirige a login solo cuando hay usuarios **y** `requireInvitationCode` **y** no hay token. | ✅ Sí. Con la opción desactivada, cualquier usuario puede registrarse sin invitación (si ya hay usuarios). |
| **Umbral de stock bajo** | Backend: `SystemSettings.inventoryLowStockThreshold` | Backend: `inventoryController.js` → `getLowStockItems()` y `getInventoryStats()`. Items con `stockActual < threshold` (por defecto 10). | ✅ Sí. Lista "stock bajo" y estadísticas usan el umbral configurado. |
| **Alertas automáticas de inventario** | Backend: `SystemSettings.inventoryAlertsEnabled` | No hay job/cron que cree notificaciones por stock bajo | ⚠️ Guardado; no aplicado (no hay proceso que revise stock y cree alertas). |

---

## Resumen

- **Aplicadas en frontend y/o backend:** formato de hora, moneda por defecto, formato por defecto de reportes, incluir logo en reportes, requerir código de invitación, umbral de stock bajo.
- **Solo guardadas (no aplicadas aún):** notificaciones por email, notificaciones push, alertas automáticas de inventario.

---

## Formato de hora (detalle)

- **24hs:** `es-AR`, `hour12: false` → ej. `"18:06 hs"`.
- **12hs:** `es-AR`, `hour12: true` → ej. `"12:40 p. m."` (español, coherente con el resto del sistema).
- La hora del header se actualiza cada minuto y al guardar preferencias (evento `user-settings-updated` con `detail` para aplicar al instante).

---

## Archivos tocados en este análisis/implementación

- **Frontend:** `utils/dateFormat.ts`, `hooks/useUserSettings.ts`, `components/layout/PrivateShell.tsx`, `app/settings/page.tsx`, `app/register/page.tsx`, gastos, reportes, detalle de obra (moneda/formato).
- **Backend:** `controllers/authController.js` (register + checkUsers), `controllers/settingsController.js`, `controllers/reportController.js`, `controllers/inventoryController.js`, `models/Settings.js`.
