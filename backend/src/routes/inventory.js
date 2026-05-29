import express from 'express';
import {
  getInventoryItems,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getItemMovements,
  createStockMovement,
  getLowStockItems,
  getInventoryStats
} from '../controllers/inventoryController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Rutas de items
router.get('/', getInventoryItems);
router.get('/stats', getInventoryStats);
router.get('/low-stock', getLowStockItems);
router.get('/:id', getInventoryItem);
router.post('/', createInventoryItem);
router.put('/:id', updateInventoryItem);
router.delete('/:id', deleteInventoryItem);

// Rutas de movimientos
router.get('/:id/movements', getItemMovements);
router.post('/:id/movements', createStockMovement);

export default router;
