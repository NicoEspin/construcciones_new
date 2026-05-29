import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getTasks,
  getPendingTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleTask
} from '../controllers/taskController.js';

const router = express.Router();

/**
 * Rutas de Tareas (Tasks)
 * 
 * Todas las rutas requieren autenticación
 * 
 * Endpoints:
 * GET    /api/tasks - Listar tareas del usuario (query: ?filter=all|pending|completed)
 * GET    /api/tasks/pending - Obtener tareas pendientes para widget (máximo 5)
 * GET    /api/tasks/:id - Obtener una tarea
 * POST   /api/tasks - Crear nueva tarea
 * PUT    /api/tasks/:id - Actualizar tarea
 * PATCH  /api/tasks/:id/toggle - Marcar como completada/descompletada
 * DELETE /api/tasks/:id - Eliminar tarea
 */

// Todas las rutas requieren autenticación
router.use(authenticate);

router.get('/pending', getPendingTasks);
router.get('/:id', getTaskById);
router.get('/', getTasks);
router.post('/', createTask);
router.put('/:id', updateTask);
router.patch('/:id/toggle', toggleTask);
router.delete('/:id', deleteTask);

export default router;
