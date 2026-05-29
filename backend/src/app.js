import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Importar rutas
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import expenseRoutes from './routes/expenses.js';
import reportRoutes from './routes/reports.js';
import invitationRoutes from './routes/invitations.js';
import userRoutes from './routes/users.js';
import notificationRoutes from './routes/notifications.js';
import taskRoutes from './routes/tasks.js';
import inventoryRoutes from './routes/inventory.js';
import settingsRoutes from './routes/settings.js';

// Cargar variables de entorno
dotenv.config();

/**
 * Configuración de Express
 * 
 * Decisiones técnicas:
 * - CORS configurado para desarrollo (ajustar en producción)
 * - Body parser para JSON
 * - Rutas organizadas por recurso
 * - Manejo centralizado de errores
 */
const app = express();

// Resolver ruta base para servir archivos estáticos
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración de CORS
// - Desarrollo: localhost/127.0.0.1 y red local con cualquier puerto (Next puede usar 3001, 3002…)
// - Producción: FRONTEND_URL + CORS_ALLOWED_ORIGINS (coma-separado)
const corsOptions = {
  origin: (origin, callback) => {
    // Permitir requests sin origin (Postman, curl, etc.)
    if (!origin) {
      return callback(null, true);
    }

    const isDev = process.env.NODE_ENV !== 'production';

    const extraOrigins = (process.env.CORS_ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:3000$/,
      /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:3000$/,
      /^http:\/\/172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}:3000$/,
      ...extraOrigins
    ];

    // En desarrollo, no bloquear por puerto (evita "No permitido por CORS" si Next usa otro puerto)
    if (isDev) {
      allowedOrigins.push(
        /^http:\/\/localhost:\d+$/,
        /^http:\/\/127\.0\.0\.1:\d+$/,
        /^https:\/\/localhost:\d+$/,
        /^https:\/\/127\.0\.0\.1:\d+$/,
        /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:\d+$/,
        /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:\d+$/,
        /^http:\/\/172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}:\d+$/
      );
    }

    const isAllowed = allowedOrigins.some((allowed) => {
      if (typeof allowed === 'string') {
        return origin === allowed;
      }
      if (allowed instanceof RegExp) {
        return allowed.test(origin);
      }
      return false;
    });

    if (isAllowed) {
      callback(null, true);
    } else {
      console.warn(`[CORS] Origin bloqueado: ${origin}`);
      callback(new Error('No permitido por CORS'));
    }
  },
  credentials: true
};

// Middleware
app.use(cors(corsOptions));

// Log de requests entrantes (solo en desarrollo)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.path} desde ${req.ip || req.headers['x-forwarded-for'] || 'unknown'}`);
    if (req.headers.origin) {
      console.log(`[CORS] Origin: ${req.headers.origin}`);
    }
    // Log de cookies recibidas (solo para debug)
    if (req.cookies && Object.keys(req.cookies).length > 0) {
      console.log(`[COOKIES] Cookies recibidas: ${JSON.stringify(req.cookies)}`);
    }
    next();
  });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Middleware para parsear cookies

// Servir archivos estáticos (comprobantes)
// Los comprobantes se podrán acceder vía: /uploads/receipts/archivo.jpg
// __dirname = backend/src  -> backend/uploads
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API funcionando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/invitations', invitationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/settings', settingsRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

export default app;

