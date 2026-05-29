import express from 'express';
import {
  sendInvitation,
  listInvitations,
  revokeInvitation,
  deleteInvitation,
  validateInvitationToken
} from '../controllers/invitationController.js';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';

const router = express.Router();

// Validar token de invitación (público, para el frontend)
router.get('/validate', validateInvitationToken);

// Todas las demás rutas requieren autenticación y ser admin
router.use(authenticate);
router.use(requireAdmin);

// Enviar invitación
router.post('/', sendInvitation);

// Listar invitaciones
router.get('/', listInvitations);

// Revocar invitación (solo pendientes)
router.patch('/:id/revoke', revokeInvitation);

// Eliminar invitación (solo revocadas o expiradas)
router.delete('/:id', deleteInvitation);

export default router;

