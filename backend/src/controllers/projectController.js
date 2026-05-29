import Project from '../models/Project.js';
import Expense from '../models/Expense.js';

/**
 * Controlador de Obras (Projects)
 * 
 * Decisiones técnicas:
 * - CRUD completo con validaciones
 * - Filtros por estado
 * - Ordenamiento por fecha de creación
 */

// Obtener todas las obras
export const getProjects = async (req, res) => {
  try {
    const { estado, search, page = 1, limit = 20 } = req.query;
    
    // Construir filtro
    const filter = {};
    if (estado && ['activa', 'finalizada', 'pausada'].includes(estado)) {
      filter.estado = estado;
    }
    
    // Búsqueda en nombre, cliente o dirección
    if (search) {
      filter.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { cliente: { $regex: search, $options: 'i' } },
        { direccion: { $regex: search, $options: 'i' } }
      ];
    }

    // Paginación
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Obtener total para paginación
    const total = await Project.countDocuments(filter);

    const projects = await Project.find(filter)
      .populate('creadoPor', 'email nombre apellido')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    res.json({
      success: true,
      data: projects,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    console.error('Error al obtener obras:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener obras',
      error: error.message
    });
  }
};

// Obtener una obra por ID
export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findById(id)
      .populate('creadoPor', 'email nombre apellido');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Obra no encontrada'
      });
    }

    res.json({
      success: true,
      data: project
    });

  } catch (error) {
    console.error('Error al obtener obra:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener obra',
      error: error.message
    });
  }
};

// Crear nueva obra
export const createProject = async (req, res) => {
  try {
    const { nombre, cliente, direccion, estado, budgetTotal, estimatedCost, currency } = req.body;
    const currentUser = req.user;

    // Validación básica
    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'El nombre de la obra es requerido'
      });
    }

    // Validar estado
    const validStates = ['activa', 'finalizada', 'pausada'];
    const finalEstado = estado && validStates.includes(estado) ? estado : 'activa';

    // Validar moneda si se proporciona
    const validCurrencies = ['ARS', 'USD'];
    const finalCurrency = currency && validCurrencies.includes(currency) ? currency : null;

    // Validar números (deben ser positivos si se proporcionan)
    const finalBudgetTotal = budgetTotal !== undefined && budgetTotal !== null && budgetTotal >= 0 ? parseFloat(budgetTotal) : null;
    const finalEstimatedCost = estimatedCost !== undefined && estimatedCost !== null && estimatedCost >= 0 ? parseFloat(estimatedCost) : null;

    const project = await Project.create({
      nombre: nombre.trim(),
      cliente: cliente?.trim() || '',
      direccion: direccion?.trim() || '',
      estado: finalEstado,
      budgetTotal: finalBudgetTotal,
      estimatedCost: finalEstimatedCost,
      currency: finalCurrency,
      creadoPor: currentUser._id
    });

    res.status(201).json({
      success: true,
      message: 'Obra creada exitosamente',
      data: project
    });

  } catch (error) {
    console.error('Error al crear obra:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear obra',
      error: error.message
    });
  }
};

// Actualizar obra
// Los usuarios comunes solo pueden editar obras que ellos crearon
// Los admins pueden editar cualquier obra
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, cliente, direccion, estado, budgetTotal, estimatedCost, currency } = req.body;
    const currentUser = req.user;

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Obra no encontrada'
      });
    }

    // Verificar permisos: solo el creador o un admin pueden editar
    // Si la obra no tiene creador (obras antiguas), solo admins pueden editar
    const isAdmin = currentUser.role === 'admin';
    const hasCreator = project.creadoPor && project.creadoPor.toString;
    const isCreator = hasCreator && project.creadoPor.toString() === currentUser._id.toString();

    if (!isCreator && !isAdmin) {
      // Si no tiene creador, permitir edición solo a admins
      if (!hasCreator) {
        if (!isAdmin) {
          return res.status(403).json({
            success: false,
            message: 'Acceso denegado. Solo los administradores pueden editar obras sin creador asignado.'
          });
        }
      } else {
        return res.status(403).json({
          success: false,
          message: 'Acceso denegado. Solo puedes editar las obras que creaste.'
        });
      }
    }

    // Actualizar campos
    if (nombre !== undefined) project.nombre = nombre.trim();
    if (cliente !== undefined) project.cliente = cliente.trim();
    if (direccion !== undefined) project.direccion = direccion.trim();
    if (estado !== undefined && ['activa', 'finalizada', 'pausada'].includes(estado)) {
      project.estado = estado;
    }
    
    // Actualizar campos financieros opcionales
    if (budgetTotal !== undefined) {
      project.budgetTotal = budgetTotal !== null && budgetTotal !== '' && budgetTotal >= 0 ? parseFloat(budgetTotal) : null;
    }
    if (estimatedCost !== undefined) {
      project.estimatedCost = estimatedCost !== null && estimatedCost !== '' && estimatedCost >= 0 ? parseFloat(estimatedCost) : null;
    }
    if (currency !== undefined) {
      const validCurrencies = ['ARS', 'USD'];
      project.currency = currency && validCurrencies.includes(currency) ? currency : null;
    }

    // Si la obra no tenía creador, asignar al usuario actual
    if (!hasCreator) {
      project.creadoPor = currentUser._id;
    }

    await project.save();

    // Populate creador para la respuesta
    await project.populate('creadoPor', 'email nombre apellido');

    res.json({
      success: true,
      message: 'Obra actualizada exitosamente',
      data: project
    });

  } catch (error) {
    console.error('Error al actualizar obra:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar obra',
      error: error.message
    });
  }
};

