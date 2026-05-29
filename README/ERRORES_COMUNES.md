# Errores Comunes - Guía de Referencia

Este documento lista los errores más comunes que se han cometido durante el desarrollo del sistema. **Debe leerse antes de implementar nuevas funcionalidades** para evitar repetirlos.

## 📋 Índice
1. [Estructura y Layout](#estructura-y-layout)
2. [Componentes y Páginas](#componentes-y-páginas)
3. [Estilos y Diseño](#estilos-y-diseño)
4. [Validaciones y Lógica](#validaciones-y-lógica)
5. [API y Backend](#api-y-backend)
6. [UX/UI](#uxui)
7. [Autenticación y Sesión](#autenticación-y-sesión)
8. [TypeScript y React](#typescript-y-react)

---

## 🏗️ Estructura y Layout

### ❌ Error: Olvidar envolver páginas con `PrivateShell`
**Descripción**: Crear páginas sin el wrapper `PrivateShell` que proporciona el layout consistente y la autenticación.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO
export default function InvitationsPage() {
  return (
    <div>
      <h1>Invitaciones</h1>
      {/* contenido */}
    </div>
  );
}
```

**✅ Solución correcta**:
```tsx
// ✅ CORRECTO
import { PrivateShell } from "@components/layout/PrivateShell";

export default function InvitationsPage() {
  return (
    <PrivateShell>
      <div>
        <h1>Invitaciones</h1>
        {/* contenido */}
      </div>
    </PrivateShell>
  );
}
```

**Páginas afectadas**: Todas las páginas autenticadas deben usar `PrivateShell`.

---

## 🧩 Componentes y Páginas

### ❌ Error: Validaciones hardcodeadas en controladores
**Descripción**: Validar tipos/enums directamente en el controlador en lugar de confiar en el modelo de Mongoose.

**Ejemplo del error**:
```javascript
// ❌ INCORRECTO - backend/src/controllers/expenseController.js
if (!tipo || !['material', 'mano de obra', 'flete', 'comida', 'otros'].includes(tipo)) {
  return res.status(400).json({ message: 'Tipo de gasto inválido' });
}
```

**Problema**: Si se agregan nuevos tipos al modelo, hay que actualizar múltiples lugares.

**✅ Solución correcta**:
```javascript
// ✅ CORRECTO - Confiar en la validación del modelo
// El modelo Expense.js ya tiene el enum definido
// Si necesitas validación adicional, usa el schema del modelo:
const validTypes = Expense.schema.path('tipo').enumValues;
if (!tipo || !validTypes.includes(tipo)) {
  return res.status(400).json({ message: 'Tipo de gasto inválido' });
}
```

**Archivos afectados**: 
- `backend/src/controllers/expenseController.js` (createExpense, updateExpense)
- Cualquier controlador con validaciones de enum

---

### ❌ Error: No incluir campos nuevos en `populate`
**Descripción**: Agregar campos al modelo (ej: `apellido`) pero olvidar incluirlos en los `populate()`.

**Ejemplo del error**:
```javascript
// ❌ INCORRECTO
await expense.populate('creadoPor', 'email nombre');
// Falta 'apellido'
```

**✅ Solución correcta**:
```javascript
// ✅ CORRECTO
await expense.populate('creadoPor', 'email nombre apellido');
```

**Archivos afectados**: 
- `backend/src/controllers/expenseController.js`
- Cualquier controlador que use `populate()`

---

### ❌ Error: Hooks de Mongoose en el momento incorrecto
**Descripción**: Usar `pre('save')` cuando debería ser `pre('validate')` para campos requeridos.

**Ejemplo del error**:
```javascript
// ❌ INCORRECTO - backend/src/models/Invitation.js
invitationSchema.pre('save', async function(next) {
  if (!this.isNew || this.token) return next();
  this.token = generateToken(); // Se genera después de la validación
  next();
});
```

**Problema**: Mongoose valida los campos `required` antes de `save`, causando errores si el campo se genera en `save`.

**✅ Solución correcta**:
```javascript
// ✅ CORRECTO
invitationSchema.pre('validate', async function(next) {
  if (!this.isNew || this.token) return next();
  this.token = generateToken(); // Se genera antes de la validación
  next();
});
```

**Archivos afectados**: 
- `backend/src/models/Invitation.js`
- Cualquier modelo que genere campos requeridos automáticamente

---

## 🎨 Estilos y Diseño

### ❌ Error: Tamaños de fuente inconsistentes o muy pequeños
**Descripción**: Usar `text-xs` (10px) para información importante o `text-sm` cuando debería ser más grande.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO
<p className="text-xs text-slate-400">Fecha: 22/12/2025</p>
<p className="text-xs text-slate-500">Cargado por: Usuario</p>
<button className="text-xs">Ver más</button>
```

**Problema**: Texto difícil de leer, especialmente en mobile. No cumple con estándares de accesibilidad.

**✅ Solución correcta**:
```tsx
// ✅ CORRECTO
<p className="text-sm text-slate-400">Fecha: 22/12/2025</p>
<p className="text-sm text-slate-500">Cargado por: Usuario</p>
<button className="text-sm">Ver más</button>
```

**Regla general**:
- `text-xs` (10px): Solo para badges muy pequeños o información secundaria mínima
- `text-sm` (14px): Fechas, descripciones, información secundaria, botones de acción secundaria
- `text-base` (16px): Texto principal, títulos de secciones, información importante
- `text-lg` (18px): Títulos principales

**Archivos afectados**: 
- Todas las páginas con información secundaria
- Cards de proyectos, gastos, invitaciones
- Dashboard (últimos gastos, secciones)

---

### ❌ Error: Diseño saturado con demasiadas cards
**Descripción**: Usar cards individuales para cada elemento en listas, especialmente en sistemas de control/gestión.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO - Demasiadas cards
<div className="space-y-3">
  {items.map(item => (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      {/* contenido */}
    </div>
  ))}
</div>
```

**Problema**: Visualmente saturado, no es apropiado para sistemas de gestión empresarial.

**✅ Solución correcta**:
```tsx
// ✅ CORRECTO - Lista minimalista con divisores
<div className="bg-white rounded-xl">
  <div className="divide-y divide-slate-100">
    {items.map(item => (
      <div className="py-3 px-2">
        {/* contenido sin card individual */}
      </div>
    ))}
  </div>
</div>
```

**Regla general**: 
- Una card contenedora para toda la lista
- Elementos individuales con divisores sutiles (`divide-y`)
- Padding mínimo, diseño limpio

**Archivos afectados**: 
- `frontend/src/app/invitations/page.tsx` (mobile view)
- Cualquier lista de elementos

---

### ❌ Error: Botones con tamaños inconsistentes
**Descripción**: Diferentes tamaños de padding y fuente en botones similares.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO - Inconsistente
<button className="py-2.5 px-4 text-sm">Botón 1</button>
<button className="py-3 px-6 text-base">Botón 2</button>
<button className="py-4 px-8 text-lg">Botón 3</button>
```

**✅ Solución correcta - Estandarización**:
```tsx
// ✅ CORRECTO - Botones principales (naranja)
<button className="rounded-full bg-muros-orange text-white font-semibold py-3 px-6 text-base">
  Acción Principal
</button>

// ✅ CORRECTO - Botones secundarios (borde)
<button className="rounded-full border border-slate-200 text-slate-700 font-medium py-2.5 px-4 text-sm">
  Cancelar
</button>
```

**Estándar definido**:
- **Botones principales**: `py-3 px-6 text-base font-semibold rounded-full`
- **Botones secundarios**: `py-2.5 px-4 text-sm font-medium rounded-full`
- **NO cambiar** estos tamaños sin consultar primero

---

## ✅ Validaciones y Lógica

### ❌ Error: Validaciones solo en el frontend
**Descripción**: Validar datos solo en el frontend sin validación en el backend.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO - Solo frontend
if (password.length < 6) {
  setError("Contraseña muy corta");
  return;
}
// Enviar al backend sin validación adicional
```

**✅ Solución correcta**:
```javascript
// ✅ CORRECTO - Backend también valida
if (password.length < 6) {
  return res.status(400).json({
    success: false,
    message: 'La contraseña debe tener al menos 6 caracteres'
  });
}
```

**Regla**: Siempre validar en ambos lados. El frontend para UX, el backend para seguridad.

---

### ❌ Error: Mensajes de error genéricos
**Descripción**: Mostrar mensajes de error genéricos en lugar de específicos.

**Ejemplo del error**:
```javascript
// ❌ INCORRECTO
catch (error) {
  return res.status(400).json({
    success: false,
    message: 'Error al registrar usuario'
  });
}
```

**✅ Solución correcta**:
```javascript
// ✅ CORRECTO
if (!emailRegex.test(email)) {
  return res.status(400).json({
    success: false,
    message: 'Email inválido. Verifica el formato (ej: usuario@ejemplo.com)'
  });
}

if (password.length < 6) {
  return res.status(400).json({
    success: false,
    message: 'La contraseña debe tener al menos 6 caracteres'
  });
}
```

**Archivos afectados**: 
- `backend/src/controllers/authController.js`
- Todos los controladores

---

## 🔌 API y Backend

### ❌ Error: No incluir nuevos campos en interfaces TypeScript
**Descripción**: Agregar campos al modelo backend pero olvidar actualizar las interfaces TypeScript del frontend.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO - frontend/src/lib/api.ts
export interface User {
  id: string;
  email: string;
  nombre?: string;
  // Falta 'apellido'
}
```

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO
export interface User {
  id: string;
  email: string;
  nombre?: string;
  apellido?: string; // Agregado
  role?: 'admin' | 'user';
}
```

**Archivos afectados**: 
- `frontend/src/lib/api.ts`
- `frontend/src/store/authStore.ts`
- Cualquier interfaz relacionada

---

### ❌ Error: Rutas de archivos estáticos incorrectas
**Descripción**: Configurar rutas de archivos estáticos con paths relativos incorrectos.

**Ejemplo del error**:
```javascript
// ❌ INCORRECTO - backend/src/app.js
app.use('/uploads', express.static(path.join(__dirname, '..', '..', 'uploads')));
// Esto apunta a SOFTWARE_BACKEND_M/uploads, pero los archivos están en backend/uploads
```

**✅ Solución correcta**:
```javascript
// ✅ CORRECTO
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
// Esto apunta correctamente a backend/uploads
```

**Archivos afectados**: 
- `backend/src/app.js`

---

## 🎯 UX/UI

### ❌ Error: Filtros que se cortan con el header
**Descripción**: No agregar padding-top al contenedor principal, causando que los filtros se corten.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO
<PrivateShell>
  <div className="space-y-4">
    <div className="flex gap-2">
      {/* Filtros se cortan con el header */}
    </div>
  </div>
</PrivateShell>
```

**✅ Solución correcta**:
```tsx
// ✅ CORRECTO
<PrivateShell>
  <div className="space-y-4 pt-2">
    <div className="flex gap-2 mb-4">
      {/* Filtros con espacio adecuado */}
    </div>
  </div>
</PrivateShell>
```

**Archivos afectados**: 
- `frontend/src/app/projects/page.tsx`
- Cualquier página con filtros en la parte superior

---

### ❌ Error: Scroll horizontal innecesario en mobile
**Descripción**: Usar tablas con muchas columnas en mobile, causando scroll horizontal.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO
<div className="overflow-x-auto">
  <table className="w-full">
    {/* Muchas columnas - scroll horizontal en mobile */}
  </table>
</div>
```

**✅ Solución correcta**:
```tsx
// ✅ CORRECTO - Vista diferente para mobile
<div className="md:hidden">
  {/* Cards o lista vertical para mobile */}
</div>
<div className="hidden md:block overflow-x-auto">
  <table className="w-full">
    {/* Tabla solo en desktop */}
  </table>
</div>
```

**Archivos afectados**: 
- `frontend/src/app/invitations/page.tsx`
- Cualquier lista con múltiples columnas

---

## 📝 Checklist Antes de Implementar

Antes de crear cualquier nueva funcionalidad, revisar:

- [ ] ¿La página usa `PrivateShell`?
- [ ] ¿Los tamaños de fuente son apropiados? (evitar `text-xs` para información importante)
- [ ] ¿Las validaciones están en backend Y frontend?
- [ ] ¿Los mensajes de error son específicos?
- [ ] ¿Las interfaces TypeScript están actualizadas?
- [ ] ¿Los `populate()` incluyen todos los campos necesarios?
- [ ] ¿Los botones siguen el estándar definido?
- [ ] ¿Hay padding-top si hay filtros en la parte superior?
- [ ] ¿El diseño es minimalista (no saturado con cards)?
- [ ] ¿Las rutas de archivos estáticos son correctas?

---

## 🔄 Actualización de este Documento

**IMPORTANTE**: Cada vez que se detecte un nuevo error común, debe agregarse a este documento inmediatamente.

**Formato para agregar errores**:
1. Título descriptivo con emoji
2. Descripción del error
3. Ejemplo del código incorrecto
4. Solución correcta
5. Archivos afectados
6. Regla general (si aplica)

---

---

### ❌ Error: Cambiar estructura de rutas sin actualizar frontend
**Descripción**: Modificar rutas del backend (ej: cambiar de `DELETE /:id` a `PATCH /:id/revoke`) sin actualizar las llamadas del frontend.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO - Frontend sigue usando la ruta antigua
export async function revokeInvitationApi(id: string) {
  const res = await apiClient.delete(`/invitations/${id}`); // Ruta incorrecta
  return res.data;
}
```

**Problema**: El backend cambió a `PATCH /:id/revoke` pero el frontend sigue usando `DELETE /:id`.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Frontend actualizado con la nueva ruta
export async function revokeInvitationApi(id: string) {
  const res = await apiClient.patch(`/invitations/${id}/revoke`); // Ruta correcta
  return res.data;
}
```

**Regla**: Siempre que se cambie una ruta del backend, actualizar inmediatamente todas las llamadas del frontend que la usen.

**Archivos afectados**: 
- `frontend/src/lib/api.ts`
- Cualquier archivo que use funciones de API

---

### ❌ Error: No verificar estado antes de permitir acciones
**Descripción**: Permitir acciones (ej: eliminar) sin verificar el estado actual del recurso.

**Ejemplo del error**:
```javascript
// ❌ INCORRECTO - Permite eliminar cualquier invitación
export const deleteInvitation = async (req, res) => {
  const invitation = await Invitation.findById(id);
  await Invitation.findByIdAndDelete(id); // No verifica estado
};
```

**Problema**: Permite eliminar invitaciones pendientes o aceptadas, lo cual puede causar problemas de lógica.

**✅ Solución correcta**:
```javascript
// ✅ CORRECTO - Verifica estado antes de eliminar
if (invitation.estado === 'pending') {
  return res.status(400).json({
    success: false,
    message: 'No se pueden eliminar invitaciones pendientes. Revócala primero.'
  });
}

if (invitation.estado === 'accepted') {
  return res.status(400).json({
    success: false,
    message: 'No se pueden eliminar invitaciones aceptadas'
  });
}
```

**Regla**: Siempre validar el estado del recurso antes de permitir acciones destructivas.

**Archivos afectados**: 
- `backend/src/controllers/invitationController.js`
- Cualquier controlador con acciones destructivas

---

---

### ❌ Error: Usar `any` en tipos de estado o parámetros
**Descripción**: Usar `any` en lugar de tipos específicos, especialmente en estados y parámetros de funciones.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
const [obraExpenses, setObraExpenses] = useState<any[]>([]);
const params: any = { limit: 50 };
const grouped = (data || []).reduce((acc: any, exp: any) => {
  // ...
}, {});
```

**Problema**: TypeScript no puede validar tipos, y Vercel puede fallar en build con `strict: true`.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Tipos específicos
const [obraExpenses, setObraExpenses] = useState<{ _id: string; total: number }[]>([]);

const params: { limit: number; obraId?: string; fechaDesde?: string } = { limit: 50 };

const grouped = (data || []).reduce((acc: Record<string, number>, exp: Expense) => {
  // ...
}, {} as Record<string, number>);
```

**Regla**: Siempre usar tipos específicos. Si necesitas un tipo genérico, usar `Record<string, T>` o interfaces específicas.

**Archivos afectados**: 
- `frontend/src/app/dashboard/page.tsx`
- `frontend/src/app/expenses/page.tsx`
- Cualquier archivo con `any` en tipos

---

### ❌ Error: Usar `as any` para forzar tipos
**Descripción**: Usar `as any` para evitar errores de TypeScript en lugar de corregir el tipo.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
tipo: e.target.value as any
```

**Problema**: Pierde la validación de tipos y puede causar errores en runtime.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Usar el tipo correcto del modelo
tipo: e.target.value as Expense["tipo"]
```

**Regla**: Si necesitas hacer un cast, usar el tipo específico del modelo/interfaz, no `any`.

**Archivos afectados**: 
- `frontend/src/app/expenses/page.tsx`
- Cualquier archivo con `as any`

---

### ❌ Error: Selector de Zustand sin tipo explícito
**Descripción**: Usar selectores de Zustand sin tipar el parámetro, causando error "implicitly has an 'any' type".

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
const login = useAuthStore((s) => s.login);
// Error: Parameter 's' implicitly has an 'any' type
```

**Problema**: TypeScript con `strict: true` requiere tipos explícitos.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Importar y usar el tipo del store
import { useAuthStore, type AuthState } from "@store/authStore";

const login = useAuthStore((s: AuthState) => s.login);
```

**Regla**: Siempre tipar explícitamente los parámetros en selectores de Zustand. Exportar el tipo del estado del store para reutilizarlo.

**Archivos afectados**: 
- `frontend/src/app/login/page.tsx`
- Cualquier archivo que use selectores de Zustand

---

### ❌ Error: Tipo de estado con `as const` que limita valores
**Descripción**: Usar `as const` en el valor inicial de un estado que luego necesita aceptar otros valores.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
const [formData, setFormData] = useState({
  tipo: "material" as const,  // Limita a solo "material"
  // ...
});

// Luego intentar asignar otro valor:
setFormData({ ...formData, tipo: expense.tipo }); 
// Error: Type '"mano de obra"' is not assignable to type '"material"'
```

**Problema**: `as const` hace que TypeScript infiera un tipo literal muy específico.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Tipar explícitamente el estado
const [formData, setFormData] = useState<{
  fecha: string;
  monto: string;
  tipo: Expense["tipo"];  // Usa el tipo del modelo
  // ...
}>({
  fecha: new Date().toISOString().split("T")[0],
  monto: "",
  tipo: "material",  // Sin 'as const'
  // ...
});
```

**Regla**: Si un estado necesita aceptar múltiples valores de un tipo, tiparlo explícitamente usando el tipo del modelo/interfaz, no usar `as const`.

**Archivos afectados**: 
- `frontend/src/app/expenses/page.tsx`
- Cualquier estado que use `as const` pero necesite cambiar valores

---

---

### ❌ Error: Object.entries() sin tipar el valor
**Descripción**: Usar `Object.entries()` sin tipar explícitamente el valor, causando que TypeScript infiera `unknown`.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
const grouped = { "material": 100, "flete": 50 };
Object.entries(grouped).map(([tipo, total]) => ({
  _id: tipo,
  total  // Error: Type 'unknown' is not assignable to type 'number'
}));
```

**Problema**: `Object.entries()` devuelve `[string, unknown][]` en TypeScript estricto.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Tipar explícitamente el valor
Object.entries(grouped).map(([tipo, total]) => ({
  _id: tipo,
  total: total as number  // Cast explícito
}));

// O mejor aún, tipar el objeto desde el inicio:
const grouped: Record<string, number> = { "material": 100, "flete": 50 };
Object.entries(grouped).map(([tipo, total]) => ({
  _id: tipo,
  total  // Ahora total es number automáticamente
}));
```

**Regla**: Siempre tipar explícitamente objetos que se usarán con `Object.entries()`, o hacer cast del valor en el map.

**Archivos afectados**: 
- `frontend/src/app/dashboard/page.tsx`
- Cualquier archivo que use `Object.entries()`

---

---

### ❌ Error: Asignar headers de Axios como objeto plano
**Descripción**: Intentar asignar `config.headers` como un objeto plano en lugar de usar la propiedad directamente.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
apiClient.interceptors.request.use((config) => {
  config.headers = {
    ...config.headers,
    Authorization: `Bearer ${token}`
  };
  return config;
});
// Error: Type '{ Authorization: string; ... }' is not assignable to type 'AxiosRequestHeaders'
```

**Problema**: Axios usa `AxiosHeaders` que es una clase especial, no un objeto plano. No se puede reasignar directamente.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Asignar directamente la propiedad
apiClient.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

**Regla**: Siempre asignar headers individualmente usando `config.headers.nombreHeader = valor`, nunca reasignar `config.headers` completo.

**Archivos afectados**: 
- `frontend/src/lib/api.ts`
- Cualquier interceptor de Axios

---

---

### ❌ Error: Referencia circular en Zustand store
**Descripción**: Usar `useAuthStore.getState()` dentro del callback de `create()` causa un error de tipo circular.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
export const useAuthStore = create<AuthState>((set) => ({
  // ...
  isAdmin: () => {
    const state = useAuthStore.getState(); // Error: referencia circular
    return state.user?.role === 'admin';
  }
}));
// Error: 'useAuthStore' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.
```

**Problema**: TypeScript no puede inferir el tipo porque `useAuthStore` se referencia a sí mismo durante su inicialización.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Usar el parámetro `get` de Zustand
export const useAuthStore = create<AuthState>((set, get) => ({
  // ...
  isAdmin: () => {
    const state = get(); // Usar `get` en lugar de `useAuthStore.getState()`
    return state.user?.role === 'admin';
  }
}));
```

**Regla**: Siempre usar el parámetro `get` proporcionado por Zustand en el callback de `create()`, nunca referenciar el store directamente dentro de su propia inicialización.

**Archivos afectados**: 
- `frontend/src/store/authStore.ts`

---

### ❌ Error: useSearchParams() sin Suspense boundary
**Descripción**: En Next.js 14, `useSearchParams()` debe estar envuelto en un `Suspense` boundary para evitar errores de prerenderizado.

**Ejemplo del error**:
```typescript
// ❌ INCORRECTO
export default function RegisterPage() {
  const searchParams = useSearchParams(); // Error en build
  // ...
}
// Error: useSearchParams() should be wrapped in a suspense boundary
```

**Problema**: Next.js intenta prerenderizar la página en el servidor, pero `useSearchParams()` requiere acceso al cliente.

**✅ Solución correcta**:
```typescript
// ✅ CORRECTO - Separar el componente y envolver en Suspense
function RegisterForm() {
  const searchParams = useSearchParams();
  // ...
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingComponent />}>
      <RegisterForm />
    </Suspense>
  );
}
```

**Regla**: Siempre envolver componentes que usan `useSearchParams()` en un `Suspense` boundary con un fallback apropiado.

**Archivos afectados**: 
- `frontend/src/app/register/page.tsx`
- `frontend/src/app/expenses/page.tsx`
- `frontend/src/app/reset-password/page.tsx`

---

**Última actualización**: 2025-01-XX
**Mantenido por**: Auto (AI Assistant)

## Errores Cometidos y Lecciones Aprendidas En Aplicar el sistema del login, cors y cookies http.

### ❌ Error 1: Asumir que el backend escuchaba en todas las interfaces

**Problema**: 
- El backend solo escuchaba en `localhost` (127.0.0.1)
- El frontend intentaba conectarse a `192.168.1.56:3001`
- Resultado: `ERR_CONNECTION_TIMED_OUT`

**Causa**: 
- No verificar la configuración de red del servidor
- Asumir que `app.listen(PORT)` escucha en todas las interfaces

**Solución**: 
- Cambiar a `app.listen(PORT, '0.0.0.0')` para escuchar en todas las interfaces
- Verificar que el servidor esté accesible desde la IP local

**Lección**: Siempre verificar en qué interfaz escucha el servidor, especialmente cuando se usa IP local.

---

### ❌ Error 2: Cambiar a localhost sin consultar al usuario

**Problema**: 
- Cambié las variables de entorno de IP local (`192.168.1.56`) a `localhost` sin consultar
- El usuario quería seguir usando IP local para acceso desde otros dispositivos

**Causa**: 
- Asumir que localhost era la mejor opción
- No preguntar al usuario sobre sus necesidades específicas

**Solución**: 
- Revertir a IP local como el usuario prefiere
- El backend ahora escucha en `0.0.0.0` así que funciona con ambos

**Lección**: Siempre preguntar al usuario sobre sus preferencias antes de cambiar configuraciones importantes.

---

### ❌ Error 3: No verificar variables de entorno antes de hacer cambios

**Problema**: 
- No verifiqué qué valores tenían las variables de entorno antes de cambiar el código
- Asumí que estaban en localhost cuando estaban en IP local

**Causa**: 
- No usar `grep` o leer archivos `.env` antes de modificar
- No verificar la configuración actual del sistema

**Solución**: 
- Siempre leer/verificar variables de entorno antes de cambiar código
- Usar `cat .env` o `grep` para verificar valores actuales

**Lección**: Verificar el estado actual antes de hacer cambios.

---

### ❌ Error 4: Path de cookie incorrecto en `register`

**Problema**: 
- En `register`, la cookie tenía `path: '/api/auth'` en lugar de `path: '/'`
- Esto hacía que la cookie solo funcionara en rutas bajo `/api/auth`

**Causa**: 
- Copiar código de `login` sin verificar todos los parámetros
- No probar que la cookie funcionara en todas las rutas

**Solución**: 
- Cambiar a `path: '/'` para que funcione en todas las rutas
- Verificar que ambos endpoints (`login` y `register`) usen la misma configuración

**Lección**: Verificar que todos los endpoints relacionados usen la misma configuración de cookies.

---

### ❌ Error 5: CORS no aceptaba IPs locales

**Problema**: 
- CORS solo aceptaba `localhost` y `127.0.0.1`
- No aceptaba IPs locales como `192.168.1.56`
- Resultado: Requests bloqueadas por CORS

**Causa**: 
- Configuración de CORS demasiado restrictiva
- No considerar que el usuario podría usar IP local

**Solución**: 
- Agregar regex patterns para aceptar IPs locales (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
- Mantener compatibilidad con localhost

**Lección**: CORS debe ser flexible en desarrollo para permitir diferentes configuraciones de red.

---

### ❌ Error 6: No agregar logs de debug desde el inicio

**Problema**: 
- Faltaban logs para identificar dónde fallaba el proceso
- Difícil debuggear sin información suficiente

**Causa**: 
- Asumir que los errores serían obvios
- No agregar logs preventivos

**Solución**: 
- Agregar logs en cada paso crítico:
  - Inicio de login
  - Guardado de refresh token
  - Configuración de cookie
  - Envío de respuesta
- Agregar logs en frontend también

**Lección**: Agregar logs de debug desde el inicio facilita mucho el debugging.

---

### ❌ Error 7: No manejar errores en `saveRefreshToken`

**Problema**: 
- Si `saveRefreshToken` fallaba, el login completo fallaba
- No había manejo de errores para tokens duplicados

**Causa**: 
- Asumir que MongoDB siempre funcionaría
- No considerar casos edge (tokens duplicados)

**Solución**: 
- Agregar try-catch en `saveRefreshToken`
- Manejar errores de duplicados (código 11000)
- Continuar con el login aunque falle el guardado (con log de error)

**Lección**: Siempre manejar errores en operaciones de BD, especialmente en autenticación.

---

### ❌ Error 8: Usar path alias no configurado en tsconfig.json

**Problema**: 
- Error: `Module not found: Can't resolve '@utils/greeting'`
- El import `import { getGreeting } from "@utils/greeting"` falla en compilación

**Causa**: 
- Asumir que el alias `@utils` estaba configurado en `tsconfig.json`
- No verificar los path aliases disponibles antes de usar un nuevo alias
- Solo estaban configurados: `@components`, `@lib`, `@store`

**Solución**: 
- Agregar el alias faltante en `tsconfig.json`:
```json
"paths": {
  "@components/*": ["components/*"],
  "@lib/*": ["lib/*"],
  "@store/*": ["store/*"],
  "@utils/*": ["utils/*"]  // ← Agregar esto
}
```

**Lección**: 
- **SIEMPRE verificar `tsconfig.json` antes de usar un nuevo path alias**
- Si no existe el alias, agregarlo o usar ruta relativa
- Mantener consistencia: si se usan aliases, configurarlos todos

---

## 🔐 Autenticación y Sesión

### ❌ Error 9: Hacer llamadas API antes de que la sesión esté hidratada

**Problema**: 
Al recargar una página, el componente se monta y hace llamadas API inmediatamente, pero el token aún no está disponible porque `hydrate()` no ha completado. Esto causa errores 401 (Unauthorized).

**Síntomas**:
- Error `401 (Unauthorized)` al recargar páginas
- Mensaje en consola: `GET /api/... 401 (Unauthorized)`
- Las páginas funcionan al navegar normalmente, pero fallan al recargar

**Causa**:
El `useEffect` hace la llamada API sin verificar que `isHydrated === true` y que `token` existe. Aunque `PrivateShell` bloquea el renderizado, hay una condición de carrera donde el componente puede hacer la llamada antes de que el token esté disponible en el interceptor de Axios.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO
export default function ProfilePage() {
  const { user } = useAuthStore();
  
  useEffect(() => {
    loadProfile(); // ❌ Se ejecuta antes de que hydrate() complete
  }, []);
  
  async function loadProfile() {
    const res = await getMyProfile(); // ❌ 401 porque no hay token aún
  }
}
```

**✅ Solución correcta**:
```tsx
// ✅ CORRECTO
export default function ProfilePage() {
  const { token, isHydrated } = useAuthStore(); // ← Obtener token e isHydrated
  
  useEffect(() => {
    // Solo cargar datos cuando isHydrated=true Y token existe
    if (!isHydrated || !token) {
      return; // ← Esperar hasta que la sesión esté lista
    }
    
    loadProfile(); // ✅ Ahora el token está disponible
  }, [isHydrated, token]); // ← Agregar como dependencias
  
  async function loadProfile() {
    const res = await getMyProfile(); // ✅ Funciona correctamente
  }
}
```

**Patrón obligatorio para todas las páginas**:
```tsx
// 1. Obtener isHydrated y token del store
const { token, isHydrated } = useAuthStore();

// 2. En useEffect, verificar antes de hacer llamadas
useEffect(() => {
  if (!isHydrated || !token) {
    return; // No hacer nada hasta que esté listo
  }
  
  // Aquí hacer las llamadas API
  loadData();
}, [isHydrated, token]); // ← Siempre incluir como dependencias
```

**Páginas que ya lo implementan correctamente**:
- `dashboard/page.tsx` ✅
- `projects/page.tsx` ✅
- `expenses/page.tsx` ✅
- `profile/page.tsx` ✅ (corregido)

**Lección**: 
- **SIEMPRE verificar `isHydrated` y `token` antes de hacer llamadas API en páginas autenticadas**
- Agregar `isHydrated` y `token` como dependencias del `useEffect`
- Este patrón previene errores 401 al recargar páginas
- Aunque `PrivateShell` bloquea el renderizado, el componente puede montarse y hacer llamadas antes de que el token esté disponible

---

### ✅ Buenas Prácticas Aplicadas

1. **Verificar orden de middlewares**: CORS antes de body parsers, cookie parser antes de rutas
2. **Configuración de cookies correcta**: `secure: false` en desarrollo, `path: '/'` siempre
3. **Logs detallados**: Facilita debugging en desarrollo
4. **Manejo de errores específico**: Diferentes mensajes según el tipo de error
5. **Documentación**: Crear MDs con explicaciones detalladas
6. **Verificar path aliases**: Revisar `tsconfig.json` antes de usar nuevos aliases
7. **Hidratación de sesión**: **SIEMPRE** verificar `isHydrated` y `token` antes de hacer llamadas API en páginas autenticadas
8. **Tipos de React**: Usar `ReactNode` importado directamente desde `react`, no `React.ReactNode` sin importar React
9. **Encoding de archivos**: Verificar encoding (UTF-8 sin BOM) cuando el compilador no reconoce JSX válido

---

## 🔷 TypeScript y React

### ❌ Error 10: Usar `React.ReactNode` sin importar React

**Problema**: 
En Next.js 13+ con App Router, no necesitas importar React explícitamente para JSX, pero cuando usas tipos de React como `React.ReactNode`, sí necesitas importarlo. Si usas `React.ReactNode` sin importar React, el compilador no puede resolver el tipo y genera errores de sintaxis.

**Síntomas**:
- Error de compilación: `Expression expected` o `Unexpected token React`
- Error: `Expected ',', got 'className'` en JSX
- El compilador no reconoce el JSX correctamente

**Causa**:
Usar `React.ReactNode` en la definición de tipos sin importar React primero. En Next.js 13+, React no se importa automáticamente para JSX, pero los tipos sí necesitan ser importados.

**Ejemplo del error**:
```tsx
// ❌ INCORRECTO
"use client";

import { useEffect, useState } from "react";

export function PrivateShell({ children }: { children: React.ReactNode }) {
  // Error: 'React' is not defined
  return <div>{children}</div>;
}
```

**✅ Solución correcta**:
```tsx
// ✅ CORRECTO - Opción 1: Importar ReactNode directamente
"use client";

import { useEffect, useState, type ReactNode } from "react";

export function PrivateShell({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

// ✅ CORRECTO - Opción 2: Importar React completo
"use client";

import React, { useEffect, useState } from "react";

export function PrivateShell({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
```

**Recomendación**:
- **Preferir Opción 1**: Importar solo los tipos necesarios (`type ReactNode`) es más eficiente y claro
- Usar `type` en la importación para indicar que es solo un tipo (no se incluye en el bundle final)

**Lección**: 
- **SIEMPRE importar tipos de React explícitamente** cuando se usan
- En Next.js 13+, React no se importa automáticamente para tipos
- Usar `type ReactNode` desde `react` es la forma más limpia

---

### ❌ Error 11: Caracteres invisibles o problemas de encoding en archivos

**Problema**: 
Un archivo puede tener caracteres invisibles (BOM, espacios no rompibles, etc.) o problemas de encoding que hacen que el compilador SWC de Next.js no reconozca el JSX correctamente, generando errores de sintaxis confusos.

**Síntomas**:
- Error de compilación: `Expression expected` o `Expected ',', got 'className'`
- El JSX parece correcto visualmente pero el compilador no lo reconoce
- El error persiste incluso después de "corregir" la sintaxis
- El archivo tiene un tamaño inusualmente grande comparado con versiones anteriores

**Causa**:
- Caracteres BOM (Byte Order Mark) al inicio del archivo
- Mezcla de encoding (UTF-8 vs UTF-16)
- Espacios no rompibles o caracteres de control invisibles
- Corrupción sutil del archivo durante ediciones múltiples

**Ejemplo del error**:
```tsx
// El código parece correcto pero el compilador falla:
return (
  <>
    <div className="test">Content</div>
  </>
);
// Error: Expression expected, Expected ',', got 'className'
```

**✅ Solución correcta**:
1. **Recrear el archivo desde cero**: Copiar el contenido a un archivo nuevo limpio
2. **Verificar encoding**: Asegurarse de que el archivo esté en UTF-8 sin BOM
3. **Comparar tamaños**: Si el archivo nuevo es más pequeño, probablemente tenía caracteres extra
4. **Usar herramientas**: Verificar con `file` command o editor que muestre caracteres invisibles

**Prevención**:
- Configurar el editor para mostrar caracteres invisibles
- Usar UTF-8 sin BOM como encoding por defecto
- Si un error de sintaxis persiste sin razón aparente, recrear el archivo

**Lección**: 
- **Cuando el compilador no reconoce JSX válido, verificar encoding y caracteres invisibles**
- Recrear el archivo desde cero es a menudo más rápido que buscar caracteres problemáticos
- El tamaño del archivo puede indicar problemas de encoding

---
