import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import {
  getUserSettings,
  updateUserSettings,
  getSystemSettings,
  updateSystemSettings
} from '../controllers/settingsController.js';

const router = express.Router();

/**
 * Rutas de Configuraciones
 * 
 * Endpoints de usuario (solo autenticación):
 * GET /api/settings/user - Obtener configuraciones del usuario autenticado
 * PUT /api/settings/user - Actualizar configuraciones del usuario autenticado
 * 
 * Endpoints de sistema (requieren autenticación + admin):
 * GET /api/settings/system - Obtener configuraciones del sistema
 * PUT /api/settings/system - Actualizar configuraciones del sistema
 */

// Todas las rutas requieren autenticación
router.use(authenticate);

// Rutas de usuario (todos los usuarios autenticados)
router.get('/user', getUserSettings);
router.put('/user', updateUserSettings);

// Rutas de sistema (solo admin)
router.get('/system', requireAdmin, getSystemSettings);
router.put('/system', requireAdmin, updateSystemSettings);

export default router;
