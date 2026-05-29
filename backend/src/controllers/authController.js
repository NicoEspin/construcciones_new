import User from '../models/User.js';
import Invitation from '../models/Invitation.js';
import RefreshToken from '../models/RefreshToken.js';
import { SystemSettings } from '../models/Settings.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { sendPasswordResetEmail } from '../config/email.js';

/**
 * Controlador de Autenticación
 * 
 * Decisiones técnicas:
 * - Login simple con email/password
 * - JWT con expiración de 7 días
 * - Respuestas consistentes con success/message
 */

// Generar JWT
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Log: Request recibida
    console.log(`[LOGIN] Request recibida - Email: ${email?.toLowerCase() || 'N/A'}, IP: ${req.ip || req.headers['x-forwarded-for'] || 'unknown'}`);

    // Validaciones básicas
    if (!email || !password) {
      console.log(`[LOGIN] Validación fallida - Faltan email o password`);
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos'
      });
    }

    // Buscar usuario
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log(`[LOGIN] Usuario NO encontrado - Email: ${email.toLowerCase()}`);
      return res.status(401).json({
        success: false,
        message: 'Email no registrado. Verifica tu correo electrónico.'
      });
    }

    console.log(`[LOGIN] Usuario encontrado - ID: ${user._id}, Email: ${user.email}`);

    // Verificar password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      console.log(`[LOGIN] Password incorrecta - Email: ${email.toLowerCase()}`);
      return res.status(401).json({
        success: false,
        message: 'Contraseña incorrecta. Verifica tu contraseña.'
      });
    }

    // Registrar último inicio de sesión
    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    // Generar access token (JWT)
    const token = generateToken(user._id);
    console.log(`[LOGIN] Access token generado - UserID: ${user._id}, Token length: ${token.length}`);

    // ETAPA 3: Generar y guardar refresh token
    const refreshTokenValue = RefreshToken.generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 días desde ahora

    try {
      // Guardar refresh token en BD
      const refreshToken = await RefreshToken.create({
        token: refreshTokenValue,
        userId: user._id,
        expiresAt
      });
      console.log(`[LOGIN] Refresh token guardado en BD - TokenID: ${refreshToken._id}, ExpiresAt: ${expiresAt.toISOString()}`);
    } catch (error) {
      console.error(`[LOGIN] Error al guardar refresh token:`, error);
      // Continuar con el login aunque falle el guardado (no crítico)
    }

    // ETAPA 3: Setear refresh token en cookie HTTP-only
    const cookieOptions = {
      path: '/',
      secure: process.env.NODE_ENV === 'production', // true en producción (HTTPS), false en desarrollo
      sameSite: 'lax', // Permite cookies en requests cross-site (necesario para IP local)
      httpOnly: true, // true para seguridad (no accesible desde JavaScript)
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 días en milisegundos
    };

    // Setear refresh token en cookie
    res.cookie('refreshToken', refreshTokenValue, cookieOptions);
    console.log(`[LOGIN] Refresh token seteado en cookie - httpOnly=true, sameSite=lax, maxAge=30días`);

    // Limpiar cookie de prueba antigua (si existe)
    res.clearCookie('testCookie', { path: '/' });
    console.log(`[LOGIN] Cookie de prueba (testCookie) eliminada`);

    console.log(`[LOGIN] Login exitoso - Enviando respuesta`);
    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          nombre: user.nombre,
          apellido: user.apellido,
          role: user.role || 'user', // Incluir role en la respuesta
          avatarUrl: user.avatarUrl ? (user.avatarUrl.startsWith('http') ? user.avatarUrl : `${req.protocol || 'http'}://${req.get('host') || 'localhost:3001'}${user.avatarUrl}`) : null
        }
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error al iniciar sesión',
      error: error.message
    });
  }
};

/**
 * Registrar admin
 * 
 * PROTECCIÓN: Requiere código de invitación en producción
 * - En desarrollo: código opcional (si está configurado, se requiere)
 * - En producción: código obligatorio
 */
