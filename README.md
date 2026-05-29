# MUROS - Sistema de Control de Gastos

Sistema interno para control de gastos por obra y gastos generales de MUROS Construcción y Negocios.

## 📋 Descripción

MVP enfocado en permitir al dueño de la empresa cargar gastos desde el celular, asociarlos a obras y visualizar totales y comparaciones simples.

**NO es un ERP completo ni un sistema contable.**

## 🏗️ Estructura del Proyecto

```
SOFTWARE_BACKEND_M/
├── backend/              # API REST (Node.js + Express + MongoDB)
│   ├── src/
│   │   ├── config/      # Configuraciones (DB)
│   │   ├── models/      # Modelos MongoDB
│   │   ├── controllers/ # Lógica de negocio
│   │   ├── routes/      # Endpoints REST
│   │   ├── middleware/  # Autenticación
│   │   ├── app.js       # Config Express
│   │   └── server.js    # Entry point
│   └── package.json
└── frontend/            # Next.js App Router (próximamente)
```

## 🛠️ Tecnologías

- **Backend**: Node.js + Express
- **Base de datos**: MongoDB (NoSQL)
- **Autenticación**: JWT
- **Frontend**: Next.js (App Router) - mobile-first (próximamente)

## 🚀 Inicio Rápido

### Backend

1. Instalar dependencias:
```bash
cd backend
npm install
```

2. Configurar variables de entorno:
```bash
# Copiar env.example.txt a .env y editar valores
cp env.example.txt .env
```

3. Asegurarse de que MongoDB esté corriendo

4. Iniciar servidor:
```bash
npm run dev
```

El servidor estará disponible en `http://localhost:3001`

## 📚 Documentación

- [Backend README](./backend/README.md) - Documentación completa del backend

## ✅ Estado del Proyecto

### ✅ Completado
- [x] Estructura de carpetas
- [x] Backend base (Express + MongoDB)
- [x] Modelos de datos (User, Project, Expense)
- [x] Autenticación JWT
- [x] Endpoints REST para obras y gastos
- [x] Dashboard stats endpoint

### 🔄 Próximos Pasos
- [ ] Frontend con Next.js
- [ ] UI mobile-first
- [ ] Integración completa

## 👤 Usuarios

- **Admin**: Dueño de la empresa (único usuario por ahora)

## 📝 Funcionalidades MVP

1. ✅ Login simple (email + password)
2. ✅ Gestión de obras (crear, listar, activa/finalizada)
3. ✅ Gestión de gastos (cargar desde celular, asociar a obra, comprobante opcional)
4. ✅ Dashboard (totales generales, por obra, por tipo)

