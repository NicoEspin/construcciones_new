import mongoose from 'mongoose';

/**
 * Modelo de Configuraciones
 * 
 * Dos tipos de configuraciones:
 * 1. UserSettings: Configuraciones por usuario (uno por usuario)
 * 2. SystemSettings: Configuraciones globales del sistema (una sola instancia)
 */

/**
 * Schema para configuraciones de usuario
 * Cada usuario tiene su propia configuración
 */
const userSettingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  dateFormat: {
    type: String,
    enum: ['24hs', '12hs'],
    default: '24hs'
  },
  language: {
    type: String,
    enum: ['es', 'en'],
    default: 'es'
  },
  emailNotifications: {
    type: Boolean,
    default: true
  },
  pushNotifications: {
    type: Boolean,
    default: false
  },
  theme: {
    type: String,
    enum: ['dark', 'light'],
    default: 'dark'
  }
}, {
  timestamps: true
});

/**
 * Schema para configuraciones del sistema
 * Solo existe una instancia (singleton)
 */
const systemSettingsSchema = new mongoose.Schema({
  // Configuraciones de inventario
  inventoryLowStockThreshold: {
    type: Number,
    default: 10,
    min: 1
  },
  inventoryAlertsEnabled: {
    type: Boolean,
    default: true
  },
  // Configuraciones de reportes
  defaultReportFormat: {
    type: String,
    enum: ['pdf', 'csv'],
    default: 'pdf'
  },
  includeLogoInReports: {
    type: Boolean,
    default: true
  },
  // Configuraciones de invitaciones
  requireInvitationCode: {
    type: Boolean,
    default: true
  },
  // Configuraciones generales
  defaultCurrency: {
    type: String,
    enum: ['ARS', 'USD'],
    default: 'ARS'
  }
}, {
  timestamps: true
});

// Índices
userSettingsSchema.index({ userId: 1 });

// Crear modelos
const UserSettings = mongoose.model('UserSettings', userSettingsSchema);
const SystemSettings = mongoose.model('SystemSettings', systemSettingsSchema);

export { UserSettings, SystemSettings };