export const register = async (req, res) => {
  try {
    const { email, password, nombre, apellido, invitationToken } = req.body;

    // Log: Request recibida
    console.log(`[REGISTER] Request recibida - Email: ${email?.toLowerCase() || 'N/A'}, IP: ${req.ip || req.headers['x-forwarded-for'] || 'unknown'}`);

    // Validaciones básicas
    if (!email || !password) {
      console.log(`[REGISTER] Validación fallida - Faltan email o password`);
      return res.status(400).json({
        success: false,
        message: 'Email y contraseña son requeridos'
      });
    }

    // Validar formato de email antes de consultar BD
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Email inválido. Verifica el formato (ej: usuario@ejemplo.com)'
      });
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres'
      });
    }

    // Verificar si es el primer usuario (no requiere invitación)
    const userCount = await User.countDocuments();
    const isFirstUser = userCount === 0;

    let invitation = null;

    // Leer configuración: ¿se requiere código de invitación?
    let systemSettings = await SystemSettings.findOne().lean();
    const requireInvitationCode = systemSettings?.requireInvitationCode !== false;

    // Si NO es el primer usuario y la configuración exige invitación, requiere token
    if (!isFirstUser && requireInvitationCode) {
      if (!invitationToken) {
        return res.status(400).json({
          success: false,
          message: 'Token de invitación requerido. Debes tener una invitación válida para registrarte.'
        });
      }

      // Validar token de invitación
      invitation = await Invitation.validateToken(invitationToken);

      if (!invitation) {
        return res.status(403).json({
          success: false,
          message: 'Token de invitación inválido o expirado. Solicita una nueva invitación.'
        });
      }

      // Verificar que el email coincida con el de la invitación
      if (invitation.email.toLowerCase() !== email.toLowerCase()) {
        return res.status(400).json({
          success: false,
          message: 'El email no coincide con el de la invitación'
        });
      }
    }

    // Verificar si ya existe usuario
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Este email ya está registrado. Intenta iniciar sesión.'
      });
    }

    // Crear usuario
    let user;
    try {
      const userData = {
        email: email.toLowerCase(),
        password,
        nombre: nombre || (invitation?.nombre || ''),
        apellido: apellido || '',
        role: isFirstUser ? 'admin' : 'user' // Primer usuario = admin, resto = user
      };

      // Si NO es el primer usuario, agregar referencia a quien invitó
      if (!isFirstUser && invitation) {
        userData.invitadoPor = invitation.invitadoPor._id;
      }

      user = await User.create(userData);
    } catch (error) {
      // Capturar errores de validación de Mongoose
      if (error.name === 'ValidationError') {
        const firstError = Object.values(error.errors)[0];
        return res.status(400).json({
          success: false,
          message: firstError?.message || 'Error de validación'
        });
      }
      // Error de duplicado (aunque ya lo verificamos, por si acaso)
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'Este email ya está registrado. Intenta iniciar sesión.'
        });
      }
      throw error;
    }

    // Marcar invitación como aceptada (solo si no es el primer usuario)
    if (!isFirstUser && invitation) {
      await invitation.markAsAccepted();
    }

    // Generar token
    const token = generateToken(user._id);
    console.log(`[REGISTER] Token generado - UserID: ${user._id}, Token length: ${token.length}`);

    console.log(`[REGISTER] Registro exitoso - Enviando respuesta`);
    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          nombre: user.nombre,
          apellido: user.apellido,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error al registrar usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Verificar si hay usuarios en el sistema y si se requiere código de invitación
 * Endpoint público para que el frontend sepa si puede permitir registro sin token
 */
