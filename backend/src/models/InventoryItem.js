import mongoose from 'mongoose';

/**
 * Modelo de Item de Inventario
 * 
 * Representa un artículo/material/herramienta en el inventario de la empresa
 */
const inventoryItemSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre del item es requerido'],
    trim: true,
    index: true
  },
  descripcion: {
    type: String,
    trim: true,
    default: ''
  },
  categoria: {
    type: String,
    enum: ['material', 'herramienta', 'equipo', 'insumo', 'otro'],
    required: [true, 'La categoría es requerida'],
    default: 'otro',
    index: true
  },
  unidad: {
    type: String,
    enum: ['unidad', 'kg', 'm', 'm2', 'm3', 'litro', 'otro'],
    required: [true, 'La unidad es requerida'],
    default: 'unidad'
  },
  stockActual: {
    type: Number,
    required: true,
    default: 0,
    min: [0, 'El stock no puede ser negativo']
  },
  stockMinimo: {
    type: Number,
    default: 0,
    min: [0, 'El stock mínimo no puede ser negativo']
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
  ubicacion: {
    type: String,
    trim: true,
    default: ''
  },
  proveedor: {
    type: String,
    trim: true,
    default: ''
  },
  fechaUltimaCompra: {
    type: Date,
    default: null
  },
  fechaUltimoUso: {
    type: Date,
    default: null
  },
  obraAsociada: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null,
    index: true
  },
  estado: {
    type: String,
    enum: ['disponible', 'en_uso', 'mantenimiento', 'baja'],
    default: 'disponible',
    index: true
  },
  imagenUrl: {
    type: String,
    default: null
  },
  creadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Índices para mejorar performance en consultas
inventoryItemSchema.index({ categoria: 1, estado: 1 });
inventoryItemSchema.index({ nombre: 'text', descripcion: 'text' }); // Búsqueda por texto
inventoryItemSchema.index({ createdAt: -1 });

const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);

export default InventoryItem;
