# Backend - MUROS Control de Gastos

API REST para el sistema de control de gastos de MUROS Construcción y Negocios.

## Estructura del Proyecto

```
backend/
├── src/
│   ├── config/          # Configuraciones (DB, etc.)
│   ├── models/          # Modelos de MongoDB (User, Project, Expense)
│   ├── controllers/     # Lógica de negocio
│   ├── routes/          # Definición de rutas
│   ├── middleware/      # Middlewares (auth, etc.)
│   ├── utils/           # Utilidades (upload, etc.)
│   ├── app.js           # Configuración de Express
│   └── server.js        # Punto de entrada
├── .env.example         # Variables de entorno de ejemplo
├── .gitignore
└── package.json
```

## Decisiones de Arquitectura

### Separación de Responsabilidades
- **Models**: Esquemas de MongoDB con validaciones
- **Controllers**: Lógica de negocio y manejo de requests
- **Routes**: Definición de endpoints
- **Middleware**: Autenticación y validaciones transversales

### Autenticación
- JWT (JSON Web Tokens) para autenticación stateless
- Token válido por 7 días
- Middleware `authenticate` protege rutas sensibles

### Base de Datos
- MongoDB con Mongoose ODM
- Índices en campos frecuentemente consultados
- Validaciones a nivel de schema

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
# Editar .env con tus valores
```

3. Asegurarse de que MongoDB esté corriendo

4. Iniciar servidor:
```bash
npm run dev  # Modo desarrollo con watch
# o
npm start    # Modo producción
```

## Variables de Entorno

```env
MONGODB_URI=mongodb://localhost:27017/muros_gastos
PORT=3001
NODE_ENV=development
JWT_SECRET=tu_secret_key_super_segura_aqui
FRONTEND_URL=http://localhost:3000
```

## Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar admin (primera vez)

### Obras (Projects)
- `GET /api/projects` - Listar obras (query: `?estado=activa`)
- `GET /api/projects/:id` - Obtener obra
- `POST /api/projects` - Crear obra
- `PUT /api/projects/:id` - Actualizar obra
- `DELETE /api/projects/:id` - Eliminar obra

### Gastos (Expenses)
- `GET /api/expenses` - Listar gastos (query: `?obraId=xxx&tipo=material&fechaDesde=...&fechaHasta=...`)
- `GET /api/expenses/stats` - Estadísticas para dashboard
- `GET /api/expenses/:id` - Obtener gasto
- `POST /api/expenses` - Crear gasto
- `PUT /api/expenses/:id` - Actualizar gasto
- `DELETE /api/expenses/:id` - Eliminar gasto

**Nota**: Todas las rutas de Projects y Expenses requieren autenticación (header `Authorization: Bearer <token>`)

## Primer Uso

1. Registrar el primer admin:
```bash
POST /api/auth/register
{
  "email": "admin@muros.com",
  "password": "tu_password",
  "nombre": "Admin"
}
```

2. Usar el token recibido en todas las peticiones siguientes.