export const checkUsers = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const systemSettings = await SystemSettings.findOne().lean();
    const requireInvitationCode = systemSettings?.requireInvitationCode !== false;
    res.json({
      success: true,
      data: {
        hasUsers: userCount > 0,
        userCount,
        requireInvitationCode
      }
    });
  } catch (error) {
    console.error('Error al verificar usuarios:', error);
    res.status(500).json({
      success: false,
      message: 'Error al verificar usuarios'
    });
  }
};

/**
 * Solicitar recuperación de contraseña
 * 
 * Flujo:
 * 1. Usuario ingresa su email
 * 2. Se genera un token único y temporal (1 hora)
 * 3. Se guarda en la BD con fecha de expiración
 * 4. Se devuelve el token (en producción se enviaría por email)
 * 
 * Para producción: integrar con servicio de email (SendGrid, Nodemailer, etc.)
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'El email es requerido'
      });
    }

    // Buscar usuario
    const user = await User.findOne({ email: email.toLowerCase() });
    
    // Por seguridad, siempre devolvemos éxito aunque el email no exista
    // Esto previene enumeración de usuarios
    if (!user) {
      return res.json({
        success: true,
        message: 'Si el email existe, recibirás un enlace para recuperar tu contraseña'
      });
    }

    // Generar token único
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Guardar token y expiración (1 hora)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hora
    await user.save({ validateBeforeSave: false });

    // Enviar email de recuperación (dev: consola, prod: email real)
    const emailResult = await sendPasswordResetEmail(email, resetToken);

    // Respuesta según ambiente
    const isDevelopment = process.env.NODE_ENV !== 'production';
    
    if (isDevelopment) {
      // En desarrollo, también devolvemos el link para testing
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
      res.json({
        success: true,
        message: 'Si el email existe, recibirás un enlace para recuperar tu contraseña',
        resetToken, // Solo en desarrollo
        resetUrl    // Solo en desarrollo
      });
    } else {
      // En producción, solo confirmamos (por seguridad)
      res.json({
        success: emailResult.success,
        message: 'Si el email existe, recibirás un enlace para recuperar tu contraseña'
      });
    }

  } catch (error) {
    console.error('Error en forgotPassword:', error);
    res.status(500).json({
      success: false,
      message: 'Error al procesar la solicitud',
      error: error.message
    });
  }
};

/**
 * Resetear contraseña con token
 * 
 * Flujo:
 * 1. Usuario recibe link con token
 * 2. Ingresa nueva contraseña
 * 3. Se valida el token y expiración
 * 4. Se actualiza la contraseña
 * 5. Se eliminan los campos de reset
 */
export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: 'Token y nueva contraseña son requeridos'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'La contraseña debe tener al menos 6 caracteres'
      });
    }

    // Hashear el token recibido para comparar
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Buscar usuario con token válido y no expirado
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token inválido o expirado. Solicita un nuevo enlace de recuperación.'
      });
    }

    // Actualizar contraseña
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente. Ya puedes iniciar sesión.'
    });

  } catch (error) {
    console.error('Error en resetPassword:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar la contraseña',
      error: error.message
    });
  }
};

/**
 * Refrescar access token usando refresh token
 * 
 * Flujo:
 * 1. Leer refresh token de cookie
 * 2. Buscar en BD y validar (no expirado, no revocado)
 * 3. Generar nuevo access token
 * 4. Opcional: rotar refresh token (por seguridad)
 */
