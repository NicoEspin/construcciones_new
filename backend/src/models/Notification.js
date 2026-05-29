import mongoose from 'mongoose';

/**
 * Modelo de Notificación
 * 
 * Sistema de notificaciones para eventos importantes del sistema:
 * - Gastos creados
 * - Reportes generados
 * - Invitaciones aceptadas
 * - Cambios importantes en obras
 */
const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  tipo: {
    type: String,
    enum: [
      'gasto_creado',
      'gasto_importante',
      'reporte_generado',
      'invitacion_aceptada',
      'obra_actualizada',
      'presupuesto_alerta',
      'sistema'
    ],
    required: true,
    index: true
  },
  titulo: {
    type: String,
    required: true,
    trim: true
  },
  mensaje: {
    type: String,
    required: true,
    trim: true
  },
  leida: {
    type: Boolean,
    default: false,
    index: true
  },
  leidaAt: {
    type: Date,
    default: null
  },
  // Datos adicionales para enlaces o acciones
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Índices para consultas frecuentes
notificationSchema.index({ userId: 1, leida: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, tipo: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
