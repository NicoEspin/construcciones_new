import Task from '../models/Task.js';

/**
 * Controlador de Tareas (Tasks)
 * 
 * Decisiones técnicas:
 * - CRUD simple y directo
 * - Filtros básicos (todas, pendientes, completadas)
 * - Solo el usuario puede ver/editar sus tareas
 */

// Obtener todas las tareas del usuario
export const getTasks = async (req, res) => {
  try {
    const { filter = 'all', limit } = req.query;
    const currentUser = req.user;

    // Construir filtro base (solo tareas del usuario)
    const query = { createdBy: currentUser._id };

    // Aplicar filtro de estado
    if (filter === 'pending') {
      query.completed = false;
    } else if (filter === 'completed') {
      query.completed = true;
    }
    // Si filter === 'all', no agregamos nada más

    // Ordenar: pendientes primero, luego por fecha de vencimiento (más próximas primero)
    let sortOptions = {};
    if (filter === 'all' || filter === 'pending') {
      // Pendientes primero, luego completadas
      sortOptions = { completed: 1, dueDate: 1, createdAt: -1 };
    } else {
      // Solo completadas: más recientes primero
      sortOptions = { updatedAt: -1 };
    }

    const tasks = await Task.find(query)
      .populate('relatedProject', 'nombre')
      .sort(sortOptions)
      .limit(limit ? parseInt(limit) : undefined)
      .lean();

    res.json({
      success: true,
      data: tasks
    });

  } catch (error) {
    console.error('Error al obtener tareas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener tareas',
      error: error.message
    });
  }
};

// Obtener tareas pendientes para el widget (máximo 5)
export const getPendingTasks = async (req, res) => {
  try {
    const currentUser = req.user;

    const tasks = await Task.find({
      createdBy: currentUser._id,
      completed: false
    })
      .populate('relatedProject', 'nombre')
      .sort({ dueDate: 1, createdAt: -1 }) // Más próximas primero
      .limit(5)
      .lean();

    res.json({
      success: true,
      data: tasks
    });

  } catch (error) {
    console.error('Error al obtener tareas pendientes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener tareas pendientes',
      error: error.message
    });
  }
};

// Obtener una tarea por ID
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    const task = await Task.findOne({
      _id: id,
      createdBy: currentUser._id
    })
      .populate('relatedProject', 'nombre')
      .lean();

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    res.json({
      success: true,
      data: task
    });

  } catch (error) {
    console.error('Error al obtener tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener tarea',
      error: error.message
    });
  }
};

// Crear nueva tarea
export const createTask = async (req, res) => {
  try {
    const { title, dueDate, relatedProject } = req.body;
    const currentUser = req.user;

    // Validación básica
    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'El título de la tarea es requerido'
      });
    }

    // Validar fecha si se proporciona
    let parsedDueDate = null;
    if (dueDate) {
      parsedDueDate = new Date(dueDate);
      if (isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'La fecha de vencimiento no es válida'
        });
      }
    }

    // Validar obra si se proporciona
    let parsedRelatedProject = null;
    if (relatedProject && relatedProject !== '') {
      parsedRelatedProject = relatedProject;
    }

    const task = await Task.create({
      title: title.trim(),
      dueDate: parsedDueDate,
      relatedProject: parsedRelatedProject,
      createdBy: currentUser._id,
      completed: false
    });

    // Populate para la respuesta
    await task.populate('relatedProject', 'nombre');

    res.status(201).json({
      success: true,
      message: 'Tarea creada exitosamente',
      data: task
    });

  } catch (error) {
    console.error('Error al crear tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear tarea',
      error: error.message
    });
  }
};

// Actualizar tarea
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed, dueDate, relatedProject } = req.body;
    const currentUser = req.user;

    const task = await Task.findOne({
      _id: id,
      createdBy: currentUser._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    // Actualizar campos
    if (title !== undefined) {
      if (!title || title.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'El título de la tarea no puede estar vacío'
        });
      }
      task.title = title.trim();
    }

    if (completed !== undefined) {
      task.completed = completed === true || completed === 'true';
    }

    if (dueDate !== undefined) {
      if (dueDate === null || dueDate === '') {
        task.dueDate = null;
      } else {
        const parsedDate = new Date(dueDate);
        if (isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: 'La fecha de vencimiento no es válida'
          });
        }
        task.dueDate = parsedDate;
      }
    }

    if (relatedProject !== undefined) {
      if (relatedProject === null || relatedProject === '') {
        task.relatedProject = null;
      } else {
        task.relatedProject = relatedProject;
      }
    }

    await task.save();

    // Populate para la respuesta
    await task.populate('relatedProject', 'nombre');

    res.json({
      success: true,
      message: 'Tarea actualizada exitosamente',
      data: task
    });

  } catch (error) {
    console.error('Error al actualizar tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar tarea',
      error: error.message
    });
  }
};

// Eliminar tarea
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    const task = await Task.findOneAndDelete({
      _id: id,
      createdBy: currentUser._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Tarea eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar tarea',
      error: error.message
    });
  }
};

// Marcar tarea como completada/descompletada (endpoint rápido)
export const toggleTask = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    const task = await Task.findOne({
      _id: id,
      createdBy: currentUser._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Tarea no encontrada'
      });
    }

    task.completed = !task.completed;
    await task.save();

    await task.populate('relatedProject', 'nombre');

    res.json({
      success: true,
      message: task.completed ? 'Tarea marcada como completada' : 'Tarea marcada como pendiente',
      data: task
    });

  } catch (error) {
    console.error('Error al cambiar estado de tarea:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cambiar estado de tarea',
      error: error.message
    });
  }
};