export const refreshToken = async (req, res) => {
  try {
    // Obtener refresh token de cookie
    const refreshTokenValue = req.cookies?.refreshToken;

    if (!refreshTokenValue) {
      console.log(`[REFRESH] No se encontró refresh token en cookies`);
      return res.status(401).json({
        success: false,
        message: 'Refresh token no encontrado'
      });
    }

    console.log(`[REFRESH] Request recibida - Token: ${refreshTokenValue.substring(0, 8)}...`);

    // Buscar refresh token en BD
    const refreshTokenDoc = await RefreshToken.findOne({ token: refreshTokenValue })
      .populate('userId', 'email nombre apellido role avatarUrl');

    if (!refreshTokenDoc) {
      console.log(`[REFRESH] Refresh token no encontrado en BD`);
      return res.status(401).json({
        success: false,
        message: 'Refresh token inválido'
      });
    }

    // Validar que el token no esté revocado y no esté expirado
    if (!refreshTokenDoc.isValid()) {
      console.log(`[REFRESH] Refresh token inválido - Revoked: ${refreshTokenDoc.revokedAt}, ExpiresAt: ${refreshTokenDoc.expiresAt}`);
      return res.status(401).json({
        success: false,
        message: 'Refresh token expirado o revocado'
      });
    }

    // Verificar que el usuario aún existe
    if (!refreshTokenDoc.userId) {
      console.log(`[REFRESH] Usuario asociado al token no existe`);
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    console.log(`[REFRESH] Refresh token válido - UserID: ${refreshTokenDoc.userId._id}`);

    // Generar nuevo access token
    const newAccessToken = generateToken(refreshTokenDoc.userId._id);
    console.log(`[REFRESH] Nuevo access token generado - Token length: ${newAccessToken.length}`);

    // Construir URL completa del avatar si existe (similar a getMyProfile)
    let avatarUrl = refreshTokenDoc.userId.avatarUrl || null;
    if (avatarUrl && !avatarUrl.startsWith('http')) {
      const protocol = req.protocol || 'http';
      const host = req.get('host') || 'localhost:3001';
      avatarUrl = `${protocol}://${host}${avatarUrl}`;
    }

    // Responder con nuevo access token
    res.json({
      success: true,
      message: 'Token refrescado exitosamente',
      data: {
        token: newAccessToken,
        user: {
          id: refreshTokenDoc.userId._id,
          email: refreshTokenDoc.userId.email,
          nombre: refreshTokenDoc.userId.nombre,
          apellido: refreshTokenDoc.userId.apellido,
          role: refreshTokenDoc.userId.role || 'user',
          avatarUrl: avatarUrl
        }
      }
    });

  } catch (error) {
    console.error('Error en refreshToken:', error);
    res.status(500).json({
      success: false,
      message: 'Error al refrescar token',
      error: error.message
    });
  }
};

/**
 * Logout - Revocar refresh token
 * 
 * Flujo:
 * 1. Leer refresh token de cookie
 * 2. Revocar en BD (marcar como revocado)
 * 3. Limpiar cookie
 * 4. Responder éxito
 */
export const logout = async (req, res) => {
  try {
    // Obtener refresh token de cookie
    const refreshTokenValue = req.cookies?.refreshToken;

    if (refreshTokenValue) {
      console.log(`[LOGOUT] Request recibida - Token: ${refreshTokenValue.substring(0, 8)}...`);

      // Buscar y revocar refresh token en BD
      const refreshTokenDoc = await RefreshToken.findOne({ token: refreshTokenValue });

      if (refreshTokenDoc) {
        await refreshTokenDoc.revoke();
        console.log(`[LOGOUT] Refresh token revocado en BD - TokenID: ${refreshTokenDoc._id}`);
      } else {
        console.log(`[LOGOUT] Refresh token no encontrado en BD (puede estar ya revocado)`);
      }
    } else {
      console.log(`[LOGOUT] No se encontró refresh token en cookies`);
    }

    // Limpiar cookie de refresh token
    res.clearCookie('refreshToken', {
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'lax'
    });

    console.log(`[LOGOUT] Cookie de refresh token eliminada`);
    console.log(`[LOGOUT] Logout exitoso`);

    res.json({
      success: true,
      message: 'Logout exitoso'
    });

  } catch (error) {
    console.error('Error en logout:', error);
    // Aún así limpiar la cookie aunque falle la revocación en BD
    res.clearCookie('refreshToken', {
      path: '/',
      httpOnly: true,
      sameSite: 'lax'
    });
    res.json({
      success: true,
      message: 'Logout exitoso'
    });
  }
};

