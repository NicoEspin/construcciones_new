# 💡 Ideas: Diferencias entre Usuarios y Administradores

## 🎯 Objetivo

Definir qué funcionalidades y permisos deben tener los usuarios comunes vs. los administradores en el sistema MUROS.

---

## ✅ Funcionalidades Actuales

### Administradores (Admin)
- ✅ Ver y gestionar todas las obras
- ✅ Ver y gestionar todos los gastos
- ✅ Generar reportes (general y por obra)
- ✅ Enviar invitaciones a nuevos usuarios
- ✅ Gestionar usuarios (cambiar roles, eliminar)
- ✅ Acceso completo al dashboard

### Usuarios (User)
- ✅ Ver y gestionar todas las obras
- ✅ Ver y gestionar todos los gastos
- ✅ Generar reportes (general y por obra)
- ✅ Acceso completo al dashboard

**Nota**: Actualmente no hay diferencias funcionales entre usuarios y admins, excepto la gestión de usuarios e invitaciones.

---

## 💡 Propuestas de Diferencias

### 1. **Gestión de Obras (Proyectos)**

#### Opción A: Restricción por Obra
- **Admin**: Puede crear, editar y eliminar cualquier obra
- **User**: Solo puede ver obras asignadas o crear nuevas obras (pero no eliminar)

#### Opción B: Restricción de Eliminación
- **Admin**: Puede crear, editar y eliminar cualquier obra
- **User**: Puede crear y editar obras, pero NO puede eliminar obras

#### Opción C: Sin Restricciones (Actual)
- **Admin**: Acceso completo
- **User**: Acceso completo

**Recomendación**: Opción B (restricción de eliminación) - Permite que usuarios trabajen pero protege datos críticos.

---

### 2. **Gestión de Gastos**

#### Opción A: Restricción por Obra
- **Admin**: Puede crear, editar y eliminar gastos de cualquier obra
- **User**: Solo puede crear y editar gastos de obras asignadas

#### Opción B: Restricción de Eliminación
- **Admin**: Puede crear, editar y eliminar cualquier gasto
- **User**: Puede crear y editar gastos, pero NO puede eliminar gastos

#### Opción C: Restricción de Edición/Eliminación
- **Admin**: Acceso completo
- **User**: Puede crear gastos, pero NO puede editar ni eliminar gastos existentes

**Recomendación**: Opción B o C - Los gastos son críticos, mejor restringir eliminación o edición.

---

### 3. **Reportes**

#### Opción A: Restricción de Exportación
- **Admin**: Puede generar y exportar reportes (PDF, CSV, Excel)
- **User**: Puede ver reportes en pantalla, pero NO puede exportarlos

#### Opción B: Restricción de Reportes por Obra
- **Admin**: Puede generar reportes generales y por cualquier obra
- **User**: Solo puede generar reportes de obras asignadas

#### Opción C: Sin Restricciones (Actual)
- **Admin**: Acceso completo
- **User**: Acceso completo

**Recomendación**: Opción A - Los reportes son información sensible, mejor restringir exportación.

---

### 4. **Dashboard**

#### Opción A: Restricción de Visualización
- **Admin**: Ve estadísticas completas (todos los gastos, todas las obras)
- **User**: Ve solo estadísticas de obras asignadas o gastos propios

#### Opción B: Restricción de Acciones
- **Admin**: Acceso completo + botón "Cargar Gasto" visible
- **User**: Acceso completo pero sin botón "Cargar Gasto" (debe ir a página de gastos)

#### Opción C: Sin Restricciones (Actual)
- **Admin**: Acceso completo
- **User**: Acceso completo

**Recomendación**: Opción C o B - El dashboard es informativo, mejor mantenerlo accesible.

---

### 5. **Configuración y Ajustes**

#### Opción A: Restricción Total
- **Admin**: Acceso completo a configuración (cuando se implemente)
- **User**: Sin acceso a configuración

#### Opción B: Configuración Personal
- **Admin**: Acceso completo a configuración del sistema
- **User**: Solo puede cambiar configuración personal (perfil, contraseña)

**Recomendación**: Opción B - Los usuarios deben poder cambiar su perfil y contraseña.

---

### 6. **Auditoría y Logs**

#### Opción A: Solo Admin
- **Admin**: Puede ver logs de acciones (quién creó/editió/eliminó qué)
- **User**: Sin acceso a logs

#### Opción B: Logs Propios
- **Admin**: Ve todos los logs
- **User**: Ve solo sus propios logs (sus acciones)

**Recomendación**: Opción A - Los logs son información sensible, mejor solo para admins.

---

## 🎯 Recomendación Final

### Implementación Sugerida (Fase 1 - MVP)

1. **Obras (Proyectos)**
   - ✅ Admin: Acceso completo
   - ✅ User: Puede crear y editar, pero NO eliminar

2. **Gastos**
   - ✅ Admin: Acceso completo
   - ✅ User: Puede crear y editar, pero NO eliminar

3. **Reportes**
   - ✅ Admin: Puede generar y exportar
   - ✅ User: Puede ver en pantalla, pero NO exportar

4. **Dashboard**
   - ✅ Admin: Acceso completo
   - ✅ User: Acceso completo (sin restricciones)

5. **Usuarios e Invitaciones**
   - ✅ Admin: Acceso completo
   - ✅ User: Sin acceso

6. **Configuración**
   - ✅ Admin: Acceso completo
   - ✅ User: Solo perfil personal

---

## 📋 Resumen de Permisos Propuestos

| Funcionalidad | Admin | User |
|--------------|-------|------|
| **Obras** | | |
| - Crear | ✅ | ✅ |
| - Editar | ✅ | ✅ |
| - Eliminar | ✅ | ❌ |
| **Gastos** | | |
| - Crear | ✅ | ✅ |
| - Editar | ✅ | ✅ |
| - Eliminar | ✅ | ❌ |
| **Reportes** | | |
| - Ver | ✅ | ✅ |
| - Exportar (PDF/CSV) | ✅ | ❌ |
| **Dashboard** | ✅ | ✅ |
| **Usuarios** | ✅ | ❌ |
| **Invitaciones** | ✅ | ❌ |
| **Configuración** | ✅ | Solo perfil |

---

## 🚀 Próximos Pasos

1. **Revisar y aprobar** las diferencias propuestas
2. **Implementar restricciones** en el backend (middleware y validaciones)
3. **Ocultar/mostrar elementos** en el frontend según el rol
4. **Probar** con usuarios de prueba
5. **Documentar** los permisos en el README

---

## 💭 Consideraciones Adicionales

### Asignación de Obras a Usuarios
- **Futuro**: Implementar sistema de asignación de obras a usuarios específicos
- **Beneficio**: Los usuarios solo verían obras asignadas
- **Complejidad**: Media (requiere nuevo campo en modelo de obra)

### Roles Intermedios
- **Futuro**: Implementar roles como "Supervisor" o "Gerente"
- **Beneficio**: Más granularidad en permisos
- **Complejidad**: Alta (requiere refactorización)

### Auditoría Completa
- **Futuro**: Registrar todas las acciones (crear, editar, eliminar)
- **Beneficio**: Trazabilidad completa
- **Complejidad**: Media-Alta (requiere nuevo modelo y lógica)

---

## 📝 Notas

- Estas son **propuestas** que pueden ajustarse según necesidades del negocio
- La implementación debe ser **gradual** para no romper funcionalidad existente
- Siempre mantener **al menos un admin** en el sistema
- Los permisos deben validarse tanto en **frontend** (UX) como en **backend** (seguridad)

