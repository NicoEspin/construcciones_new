import mongoose from 'mongoose';
import crypto from 'crypto';

/**
 * Modelo de Invitación
 * 
 * Sistema profesional de invitaciones por email:
 * - Token único y seguro generado con crypto
 * - Expiración configurable (default: 7 días)
 * - Estado: pending, accepted, expired, revoked
 * - Trazabilidad: quién invitó a quién
 */
const invitationSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'El email es requerido'],
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email inválido'],
    index: true
  },
  token: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  tokenHash: {
    type: String,
    required: true,
    index: true
  },
  invitadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  estado: {
    type: String,
    enum: ['pending', 'accepted', 'expired', 'revoked'],
    default: 'pending',
    index: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 } // TTL index para auto-eliminar expiradas
  },
  acceptedAt: {
    type: Date,
    default: null
  },
  revokedAt: {
    type: Date,
    default: null
  },
  nombre: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

// Generar token seguro antes de validar (se ejecuta antes de la validación)
invitationSchema.pre('validate', async function(next) {
  // Solo generar si es un documento nuevo y no tiene token
  if (this.isNew && !this.token) {
    try {
      // Generar token único y seguro (32 bytes = 64 caracteres hex)
      const token = crypto.randomBytes(32).toString('hex');
      this.token = token;
      
      // Hash del token para almacenamiento seguro
      this.tokenHash = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
      
      // Establecer expiración (7 días por defecto)
      if (!this.expiresAt) {
        const days = 7;
        this.expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      }
    } catch (error) {
      return next(error);
    }
  }
  next();
});

// Método estático para validar token
invitationSchema.statics.validateToken = async function(token) {
  const tokenHash = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
  
  const invitation = await this.findOne({
    tokenHash,
    estado: 'pending',
    expiresAt: { $gt: new Date() }
  }).populate('invitadoPor', 'email nombre');
  
  return invitation;
};

// Método para marcar como aceptada
invitationSchema.methods.markAsAccepted = function() {
  this.estado = 'accepted';
  this.acceptedAt = new Date();
  return this.save();
};

// Método para revocar
invitationSchema.methods.revoke = function() {
  this.estado = 'revoked';
  this.revokedAt = new Date();
  return this.save();
};

// Índices para performance
invitationSchema.index({ email: 1, estado: 1 });
// expiresAt ya tiene índice TTL definido en el campo (línea 47), no duplicar

const Invitation = mongoose.model('Invitation', invitationSchema);

export default Invitation;

