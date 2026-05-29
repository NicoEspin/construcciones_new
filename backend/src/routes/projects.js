import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  getFinancialSummary
} from '../controllers/projectController.js';

const router = express.Router();

/**
 * Rutas de Obras (Projects)
 * 
 * Todas las rutas requieren autenticación
 * 
 * Endpoints:
 * GET    /api/projects - Listar todas las obras (query: ?estado=activa)
 * GET    /api/projects/:id - Obtener una obra
 * POST   /api/projects - Crear nueva obra
 * PUT    /api/projects/:id - Actualizar obra
 * DELETE /api/projects/:id - Eliminar obra
 */

// Todas las rutas requieren autenticación
router.use(authenticate);

router.get('/', getProjects);
router.get('/:id/financial-summary', getFinancialSummary);
router.get('/:id', getProjectById);
router.post('/', createProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

export default router;

