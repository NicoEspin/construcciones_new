import express from 'express';
import { login, register, forgotPassword, resetPassword, checkUsers, refreshToken, logout } from '../controllers/authController.js';

const router = express.Router();

/**
 * Rutas de Autenticación
 * 
 * Endpoints:
 * POST /api/auth/login - Iniciar sesión
 * POST /api/auth/register - Registrar usuario (primer usuario sin token, resto con token)
 * POST /api/auth/forgot-password - Solicitar recuperación de contraseña
 * POST /api/auth/reset-password - Resetear contraseña con token
 * GET /api/auth/check-users - Verificar si hay usuarios (para frontend)
 */
router.get('/check-users', checkUsers);
router.post('/login', login);
router.post('/register', register);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

export default router;
