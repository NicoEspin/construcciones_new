import mongoose from 'mongoose';

/**
 * Modelo de Obra (Project)
 * 
 * Decisiones técnicas:
 * - Estado como enum para consistencia
 * - Campos opcionales según requerimientos
 * - Índice en estado para consultas rápidas
 */
const projectSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre de la obra es requerido'],
    trim: true
  },
  cliente: {
    type: String,
    trim: true,
    default: ''
  },
  direccion: {
    type: String,
    trim: true,
    default: ''
  },
  estado: {
    type: String,
    enum: ['activa', 'finalizada', 'pausada'],
    default: 'activa',
    required: true
  },
  // Campos financieros opcionales (genéricos y reutilizables)
  budgetTotal: {
    type: Number,
    default: null,
    min: 0
  },
  estimatedCost: {
    type: Number,
    default: null,
    min: 0
  },
  currency: {
    type: String,
    enum: ['ARS', 'USD'],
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
projectSchema.index({ estado: 1 });
projectSchema.index({ createdAt: -1 });

const Project = mongoose.model('Project', projectSchema);

export default Project;

