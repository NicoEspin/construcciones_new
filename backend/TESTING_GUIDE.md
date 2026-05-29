# 🧪 Guía Completa de Testing - Backend MUROS

Esta guía te muestra cómo probar **todos los endpoints** del backend usando Postman (o cualquier cliente HTTP).

---

## 📋 Índice

1. [Autenticación](#1-autenticación)
2. [Obras (Projects)](#2-obras-projects)
3. [Gastos (Expenses)](#3-gastos-expenses)
4. [Dashboard y Estadísticas](#4-dashboard-y-estadísticas)

---

## 🔐 1. Autenticación

### 1.1. Registrar Admin (Primera vez)

**Endpoint:** `POST http://localhost:3001/api/auth/register`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "admin@muros.com",
  "password": "tu_password_segura",
  "nombre": "Ricardo"
}
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "...",
      "email": "admin@muros.com",
      "nombre": "Ricardo"
    }
  }
}
```

**⚠️ IMPORTANTE:** Guarda el `token` que recibes, lo necesitarás para todas las demás peticiones.

---

### 1.2. Login

**Endpoint:** `POST http://localhost:3001/api/auth/login`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "email": "admin@muros.com",
  "password": "tu_password_segura"
}
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "...",
      "email": "admin@muros.com",
      "nombre": "Ricardo"
    }
  }
}
```

---

## 🏗️ 2. Obras (Projects)

**⚠️ TODAS las rutas de obras requieren autenticación.**

**Headers necesarios:**
```
Authorization: Bearer TU_TOKEN_AQUI
Content-Type: application/json
```

---

### 2.1. Listar Obras

**Endpoint:** `GET http://localhost:3001/api/projects`

**Query Parameters (opcionales):**
- `estado`: `activa` o `finalizada`
- `search`: Búsqueda en nombre, cliente o dirección
- `page`: Número de página (default: 1)
- `limit`: Cantidad por página (default: 20)

**Ejemplos:**
```
GET /api/projects
GET /api/projects?estado=activa
GET /api/projects?search=casa
GET /api/projects?page=1&limit=10
GET /api/projects?estado=activa&search=juan&page=1&limit=5
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "nombre": "Casa Juan Perez",
      "cliente": "Juan Perez",
      "direccion": "Calle 123",
      "estado": "activa",
      "createdAt": "2025-01-15T10:00:00.000Z",
      "updatedAt": "2025-01-15T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "pages": 1
  }
}
```

---

### 2.2. Obtener una Obra por ID

**Endpoint:** `GET http://localhost:3001/api/projects/:id`

**Ejemplo:**
```
GET /api/projects/65a1b2c3d4e5f6g7h8i9j0k1
```

---

### 2.3. Crear Obra

**Endpoint:** `POST http://localhost:3001/api/projects`

**Body (JSON):**
```json
{
  "nombre": "Casa Juan Perez",
  "cliente": "Juan Perez",
  "direccion": "Calle 123, Barrio Centro",
  "estado": "activa"
}
```

**Campos:**
- `nombre` (requerido): Nombre de la obra
- `cliente` (opcional): Nombre del cliente
- `direccion` (opcional): Dirección de la obra
- `estado` (opcional): `activa` o `finalizada` (default: `activa`)

---

### 2.4. Actualizar Obra

**Endpoint:** `PUT http://localhost:3001/api/projects/:id`

**Body (JSON):**
```json
{
  "nombre": "Casa Juan Perez - Ampliación",
  "estado": "finalizada"
}
```

**Nota:** Solo envía los campos que quieres actualizar.

---

### 2.5. Eliminar Obra

**Endpoint:** `DELETE http://localhost:3001/api/projects/:id`

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Obra eliminada exitosamente"
}
```

---

## 💰 3. Gastos (Expenses)

**⚠️ TODAS las rutas de gastos requieren autenticación.**

**Headers necesarios:**
```
Authorization: Bearer TU_TOKEN_AQUI
```

---

### 3.1. Listar Gastos

**Endpoint:** `GET http://localhost:3001/api/expenses`

