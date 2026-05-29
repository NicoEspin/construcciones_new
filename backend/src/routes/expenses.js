import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getDashboardStats,
  getRecentExpenses,
  getUsdArsRateController
} from '../controllers/expenseController.js';
import { uploadReceipt } from '../config/upload.js';

const router = express.Router();

/**
 * Rutas de Gastos (Expenses)
 * 
 * Todas las rutas requieren autenticación
 * 
 * Endpoints:
 * GET    /api/expenses - Listar gastos (query: ?obraId=xxx&tipo=material&fechaDesde=...&fechaHasta=...)
 * GET    /api/expenses/stats - Estadísticas para dashboard
 * GET    /api/expenses/:id - Obtener un gasto
 * POST   /api/expenses - Crear nuevo gasto (acepta multipart/form-data con campo 'comprobante')
 * PUT    /api/expenses/:id - Actualizar gasto (acepta multipart/form-data con campo 'comprobante')
 * DELETE /api/expenses/:id - Eliminar gasto
 */

// Todas las rutas requieren autenticación
router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/recent', getRecentExpenses);
router.get('/fx/usd-ars', getUsdArsRateController);
router.get('/', getExpenses);
router.get('/:id', getExpenseById);
router.post('/', uploadReceipt.single('comprobante'), createExpense);
router.put('/:id', uploadReceipt.single('comprobante'), updateExpense);
router.delete('/:id', deleteExpense);

export default router;

