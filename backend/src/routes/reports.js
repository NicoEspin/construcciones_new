import express from 'express';
import { generateGeneralReport, generateProjectReport, generateInventoryReport } from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Las rutas de exportación (PDF/CSV) requieren rol de admin
// Los usuarios comunes pueden ver reportes en pantalla pero no exportarlos
router.get('/general', requireAdmin, generateGeneralReport);
router.get('/project/:obraId', requireAdmin, generateProjectReport);
router.get('/inventory', requireAdmin, generateInventoryReport);

export default router;

