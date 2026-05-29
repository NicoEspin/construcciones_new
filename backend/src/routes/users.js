import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import { uploadAvatar } from '../config/upload.js';
import { 
  getUsers, 
  getUserById, 
  updateUserRole, 
  deleteUser,
  getMyProfile,
  updateMyProfile,
  updateMyPassword,
  confirmEmailChange,
  uploadAvatar as uploadAvatarController,
  deleteAvatar
} from '../controllers/userController.js';

const router = express.Router();

/**
 * Rutas de Usuarios
 * 
 * Endpoints públicos (solo autenticación):
 * GET /api/users/profile/me - Obtener perfil propio
 * PUT /api/users/profile/me - Actualizar perfil propio
 * PUT /api/users/profile/me/password - Cambiar contraseña propia
 * 
 * Endpoints de admin (requieren autenticación + admin):
 * GET /api/users - Listar todos los usuarios
 * GET /api/users/:id - Obtener un usuario por ID
 * PATCH /api/users/:id/role - Actualizar rol de un usuario
 * DELETE /api/users/:id - Eliminar un usuario
 */

// Rutas de perfil propio (solo autenticación, sin requireAdmin)
router.get('/profile/me', authenticate, getMyProfile);
router.put('/profile/me', authenticate, updateMyProfile);
router.put('/profile/me/password', authenticate, updateMyPassword);
router.post('/profile/me/avatar', authenticate, uploadAvatar.single('avatar'), uploadAvatarController);
router.delete('/profile/me/avatar', authenticate, deleteAvatar);
router.get('/profile/confirm-email', confirmEmailChange);

// Rutas de administración (requieren autenticación + admin)
router.use(authenticate);
router.use(requireAdmin);

router.get('/', getUsers);
router.get('/:id', getUserById);
router.patch('/:id/role', updateUserRole);
router.delete('/:id', deleteUser);

export default router;

