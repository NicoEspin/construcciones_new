import mongoose from 'mongoose';

/**
 * Modelo de Gasto (Expense)
 * 
 * Decisiones técnicas:
 * - obraId como referencia opcional (null = gasto general)
 * - Tipo como enum para consistencia de datos
 * - Fecha con default a hoy
 * - Comprobante como URL (se guardará en uploads/)
 */
const expenseSchema = new mongoose.Schema({
  fecha: {
    type: Date,
    required: true,
    default: Date.now
  },
  monto: {
    type: Number,
    required: [true, 'El monto es requerido'],
    min: [0, 'El monto no puede ser negativo']
  },
  moneda: {
    type: String,
    enum: ['ARS', 'USD'],
    required: [true, 'La moneda es requerida'],
    default: 'ARS'
  },
  tipo: {
    type: String,
    enum: [
      'material',
      'mano de obra',
      'flete',
      'comida',
      'servicios',
      'alquileres',
      'sueldos',
      'gastos fijos',
      'programas',
      'mantenimiento',
      'combustible',
      'herramientas',
      'seguros',
      'impuestos',
      'otros'
    ],
    required: [true, 'El tipo de gasto es requerido']
  },
  obraId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null // null = gasto general
  },
  proveedor: {
    type: String,
    trim: true,
    default: ''
  },
  comentario: {
    type: String,
    trim: true,
    required: [true, 'El comentario es requerido']
  },
  comprobanteUrl: {
    type: String,
    default: null
  },
  // Moneda base del proyecto al momento de cargar el gasto
  monedaProyecto: {
    type: String,
    enum: ['ARS', 'USD'],
    default: null
  },
  // Monto equivalente en la moneda del proyecto (usando tasa de cambio del momento)
  montoEnMonedaProyecto: {
    type: Number,
    default: null,
    min: [0, 'El monto convertido no puede ser negativo']
  },
  // Tasa de cambio ARS/USD usada al momento de cargar el gasto (ARS por 1 USD)
  tasaCambioUsdArs: {
    type: Number,
    default: null,
    min: [0, 'La tasa de cambio debe ser mayor o igual a 0']
  },
  // Fuente de la tasa de cambio (ej: dolarapi-oficial)
  fxSource: {
    type: String,
    default: null,
    trim: true
  },
  creadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Índices para consultas frecuentes
expenseSchema.index({ obraId: 1, fecha: -1 });
expenseSchema.index({ tipo: 1 });
expenseSchema.index({ fecha: -1 });

const Expense = mongoose.model('Expense', expenseSchema);

export default Expense;

