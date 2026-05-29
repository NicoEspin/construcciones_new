import mongoose from 'mongoose';

/**
 * Modelo de Tarea (Task)
 * 
 * Decisiones técnicas:
 * - Simple y operativo (no sobre-ingeniería)
 * - Campos mínimos necesarios
 * - Relación opcional con obra
 * - Fecha de vencimiento opcional
 */
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'El título de la tarea es requerido'],
    trim: true,
    maxlength: [200, 'El título no puede exceder 200 caracteres']
  },
  completed: {
    type: Boolean,
    default: false,
    required: true
  },
  dueDate: {
    type: Date,
    default: null
  },
  relatedProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Índices para mejorar performance
taskSchema.index({ createdBy: 1, completed: 1 });
taskSchema.index({ createdBy: 1, dueDate: 1 });
taskSchema.index({ relatedProject: 1 });

const Task = mongoose.model('Task', taskSchema);

export default Task;