**Query Parameters (opcionales):**
- `obraId`: ID de obra o `general` para gastos generales
- `tipo`: `material`, `mano de obra`, `flete`, `comida`, `otros`
- `fechaDesde`: Fecha desde (formato: `2025-01-01`)
- `fechaHasta`: Fecha hasta (formato: `2025-01-31`)
- `year`: Año (ej: `2025`)
- `month`: Mes (1-12)
- `search`: Búsqueda en proveedor o comentario
- `page`: Número de página (default: 1)
- `limit`: Cantidad por página (default: 20)

**Ejemplos:**
```
GET /api/expenses
GET /api/expenses?obraId=65a1b2c3d4e5f6g7h8i9j0k1
GET /api/expenses?obraId=general
GET /api/expenses?tipo=material
GET /api/expenses?year=2025&month=1
GET /api/expenses?fechaDesde=2025-01-01&fechaHasta=2025-01-31
GET /api/expenses?search=cemento
GET /api/expenses?obraId=65a1b2c3d4e5f6g7h8i9j0k1&tipo=material&page=1&limit=10
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "fecha": "2025-01-15T10:00:00.000Z",
      "monto": 1500,
      "tipo": "material",
      "obraId": {
        "_id": "...",
        "nombre": "Casa Juan Perez",
        "estado": "activa"
      },
      "proveedor": "Corralón Centro",
      "comentario": "Compra de cemento",
      "comprobanteUrl": "http://localhost:3001/uploads/receipts/1705312800000-comprobante.jpg",
      "creadoPor": {
        "_id": "...",
        "email": "admin@muros.com",
        "nombre": "Ricardo"
      },
      "createdAt": "2025-01-15T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "pages": 1
  }
}
```

---

### 3.2. Obtener un Gasto por ID

**Endpoint:** `GET http://localhost:3001/api/expenses/:id`

---

### 3.3. Crear Gasto (SIN comprobante)

**Endpoint:** `POST http://localhost:3001/api/expenses`

**Headers:**
```
Authorization: Bearer TU_TOKEN_AQUI
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "fecha": "2025-01-15",
  "monto": 1500,
  "tipo": "material",
  "obraId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "proveedor": "Corralón Centro",
  "comentario": "Compra de cemento"
}
```

**Campos:**
- `monto` (requerido): Monto del gasto (debe ser > 0)
- `tipo` (requerido): `material`, `mano de obra`, `flete`, `comida`, `otros`
- `fecha` (opcional): Fecha del gasto (default: hoy)
- `obraId` (opcional): ID de obra o `general` para gasto general (default: `null`)
- `proveedor` (opcional): Nombre del proveedor
- `comentario` (opcional): Comentario adicional

**Para gasto general:**
```json
{
  "monto": 500,
  "tipo": "otros",
  "obraId": "general",
  "proveedor": "Servicios varios",
  "comentario": "Gasto administrativo"
}
```

---

### 3.4. Crear Gasto CON Comprobante (Imagen)

**Endpoint:** `POST http://localhost:3001/api/expenses`

**Headers:**
```
Authorization: Bearer TU_TOKEN_AQUI
```

**⚠️ IMPORTANTE:** NO pongas `Content-Type: application/json`. Postman lo detectará automáticamente como `multipart/form-data`.

**Body (form-data):**
- `fecha`: `2025-01-15` (text)
- `monto`: `1500` (text)
- `tipo`: `material` (text)
- `obraId`: `65a1b2c3d4e5f6g7h8i9j0k1` (text) o `general` (text)
- `proveedor`: `Corralón Centro` (text)
- `comentario`: `Compra de cemento` (text)
- `comprobante`: [Seleccionar archivo] (file) - Solo imágenes, máximo 5MB

**En Postman:**
1. Selecciona **Body** → **form-data**
2. Agrega cada campo como **Text** (excepto `comprobante` que es **File**)
3. Para `comprobante`, selecciona **File** y elige una imagen

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Gasto creado exitosamente",
  "data": {
    "_id": "...",
    "comprobanteUrl": "http://localhost:3001/uploads/receipts/1705312800000-comprobante.jpg",
    ...
  }
}
```

**✅ Probar comprobante:**
Copia la URL `comprobanteUrl` y ábrela en el navegador. Deberías ver la imagen.

---

### 3.5. Actualizar Gasto

**Endpoint:** `PUT http://localhost:3001/api/expenses/:id`

**Opción A: Sin archivo (JSON)**
```
Content-Type: application/json
```
```json
{
  "monto": 2000,
  "comentario": "Actualizado"
}
```

