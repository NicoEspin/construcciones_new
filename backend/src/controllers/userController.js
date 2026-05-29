import User from '../models/User.js';
import crypto from 'crypto';
import { sendEmailChangeConfirmationEmail } from '../config/email.js';
import fs from 'fs';
import path from 'path';

// Helper para construir URL completa del avatar
const getAvatarUrl = (avatarUrl, req) => {
  if (!avatarUrl) return null;
  if (avatarUrl.startsWith('http')) return avatarUrl; // Ya es URL completa
  
  // Construir URL completa desde la request
  const protocol = req.protocol || 'http';
  const host = req.get('host') || 'localhost:3001';
  return `${protocol}://${host}${avatarUrl}`;
};

/**
 * Listar todos los usuarios
 * Solo admins pueden ver la lista completa
 */
export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email')
      .sort({ createdAt: -1 }); // Más recientes primero

    // Transformar _id a id para el frontend
    const usersWithId = users.map(user => {
      const userObj = user.toObject();
      userObj.id = userObj._id.toString();
      delete userObj._id;
      if (userObj.invitadoPor && userObj.invitadoPor._id) {
        userObj.invitadoPor.id = userObj.invitadoPor._id.toString();
        delete userObj.invitadoPor._id;
      }
      return userObj;
    });

    res.json({
      success: true,
      data: usersWithId
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Obtener un usuario por ID
 * Solo admins pueden ver detalles de otros usuarios
 */
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Actualizar rol de un usuario
 * Solo admins pueden cambiar roles
 * Un admin no puede quitarse su propio rol de admin (debe haber al menos un admin)
 */
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const currentUser = req.user; // Admin que hace el cambio

    // Validar que el ID esté presente
    if (!id || id === 'undefined') {
      return res.status(400).json({
        success: false,
        message: 'ID de usuario requerido'
      });
    }

    // Validar que el rol sea válido
    if (!role || !['admin', 'user'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Rol inválido. Debe ser "admin" o "user"'
      });
    }

    // Buscar el usuario a modificar
    const userToUpdate = await User.findById(id);
    if (!userToUpdate) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Proteger el primer admin (elrikiido@gmail.com) - no se puede cambiar su rol ni eliminarlo
    if (userToUpdate.email === 'elrikiido@gmail.com') {
      if (role === 'user') {
        return res.status(400).json({
          success: false,
          message: 'No se puede cambiar el rol del administrador principal del sistema'
        });
      }
      // Si ya es admin, permitir mantener el rol (aunque no debería cambiar)
    }

    // Prevenir que un admin se quite su propio rol de admin
    if (userToUpdate._id.toString() === currentUser._id.toString() && role === 'user') {
      return res.status(400).json({
        success: false,
        message: 'No puedes quitarte tu propio rol de administrador'
      });
    }

    // Si se está quitando el rol de admin, verificar que quede al menos un admin
    if (userToUpdate.role === 'admin' && role === 'user') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'No se puede quitar el rol de administrador. Debe haber al menos un administrador en el sistema'
        });
      }
    }

    // Actualizar el rol
    userToUpdate.role = role;
    await userToUpdate.save();

    // Obtener usuario actualizado sin password
    const updatedUser = await User.findById(id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email');

    // Transformar _id a id para el frontend
    const userObj = updatedUser.toObject();
    userObj.id = userObj._id.toString();
    delete userObj._id;
    if (userObj.invitadoPor && userObj.invitadoPor._id) {
      userObj.invitadoPor.id = userObj.invitadoPor._id.toString();
      delete userObj.invitadoPor._id;
    }

    res.json({
      success: true,
      message: `Rol de usuario actualizado a ${role}`,
      data: userObj
    });
  } catch (error) {
    console.error('Error al actualizar rol de usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar rol de usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Eliminar un usuario
 * Solo admins pueden eliminar usuarios
 * Un admin no puede eliminarse a sí mismo
 * No se puede eliminar el último admin
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user; // Admin que hace el cambio

    // Validar que el ID esté presente
    if (!id || id === 'undefined') {
      return res.status(400).json({
        success: false,
        message: 'ID de usuario requerido'
      });
    }

    // Buscar el usuario a eliminar
    const userToDelete = await User.findById(id);
    if (!userToDelete) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Proteger el primer admin (elrikiido@gmail.com)
    if (userToDelete.email === 'elrikiido@gmail.com') {
      return res.status(400).json({
        success: false,
        message: 'No se puede eliminar el administrador principal del sistema'
      });
    }

    // Prevenir que un admin se elimine a sí mismo
    if (userToDelete._id.toString() === currentUser._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'No puedes eliminarte a ti mismo'
      });
    }

    // Si es admin, verificar que quede al menos un admin
    if (userToDelete.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'No se puede eliminar el último administrador del sistema'
        });
      }
    }

    // Eliminar usuario
    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Obtener perfil propio del usuario autenticado
 * Cualquier usuario autenticado puede ver su propio perfil
 */
