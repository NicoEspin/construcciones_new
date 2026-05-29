import Invitation from '../models/Invitation.js';
import User from '../models/User.js';
import { sendInvitationEmail } from '../config/email.js';
import crypto from 'crypto';

/**
 * Enviar invitación por email
 * Solo admins pueden enviar invitaciones
 */
export const sendInvitation = async (req, res) => {
  try {
    const { email, nombre } = req.body;
    const invitadoPor = req.user._id;

    // Validaciones
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'El email es requerido'
      });
    }

    // Validar formato de email
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email inválido. Verifica el formato'
      });
    }

    // Verificar que el usuario no esté ya registrado
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Este email ya está registrado en el sistema'
      });
    }

    // Verificar que no haya una invitación pendiente para este email
    const existingInvitation = await Invitation.findOne({
      email: email.toLowerCase(),
      estado: 'pending',
      expiresAt: { $gt: new Date() }
    });

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        message: 'Ya existe una invitación pendiente para este email'
      });
    }

    // Crear invitación (el token se genera automáticamente en el pre-save)
    const invitation = new Invitation({
      email: email.toLowerCase(),
      nombre: nombre || '',
      invitadoPor
    });

    await invitation.save();

    // Enviar email de invitación
    const emailResult = await sendInvitationEmail(
      invitation.email,
      invitation.token,
      invitation.nombre || invitation.email.split('@')[0],
      req.user.nombre || req.user.email
    );

    if (!emailResult.success && process.env.NODE_ENV === 'production') {
      // En producción, si falla el email, eliminar la invitación
      await invitation.deleteOne();
      return res.status(500).json({
        success: false,
        message: 'Error al enviar el email de invitación'
      });
    }

    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const link = `${baseUrl}/register?token=${invitation.token}`;

    res.status(201).json({
      success: true,
      message: 'Invitación enviada exitosamente',
      data: {
        invitation: {
          id: invitation._id,
          email: invitation.email,
          expiresAt: invitation.expiresAt,
          estado: invitation.estado
        },
        token: invitation.token,
        link
      }
    });
  } catch (error) {
    console.error('Error al enviar invitación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al enviar invitación',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Listar invitaciones
 * Solo admins pueden ver invitaciones
 */
export const listInvitations = async (req, res) => {
  try {
    const { estado, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (estado) {
      query.estado = estado;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [invitations, total] = await Promise.all([
      Invitation.find(query)
        .populate('invitadoPor', 'email nombre')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Invitation.countDocuments(query)
    ]);

    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    res.json({
      success: true,
      data: {
        invitations: invitations.map(inv => {
          const item = {
            id: inv._id,
            email: inv.email,
            nombre: inv.nombre,
            estado: inv.estado,
            invitadoPor: inv.invitadoPor ? {
              email: inv.invitadoPor.email,
              nombre: inv.invitadoPor.nombre
            } : null,
            expiresAt: inv.expiresAt,
            acceptedAt: inv.acceptedAt,
            createdAt: inv.createdAt
          };
          if (inv.estado === 'pending' && inv.token) {
            item.link = `${baseUrl}/register?token=${inv.token}`;
          }
          return item;
        }),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Error al listar invitaciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error al listar invitaciones'
    });
  }
};

/**
 * Revocar invitación
 * Solo admins pueden revocar invitaciones
 */
export const revokeInvitation = async (req, res) => {
  try {
    const { id } = req.params;

    const invitation = await Invitation.findById(id);
    
    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invitación no encontrada'
      });
    }

    if (invitation.estado !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Solo se pueden revocar invitaciones pendientes'
      });
    }

    await invitation.revoke();

    res.json({
      success: true,
      message: 'Invitación revocada exitosamente'
    });
  } catch (error) {
    console.error('Error al revocar invitación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al revocar invitación'
    });
  }
};

/**
 * Eliminar invitación
 * Solo admins pueden eliminar invitaciones revocadas o expiradas
 */
export const deleteInvitation = async (req, res) => {
  try {
    const { id } = req.params;

    const invitation = await Invitation.findById(id);
    
    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Invitación no encontrada'
      });
    }

    // Solo permitir eliminar invitaciones revocadas o expiradas
    if (invitation.estado === 'pending') {
      return res.status(400).json({
        success: false,
        message: 'No se pueden eliminar invitaciones pendientes. Revócala primero.'
      });
    }

    if (invitation.estado === 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'No se pueden eliminar invitaciones aceptadas'
      });
    }

    await Invitation.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Invitación eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar invitación:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar invitación'
    });
  }
};

/**
 * Validar token de invitación (para el frontend)
 */
export const validateInvitationToken = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token requerido'
      });
    }

    const invitation = await Invitation.validateToken(token);

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: 'Token de invitación inválido o expirado'
      });
    }

    res.json({
      success: true,
      data: {
        email: invitation.email,
        nombre: invitation.nombre,
        invitadoPor: invitation.invitadoPor ? {
          email: invitation.invitadoPor.email,
          nombre: invitation.invitadoPor.nombre
        } : null,
        expiresAt: invitation.expiresAt
      }
    });
  } catch (error) {
    console.error('Error al validar token:', error);
    res.status(500).json({
      success: false,
      message: 'Error al validar token'
    });
  }
};