// Eliminar obra
// Solo admins pueden eliminar obras
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    // Verificar que el usuario sea admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Solo los administradores pueden eliminar obras.'
      });
    }

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Obra no encontrada'
      });
    }

    res.json({
      success: true,
      message: 'Obra eliminada exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar obra:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar obra',
      error: error.message
    });
  }
};

// Obtener resumen financiero de una obra
// Endpoint genérico y reutilizable para cualquier tipo de proyecto
export const getFinancialSummary = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener la obra
    const project = await Project.findById(id).lean();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Obra no encontrada'
      });
    }

    // Calcular gasto real acumulado por moneda (sin conversión)
    const expensesByCurrency = await Expense.aggregate([
      { $match: { obraId: project._id } },
      {
        $group: {
          _id: '$moneda',
          total: { $sum: '$monto' },
          count: { $sum: 1 }
        }
      }
    ]);

    // Convertir a objeto más fácil de usar (totales originales por moneda)
    const totalExpensesARS = expensesByCurrency.find(e => e._id === 'ARS')?.total || 0;
    const totalExpensesUSD = expensesByCurrency.find(e => e._id === 'USD')?.total || 0;

    // Calcular gastos en moneda del proyecto usando SOLO los campos convertidos
    const expensesInProjectCurrencyAgg = await Expense.aggregate([
      { $match: { obraId: project._id, montoEnMonedaProyecto: { $ne: null } } },
      {
        $group: {
          _id: null,
          total: { $sum: '$montoEnMonedaProyecto' }
        }
      }
    ]);

    const totalExpensesInProjectCurrency = expensesInProjectCurrencyAgg[0]?.total || 0;

    // Detectar gastos antiguos sin conversión para loguear advertencia (pero NO mezclarlos)
    const missingConversionCount = await Expense.countDocuments({
      obraId: project._id,
      $or: [{ montoEnMonedaProyecto: null }, { montoEnMonedaProyecto: { $exists: false } }]
    });

    if (missingConversionCount > 0 && process.env.NODE_ENV !== 'production') {
      console.warn(
        `[FINANCIAL SUMMARY] Obra ${project._id} tiene ${missingConversionCount} gastos sin montoEnMonedaProyecto. ` +
        'Se excluyen de actualExpenses para evitar mezclar monedas.'
      );
    }

    // Obtener moneda principal de la obra (o inferirla del presupuesto/estimación)
    const projectCurrency = project.currency || 
      (project.budgetTotal !== null ? (project.budgetTotal > 10000 ? 'ARS' : 'USD') : null) ||
      (totalExpensesARS > totalExpensesUSD ? 'ARS' : 'USD') ||
      'ARS'; // Default a ARS

    // Usar la moneda principal para los cálculos
    const budgetTotal = project.budgetTotal || null;
    const estimatedCost = project.estimatedCost || null;
    const actualExpenses = totalExpensesInProjectCurrency;

    // Calcular diferencias y resultado
    const differenceVsEstimated = estimatedCost !== null ? actualExpenses - estimatedCost : null;
    const expectedResult = budgetTotal !== null ? budgetTotal - actualExpenses : null;

    // Determinar estado/riesgo
    let status = 'empty'; // empty, positive, warning, danger
    let statusMessage = null;

    if (budgetTotal === null && estimatedCost === null) {
      status = 'empty';
      statusMessage = 'Aún no definido';
    } else if (estimatedCost !== null) {
      if (actualExpenses > estimatedCost) {
        status = 'danger';
        statusMessage = 'Excedido';
      } else if (actualExpenses >= estimatedCost * 0.9) {
        status = 'warning';
        statusMessage = 'En riesgo';
      } else {
        status = 'positive';
        statusMessage = 'Bajo control';
      }
    } else if (budgetTotal !== null) {
      if (actualExpenses > budgetTotal) {
        status = 'danger';
        statusMessage = 'Excedido';
      } else if (actualExpenses >= budgetTotal * 0.9) {
        status = 'warning';
        statusMessage = 'En riesgo';
      } else {
        status = 'positive';
        statusMessage = 'Bajo control';
      }
    }

    // Construir respuesta
    const summary = {
      projectId: project._id.toString(),
      projectName: project.nombre,
      currency: projectCurrency,
      
      // Valores base
      budgetTotal,
      estimatedCost,
      actualExpenses,
      
      // Desglose por moneda
      expensesByCurrency: {
        ARS: totalExpensesARS,
        USD: totalExpensesUSD
      },
      
      // Cálculos
      differenceVsEstimated,
      expectedResult,
      
      // Estado y alertas
      status,
      statusMessage,
      
      // Metadatos
      hasBudget: budgetTotal !== null,
      hasEstimation: estimatedCost !== null,
      hasExpenses: actualExpenses > 0
    };

    res.json({
      success: true,
      data: summary
    });

  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('Error al obtener resumen financiero:', error);
    }
    res.status(500).json({
      success: false,
      message: 'Error al obtener resumen financiero',
      error: process.env.NODE_ENV !== 'production' ? error.message : undefined
    });
  }
};

