import mongoose from 'mongoose';
import crypto from 'crypto';

/**
 * Modelo de Refresh Token
 * 
 * Decisiones técnicas:
 * - Token único generado con crypto (más seguro que JWT para refresh)
 * - Asociado a un usuario específico
 * - TTL index para auto-eliminar tokens expirados
 * - Permite revocar tokens individualmente
 */
const refreshTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 } // TTL index para auto-eliminar expirados
  },
  revokedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Crea createdAt y updatedAt automáticamente
});

// Método estático para generar un token único
refreshTokenSchema.statics.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

// Método de instancia para verificar si el token está válido
refreshTokenSchema.methods.isValid = function() {
  return !this.revokedAt && this.expiresAt > new Date();
};

// Método de instancia para revocar el token
refreshTokenSchema.methods.revoke = async function() {
  this.revokedAt = new Date();
  await this.save();
};

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);

export default RefreshToken;