**Opción B: Con nuevo archivo (form-data)**
```
Content-Type: multipart/form-data
```
- `monto`: `2000` (text)
- `comentario`: `Actualizado` (text)
- `comprobante`: [Nuevo archivo] (file)

---

### 3.6. Eliminar Gasto

**Endpoint:** `DELETE http://localhost:3001/api/expenses/:id`

---

### 3.7. Obtener Últimos Gastos (Para Dashboard)

**Endpoint:** `GET http://localhost:3001/api/expenses/recent`

**Query Parameters:**
- `limit`: Cantidad de gastos (default: 5)

**Ejemplo:**
```
GET /api/expenses/recent?limit=10
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "fecha": "2025-01-15T10:00:00.000Z",
      "monto": 1500,
      "tipo": "material",
      "obraId": { ... },
      "comprobanteUrl": "http://localhost:3001/uploads/receipts/...",
      ...
    }
  ],
  "count": 5
}
```

---

## 📊 4. Dashboard y Estadísticas

**Endpoint:** `GET http://localhost:3001/api/expenses/stats`

**Query Parameters (opcionales):**
- `fechaDesde`: Fecha desde (formato: `2025-01-01`)
- `fechaHasta`: Fecha hasta (formato: `2025-01-31`)

**Ejemplo:**
```
GET /api/expenses/stats
GET /api/expenses/stats?fechaDesde=2025-01-01&fechaHasta=2025-01-31
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": {
    "totalGeneral": 50000,
    "totalPorObra": [
      {
        "obraId": "65a1b2c3d4e5f6g7h8i9j0k1",
        "nombre": "Casa Juan Perez",
        "total": 30000,
        "cantidad": 15
      },
      {
        "obraId": null,
        "nombre": "Gasto General",
        "total": 20000,
        "cantidad": 8
      }
    ],
    "totalPorTipo": [
      {
        "_id": "material",
        "total": 25000,
        "cantidad": 12
      },
      {
        "_id": "mano de obra",
        "total": 15000,
        "cantidad": 5
      },
      {
        "_id": "flete",
        "total": 5000,
        "cantidad": 3
      },
      {
        "_id": "comida",
        "total": 3000,
        "cantidad": 8
      },
      {
        "_id": "otros",
        "total": 2000,
        "cantidad": 2
      }
    ]
  }
}
```

---

## 🎯 Casos de Prueba Recomendados

### Flujo Completo 1: Obra con Gastos

1. ✅ Crear una obra
2. ✅ Crear 3-5 gastos asociados a esa obra (con y sin comprobante)
3. ✅ Listar gastos filtrados por esa obra
4. ✅ Ver estadísticas del dashboard
5. ✅ Actualizar estado de obra a "finalizada"
6. ✅ Ver gastos de obras finalizadas

### Flujo Completo 2: Gastos Generales

1. ✅ Crear gastos generales (`obraId: "general"`)
2. ✅ Listar solo gastos generales
3. ✅ Ver estadísticas (debe aparecer "Gasto General" en totalPorObra)

### Flujo Completo 3: Filtros y Búsqueda

1. ✅ Filtrar por tipo de gasto
2. ✅ Filtrar por mes/año
3. ✅ Buscar por proveedor
4. ✅ Probar paginación (crear 25 gastos y probar page=1, page=2, etc.)

---

## ⚠️ Errores Comunes

### 401 Unauthorized
- **Causa:** Token inválido o expirado
- **Solución:** Hacer login de nuevo y usar el nuevo token

### 400 Bad Request
- **Causa:** Campos requeridos faltantes o valores inválidos
- **Solución:** Revisar el body de la petición

### 404 Not Found
- **Causa:** ID de obra/gasto no existe
- **Solución:** Verificar que el ID sea correcto

### Comprobante no se ve en navegador
- **Causa:** URL relativa o servidor no corriendo
- **Solución:** Verificar que el servidor esté corriendo y usar la URL completa que devuelve el API

---

## 📝 Notas Finales

- **Token JWT:** Válido por 7 días
- **Paginación:** Default 20 items por página
- **Comprobantes:** Máximo 5MB, solo imágenes
- **Fechas:** Formato ISO o `YYYY-MM-DD`

¡Listo para probar! 🚀

