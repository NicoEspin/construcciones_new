import User from '../models/User.js';

/**
 * Middleware para verificar que el usuario es admin
 * Debe usarse después del middleware authenticate
 */
export const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'No autenticado'
      });
    }

    // req.user ya viene completo del middleware authenticate
    // Solo verificar el rol
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Se requieren permisos de administrador.'
      });
    }

    next();
  } catch (error) {
    console.error('Error en middleware requireAdmin:', error);
    res.status(500).json({
      success: false,
      message: 'Error al verificar permisos'
    });
  }
};