export const getMyProfile = async (req, res) => {
  try {
    const currentUser = req.user;

    const user = await User.findById(currentUser._id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const userObj = user.toObject();
    // Construir URL completa del avatar si existe
    if (userObj.avatarUrl) {
      userObj.avatarUrl = getAvatarUrl(userObj.avatarUrl, req);
    }

    res.json({
      success: true,
      data: userObj
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error al obtener perfil:', error);
    }
    res.status(500).json({
      success: false,
      message: 'Error al obtener perfil',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};

/**
 * Actualizar perfil propio del usuario autenticado
 * Permite actualizar: nombre, apellido, email (con confirmación)
 * NO permite cambiar password (usar endpoint separado)
 * NO permite cambiar avatarUrl directamente (usar endpoints uploadAvatar/deleteAvatar)
 */
export const updateMyProfile = async (req, res) => {
  try {
    const currentUser = req.user;
    const { nombre, apellido, email } = req.body;

    const user = await User.findById(currentUser._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    const originalEmail = user.email;

    // Actualizar campos permitidos
    if (nombre !== undefined) {
      user.nombre = nombre.trim();
    }
    if (apellido !== undefined) {
      user.apellido = apellido.trim();
    }
    if (email !== undefined && email !== user.email) {
      // Validar formato de email
      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Email inválido'
        });
      }

      const newEmailLower = email.toLowerCase().trim();

      // Verificar que el nuevo email no esté en uso
      const existingUser = await User.findOne({ email: newEmailLower });
      if (existingUser && existingUser._id.toString() !== user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Este email ya está en uso'
        });
      }

      // Verificar que no haya un cambio de email pendiente
      if (user.pendingEmail && user.pendingEmail === newEmailLower) {
        return res.status(400).json({
          success: false,
          message: 'Ya hay un cambio de email pendiente para esta dirección. Revisa tu correo para confirmar.'
        });
      }

      // Generar token de confirmación
      const emailChangeToken = crypto.randomBytes(32).toString('hex');
      const emailChangeExpires = new Date();
      emailChangeExpires.setHours(emailChangeExpires.getHours() + 24); // Expira en 24 horas

      // Guardar email pendiente y token
      user.pendingEmail = newEmailLower;
      user.emailChangeToken = emailChangeToken;
      user.emailChangeExpires = emailChangeExpires;

      // Enviar email de confirmación
      const emailResult = await sendEmailChangeConfirmationEmail(
        user.email,
        newEmailLower,
        emailChangeToken
      );

      if (!emailResult.success && process.env.NODE_ENV === 'production') {
        // En producción, si falla el email, no guardar el cambio pendiente
        return res.status(500).json({
          success: false,
          message: 'Error al enviar email de confirmación. Intenta nuevamente.'
        });
      }
    }

    await user.save();

    // Obtener usuario actualizado sin password
    const updatedUser = await User.findById(user._id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email');

    const userObj = updatedUser.toObject();
    // Construir URL completa del avatar si existe
    if (userObj.avatarUrl) {
      userObj.avatarUrl = getAvatarUrl(userObj.avatarUrl, req);
    }

    const emailChanged = email !== undefined && email !== originalEmail;

    res.json({
      success: true,
      message: emailChanged 
        ? 'Se ha enviado un email de confirmación a tu nuevo correo. Por favor, revisa tu bandeja de entrada para completar el cambio.'
        : 'Perfil actualizado exitosamente',
      data: userObj
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error al actualizar perfil:', error);
    }
    res.status(500).json({
      success: false,
      message: 'Error al actualizar perfil',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};

/**
 * Cambiar contraseña del usuario autenticado
 * Requiere: currentPassword (para verificar) y newPassword
 */
export const updateMyPassword = async (req, res) => {
  try {
    const currentUser = req.user;
    const { currentPassword, newPassword } = req.body;

    // Validaciones
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere la contraseña actual y la nueva contraseña'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La nueva contraseña debe tener al menos 6 caracteres'
      });
    }

    const user = await User.findById(currentUser._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Verificar contraseña actual
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Contraseña actual incorrecta'
      });
    }

    // Actualizar contraseña (el pre-save hook la hasheará automáticamente)
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente'
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error al actualizar contraseña:', error);
    }
    res.status(500).json({
      success: false,
      message: 'Error al actualizar contraseña',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};

/**
 * Confirmar cambio de email
 * El usuario hace clic en el enlace del email y se confirma el cambio
 */
export const confirmEmailChange = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token de confirmación requerido'
      });
    }

    const user = await User.findOne({
      emailChangeToken: token,
      emailChangeExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token inválido o expirado'
      });
    }

    if (!user.pendingEmail) {
      return res.status(400).json({
        success: false,
        message: 'No hay cambio de email pendiente'
      });
    }

    // Verificar que el nuevo email no esté en uso
    const existingUser = await User.findOne({ email: user.pendingEmail });
    if (existingUser && existingUser._id.toString() !== user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Este email ya está en uso'
      });
    }

    // Actualizar email
    const oldEmail = user.email;
    user.email = user.pendingEmail;
    user.pendingEmail = null;
    user.emailChangeToken = null;
    user.emailChangeExpires = null;

    await user.save();

    // Obtener usuario actualizado sin password
    const updatedUser = await User.findById(user._id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email');

    const userObj = updatedUser.toObject();
    // Construir URL completa del avatar si existe
    if (userObj.avatarUrl) {
      userObj.avatarUrl = getAvatarUrl(userObj.avatarUrl, req);
    }

    res.json({
      success: true,
      message: 'Email actualizado exitosamente',
      data: userObj
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error al confirmar cambio de email:', error);
    }
    res.status(500).json({
      success: false,
      message: 'Error al confirmar cambio de email',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};

/**
 * Subir avatar del usuario autenticado
 */
export const uploadAvatar = async (req, res) => {
  try {
    const currentUser = req.user;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No se proporcionó ninguna imagen'
      });
    }

    const user = await User.findById(currentUser._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Si ya tiene un avatar, eliminar el archivo anterior
    if (user.avatarUrl && user.avatarUrl.startsWith('/uploads/avatars/')) {
      const oldAvatarPath = path.join(process.cwd(), user.avatarUrl);
      if (fs.existsSync(oldAvatarPath)) {
        try {
          fs.unlinkSync(oldAvatarPath);
        } catch (err) {
          // Ignorar error si el archivo no existe
        }
      }
    }

    // Guardar ruta del nuevo avatar
    user.avatarUrl = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    // Obtener usuario actualizado sin password
    const updatedUser = await User.findById(user._id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email');

    const userObj = updatedUser.toObject();
    // Construir URL completa del avatar
    if (userObj.avatarUrl) {
      userObj.avatarUrl = getAvatarUrl(userObj.avatarUrl, req);
    }

    res.json({
      success: true,
      message: 'Avatar actualizado exitosamente',
      data: userObj
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error al subir avatar:', error);
    }
    res.status(500).json({
      success: false,
      message: 'Error al subir avatar',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};

/**
 * Eliminar avatar del usuario autenticado
 */
export const deleteAvatar = async (req, res) => {
  try {
    const currentUser = req.user;

    const user = await User.findById(currentUser._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // Si tiene avatar, eliminar el archivo
    if (user.avatarUrl && user.avatarUrl.startsWith('/uploads/avatars/')) {
      const avatarPath = path.join(process.cwd(), user.avatarUrl);
      if (fs.existsSync(avatarPath)) {
        try {
          fs.unlinkSync(avatarPath);
        } catch (err) {
          // Ignorar error si el archivo no existe
        }
      }
    }

    // Eliminar referencia al avatar
    user.avatarUrl = null;
    await user.save();

    // Obtener usuario actualizado sin password
    const updatedUser = await User.findById(user._id)
      .select('-password -resetPasswordToken -resetPasswordExpires')
      .populate('invitadoPor', 'nombre apellido email');

    const userObj = updatedUser.toObject();
    // Construir URL completa del avatar si existe (será null)
    if (userObj.avatarUrl) {
      userObj.avatarUrl = getAvatarUrl(userObj.avatarUrl, req);
    }

    res.json({
      success: true,
      message: 'Avatar eliminado exitosamente',
      data: userObj
    });
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error al eliminar avatar:', error);
    }
    res.status(500).json({
      success: false,
      message: 'Error al eliminar avatar',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};


