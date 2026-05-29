import mongoose from 'mongoose';

/**
 * Modelo de Movimiento de Stock
 * 
 * Registra todos los movimientos (entradas, salidas, ajustes) de items del inventario
 */
const stockMovementSchema = new mongoose.Schema({
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InventoryItem',
    required: [true, 'El item es requerido'],
    index: true
  },
  tipo: {
    type: String,
    enum: ['entrada', 'salida', 'ajuste', 'transferencia'],
    required: [true, 'El tipo de movimiento es requerido']
  },
  cantidad: {
    type: Number,
    required: [true, 'La cantidad es requerida']
  },
  motivo: {
    type: String,
    trim: true,
    required: [true, 'El motivo es requerido']
  },
  obraId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null,
    index: true
  },
  precioUnitario: {
    type: Number,
    default: null,
    min: [0, 'El precio no puede ser negativo']
  },
  moneda: {
    type: String,
    enum: ['ARS', 'USD'],
    default: 'ARS'
  },
  comprobanteUrl: {
    type: String,
    default: null
  },
  notas: {
    type: String,
    trim: true,
    default: ''
  },
  realizadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Índices para mejorar performance
stockMovementSchema.index({ itemId: 1, createdAt: -1 });
stockMovementSchema.index({ obraId: 1, createdAt: -1 });
stockMovementSchema.index({ tipo: 1, createdAt: -1 });

const StockMovement = mongoose.model('StockMovement', stockMovementSchema);

export default StockMovement;
