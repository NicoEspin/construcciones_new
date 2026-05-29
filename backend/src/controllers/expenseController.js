import Expense from '../models/Expense.js';
import Project from '../models/Project.js';
import { notifyExpenseCreated } from '../utils/notifications.js';
import { getUsdArsRate } from '../utils/fx.js';

/**
 * Controlador de Gastos (Expenses)
 * 
 * Decisiones técnicas:
 * - Validación de obraId si se proporciona
 * - Filtros por obra, tipo, rango de fechas
 * - Agregaciones para dashboard
 */

// Helper para construir URL completa del comprobante
const getComprobanteUrl = (comprobanteUrl, req) => {
  if (!comprobanteUrl) return null;
  if (comprobanteUrl.startsWith('http')) return comprobanteUrl; // Ya es URL completa
  
  // Construir URL completa desde la request
  const protocol = req.protocol || 'http';
  const host = req.get('host') || 'localhost:3001';
  return `${protocol}://${host}${comprobanteUrl}`;
};

// Obtener todos los gastos
export const getExpenses = async (req, res) => {
  try {
    const { 
      obraId, 
      tipo, 
      fechaDesde, 
      fechaHasta,
      year,
      month,
      weekOfMonth, // Semana del mes (1-5 aprox)
      search, // Búsqueda en proveedor o comentario
      page = 1,
      limit = 20
    } = req.query;
    
    // Construir filtro
    const filter = {};
    
    if (obraId) {
      if (obraId === 'general') {
        filter.obraId = null;
      } else {
        filter.obraId = obraId;
      }
    }
    
    if (tipo) {
      filter.tipo = tipo;
    }
    
    // Filtro por año, mes y semana del mes (más fácil que fechaDesde/fechaHasta)
    if (year || month || weekOfMonth) {
      const yearValue = parseInt(year) || new Date().getFullYear();
      let startDate;
      let endDate;

      if (month) {
        const monthValue = parseInt(month);
        // Primer día del mes
        startDate = new Date(yearValue, monthValue - 1, 1);
        // Último día del mes
        endDate = new Date(yearValue, monthValue, 0, 23, 59, 59);

        // Si se especifica semana del mes (1 = días 1-7, 2 = 8-14, etc.)
        if (weekOfMonth) {
          const week = parseInt(weekOfMonth);
          const startDay = 1 + (week - 1) * 7;
          const endDay = startDay + 6;

          const weekStart = new Date(yearValue, monthValue - 1, startDay);
          const weekEnd = new Date(yearValue, monthValue - 1, endDay, 23, 59, 59);

          // Ajustar al rango del mes
          if (weekStart > endDate) {
            // Semana fuera del rango del mes, no habrá resultados
            filter.fecha = { $gte: endDate, $lte: endDate };
          } else {
            if (weekStart > startDate) startDate = weekStart;
            if (weekEnd < endDate) endDate = weekEnd;
          }
        }
      } else if (year) {
        // Solo año: todo el año
        startDate = new Date(yearValue, 0, 1);
        endDate = new Date(yearValue, 11, 31, 23, 59, 59);
      }

      if (startDate && endDate) {
        filter.fecha = { $gte: startDate, $lte: endDate };
      }
    } else if (fechaDesde || fechaHasta) {
      filter.fecha = {};
      if (fechaDesde) filter.fecha.$gte = new Date(fechaDesde);
      if (fechaHasta) filter.fecha.$lte = new Date(fechaHasta);
    }
    
    // Búsqueda en proveedor o comentario
    if (search) {
      filter.$or = [
        { proveedor: { $regex: search, $options: 'i' } },
        { comentario: { $regex: search, $options: 'i' } }
      ];
    }

    // Paginación
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Obtener total para paginación
    const total = await Expense.countDocuments(filter);

    const expenses = await Expense.find(filter)
      .populate('obraId', 'nombre estado')
      .populate('creadoPor', 'email nombre apellido')
      .sort({ fecha: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Agregar URL completa a comprobantes
    const expensesWithFullUrl = expenses.map(expense => ({
      ...expense,
      comprobanteUrl: getComprobanteUrl(expense.comprobanteUrl, req)
    }));

    res.json({
      success: true,
      data: expensesWithFullUrl,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });

  } catch (error) {
    console.error('Error al obtener gastos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener gastos',
      error: error.message
    });
  }
};

// Obtener un gasto por ID
export const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findById(id)
      .populate('obraId', 'nombre estado')
      .populate('creadoPor', 'email nombre apellido');

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto no encontrado'
      });
    }

    // Convertir a objeto y agregar URL completa
    const expenseObj = expense.toObject();
    expenseObj.comprobanteUrl = getComprobanteUrl(expenseObj.comprobanteUrl, req);

    res.json({
      success: true,
      data: expenseObj
    });

  } catch (error) {
    console.error('Error al obtener gasto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener gasto',
      error: error.message
    });
  }
};

// Helper para parsear fecha sin problemas de timezone
// Recibe "YYYY-MM-DD" y retorna Date en zona horaria local
const parseLocalDate = (dateString) => {
  if (!dateString) return new Date();
  
  // Si viene como "YYYY-MM-DD", parsear manualmente para evitar timezone issues
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Mes es 0-indexed
    const day = parseInt(parts[2], 10);
    return new Date(year, month, day);
  }
  
  // Fallback a Date normal
  return new Date(dateString);
};

// Helper para calcular monto equivalente en la moneda del proyecto
// Devuelve { monedaProyecto, montoEnMonedaProyecto, tasaCambioUsdArs, fxSource }
const computeProjectCurrencyData = async ({ project, monto, moneda }) => {
  // Si no hay proyecto asociado o el proyecto no tiene moneda definida,
  // usamos la misma moneda del gasto y no hacemos conversión.
  if (!project || !project.currency) {
    return {
      monedaProyecto: moneda,
      montoEnMonedaProyecto: parseFloat(monto),
      tasaCambioUsdArs: null
    };
  }

  const projectCurrency = project.currency; // 'ARS' | 'USD'
  const amount = parseFloat(monto);

  // Misma moneda: no hay conversión
  if (projectCurrency === moneda) {
    return {
      monedaProyecto: projectCurrency,
      montoEnMonedaProyecto: amount,
      tasaCambioUsdArs: null
    };
  }

  // Monedas distintas: necesitamos tasa USD/ARS
  const { rate: usdArsRate, source } = await getUsdArsRate(); // ARS por 1 USD

  let convertedAmount = amount;

  // Casos:
  // - Proyecto en USD, gasto en ARS → ARS -> USD (monto / rate)
  // - Proyecto en ARS, gasto en USD → USD -> ARS (monto * rate)
  if (projectCurrency === 'USD' && moneda === 'ARS') {
    convertedAmount = amount / usdArsRate;
  } else if (projectCurrency === 'ARS' && moneda === 'USD') {
    convertedAmount = amount * usdArsRate;
  } else {
    // Cualquier otro caso inesperado: no convertir
    convertedAmount = amount;
  }

  return {
    monedaProyecto: projectCurrency,
    montoEnMonedaProyecto: convertedAmount,
    tasaCambioUsdArs: usdArsRate,
    fxSource: source
  };
};

// Crear nuevo gasto
export const createExpense = async (req, res) => {
  try {
    const { fecha, monto, moneda, tipo, obraId, proveedor, comentario, comprobanteUrl } = req.body;

    // Validaciones básicas
    if (!monto || monto <= 0) {
      return res.status(400).json({
        success: false,
        message: 'El monto es requerido y debe ser mayor a 0'
      });
    }

    // Validar moneda
    const validCurrencies = ['ARS', 'USD'];
    const finalMoneda = moneda || 'ARS'; // Default a ARS si no se proporciona
    if (!validCurrencies.includes(finalMoneda)) {
      return res.status(400).json({
        success: false,
        message: 'Moneda inválida. Debe ser ARS o USD'
      });
    }

    // Validar tipo de gasto (Mongoose también valida el enum, pero esto da mejor mensaje de error)
    const validTypes = [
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
    ];
    
    if (!tipo || !validTypes.includes(tipo)) {
      return res.status(400).json({
        success: false,
        message: 'Tipo de gasto inválido'
      });
    }

    // Validar obra si se proporciona
    let project = null;
    if (obraId && obraId !== 'general') {
      project = await Project.findById(obraId);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Obra no encontrada'
        });
      }
    }

    // Determinar URL de comprobante
    // Prioridad:
    // 1) Archivo subido (req.file)
    // 2) URL enviada por body (comprobanteUrl)
    let finalComprobanteUrl = null;
    if (req.file) {
      // Guardar ruta relativa, se convertirá a URL completa al leer
      finalComprobanteUrl = `/uploads/receipts/${req.file.filename}`;
    } else if (comprobanteUrl) {
      finalComprobanteUrl = comprobanteUrl;
    }

    // Calcular datos en moneda del proyecto (si aplica)
    const {
      monedaProyecto,
      montoEnMonedaProyecto,
      tasaCambioUsdArs,
      fxSource
    } = await computeProjectCurrencyData({
      project,
      monto,
      moneda: finalMoneda
    });

    const expense = await Expense.create({
      fecha: parseLocalDate(fecha),
      monto: parseFloat(monto),
      moneda: finalMoneda,
      monedaProyecto,
      montoEnMonedaProyecto,
      tasaCambioUsdArs,
      fxSource,
      tipo,
      obraId: obraId && obraId !== 'general' ? obraId : null,
      proveedor: proveedor?.trim() || '',
      comentario: comentario?.trim() || '',
      comprobanteUrl: finalComprobanteUrl,
      creadoPor: req.user._id
    });

    // Populate para respuesta
    await expense.populate('obraId', 'nombre estado');
    await expense.populate('creadoPor', 'email nombre apellido');

    // Convertir a objeto y agregar URL completa
    const expenseObj = expense.toObject();
    expenseObj.comprobanteUrl = getComprobanteUrl(expenseObj.comprobanteUrl, req);

    // Crear notificación si el gasto es importante (fire and forget)
    notifyExpenseCreated(expenseObj, req.user).catch(error => {
      console.error('[EXPENSE] Error al crear notificación:', error);
      // No fallar la creación del gasto si falla la notificación
    });

    res.status(201).json({
      success: true,
      message: 'Gasto creado exitosamente',
      data: expenseObj
    });

  } catch (error) {
    console.error('Error al crear gasto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear gasto',
      error: error.message
    });
  }
};

// Actualizar gasto
// Los usuarios comunes solo pueden editar gastos que ellos crearon
// Los admins pueden editar cualquier gasto
export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, monto, moneda, tipo, obraId, proveedor, comentario, comprobanteUrl } = req.body;
    const currentUser = req.user;

    const expense = await Expense.findById(id).populate('obraId');

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto no encontrado'
      });
    }

    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    // Verificar permisos: solo el creador o un admin pueden editar
    const isCreator = expense.creadoPor.toString() === currentUser._id.toString();
    const isAdmin = currentUser.role === 'admin';

    if (!isCreator && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Solo puedes editar los gastos que creaste.'
      });
    }

    // Validar obra si se proporciona
    if (obraId && obraId !== 'general') {
      // Asegurar que obraId sea un string (puede venir como objeto desde FormData)
      let obraIdString = obraId;
      if (typeof obraId === 'object' && obraId._id) {
        obraIdString = obraId._id;
      } else if (typeof obraId !== 'string') {
        obraIdString = String(obraId);
      }
      
      const project = await Project.findById(obraIdString);
      if (!project) {
        return res.status(404).json({
          success: false,
          message: 'Obra no encontrada'
        });
      }
      expense.obraId = obraIdString;
    } else if (obraId === 'general') {
      expense.obraId = null;
    }

    // Actualizar campos base
    if (fecha !== undefined) expense.fecha = parseLocalDate(fecha);
    if (monto !== undefined) {
      if (monto <= 0) {
        return res.status(400).json({
          success: false,
          message: 'El monto debe ser mayor a 0'
        });
      }
      expense.monto = parseFloat(monto);
    }
    if (moneda !== undefined) {
      const validCurrencies = ['ARS', 'USD'];
      if (!validCurrencies.includes(moneda)) {
        return res.status(400).json({
          success: false,
          message: 'Moneda inválida. Debe ser ARS o USD'
        });
      }
      expense.moneda = moneda;
    }
    if (tipo !== undefined) {
      const validTypes = [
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
      ];
      
      if (!validTypes.includes(tipo)) {
        return res.status(400).json({
          success: false,
          message: 'Tipo de gasto inválido'
        });
      }
      expense.tipo = tipo;
    }
    if (proveedor !== undefined) expense.proveedor = proveedor.trim();
    if (comentario !== undefined) expense.comentario = comentario.trim();

    // Si viene archivo nuevo, se reemplaza el comprobante
    if (req.file) {
      expense.comprobanteUrl = `/uploads/receipts/${req.file.filename}`;
    } else if (comprobanteUrl !== undefined) {
      // Permite limpiar o actualizar manualmente la URL
      expense.comprobanteUrl = comprobanteUrl || null;
    }

    // Recalcular datos en moneda del proyecto SOLO para este gasto
    let projectForFx = null;
    if (expense.obraId) {
      // Si ya tenemos la obra populada, usarla; si no, buscarla
      if (typeof expense.obraId === 'object' && expense.obraId !== null && expense.obraId.currency) {
        projectForFx = expense.obraId;
      } else {
        projectForFx = await Project.findById(expense.obraId);
      }
    }

    const {
      monedaProyecto,
      montoEnMonedaProyecto,
      tasaCambioUsdArs,
      fxSource
    } = await computeProjectCurrencyData({
      project: projectForFx,
      monto: expense.monto,
      moneda: expense.moneda
    });

    expense.monedaProyecto = monedaProyecto;
    expense.montoEnMonedaProyecto = montoEnMonedaProyecto;
    expense.tasaCambioUsdArs = tasaCambioUsdArs;
    expense.fxSource = fxSource || expense.fxSource || null;

    await expense.save();

    await expense.populate('obraId', 'nombre estado');
    await expense.populate('creadoPor', 'email nombre apellido');

    // Convertir a objeto y agregar URL completa
    const expenseObj = expense.toObject();
    expenseObj.comprobanteUrl = getComprobanteUrl(expenseObj.comprobanteUrl, req);

    res.json({
      success: true,
      message: 'Gasto actualizado exitosamente',
      data: expenseObj
    });

  } catch (error) {
    console.error('Error al actualizar gasto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar gasto',
      error: error.message
    });
  }
};

// Eliminar gasto
// Solo admins pueden eliminar gastos
export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    // Verificar que el usuario sea admin
    if (currentUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Solo los administradores pueden eliminar gastos.'
      });
    }

    const expense = await Expense.findByIdAndDelete(id);

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Gasto eliminado exitosamente'
    });

  } catch (error) {
    console.error('Error al eliminar gasto:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar gasto',
      error: error.message
    });
  }
};

// Obtener últimos gastos (para dashboard)
export const getRecentExpenses = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const limitNum = parseInt(limit);

    const expenses = await Expense.find()
      .populate('obraId', 'nombre estado')
      .sort({ fecha: -1, createdAt: -1 })
      .limit(limitNum)
      .lean();

    // Agregar URL completa a comprobantes
    const expensesWithFullUrl = expenses.map(expense => ({
      ...expense,
      comprobanteUrl: getComprobanteUrl(expense.comprobanteUrl, req)
    }));

    res.json({
      success: true,
      data: expensesWithFullUrl,
      count: expensesWithFullUrl.length
    });

  } catch (error) {
    console.error('Error al obtener últimos gastos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener últimos gastos',
      error: error.message
    });
  }
};

// Obtener estadísticas para dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const { fechaDesde, fechaHasta } = req.query;

    // Construir filtro de fechas
    const dateFilter = {};
    if (fechaDesde || fechaHasta) {
      dateFilter.fecha = {};
      if (fechaDesde) dateFilter.fecha.$gte = new Date(fechaDesde);
      if (fechaHasta) dateFilter.fecha.$lte = new Date(fechaHasta);
    }

    const matchAll = dateFilter;
    const matchGeneral = { ...dateFilter, obraId: null };
    const matchObras = { ...dateFilter, obraId: { $ne: null } };

    // Total general (todos los gastos)
    const totalGeneralAgg = await Expense.aggregate([
      { $match: matchAll },
      { $group: { _id: null, total: { $sum: '$monto' } } }
    ]);

    // Totales separados: solo generales y solo por obras (con desglose por moneda)
    const totalGeneralSoloAgg = await Expense.aggregate([
      { $match: matchGeneral },
      { $group: { _id: null, total: { $sum: '$monto' } } }
    ]);

    const totalObrasSoloAgg = await Expense.aggregate([
      { $match: matchObras },
      { $group: { _id: null, total: { $sum: '$monto' } } }
    ]);

    // Desglose por moneda - gastos generales
    const totalGeneralSoloPorMoneda = await Expense.aggregate([
      { $match: matchGeneral },
      {
        $group: {
          _id: '$moneda',
          total: { $sum: '$monto' }
        }
      }
    ]);

    // Desglose por moneda - gastos de obras
    const totalObrasSoloPorMoneda = await Expense.aggregate([
      { $match: matchObras },
      {
        $group: {
          _id: '$moneda',
          total: { $sum: '$monto' }
        }
      }
    ]);

    const totalGeneral = totalGeneralAgg[0]?.total || 0;
    const totalGeneralSolo = totalGeneralSoloAgg[0]?.total || 0;
    const totalObrasSolo = totalObrasSoloAgg[0]?.total || 0;

    // Convertir desglose por moneda a objeto más fácil de usar
    const totalGeneralSoloARS = totalGeneralSoloPorMoneda.find(m => m._id === 'ARS')?.total || 0;
    const totalGeneralSoloUSD = totalGeneralSoloPorMoneda.find(m => m._id === 'USD')?.total || 0;
    const totalObrasSoloARS = totalObrasSoloPorMoneda.find(m => m._id === 'ARS')?.total || 0;
    const totalObrasSoloUSD = totalObrasSoloPorMoneda.find(m => m._id === 'USD')?.total || 0;

    // Total por obra (solo obras, sin gasto general)
    const totalPorObra = await Expense.aggregate([
      { $match: matchObras },
      {
        $group: {
          _id: '$obraId',
          total: { $sum: '$monto' },
          cantidad: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'projects',
          localField: '_id',
          foreignField: '_id',
          as: 'obra'
        }
      },
      {
        $project: {
          obraId: '$_id',
          nombre: { $arrayElemAt: ['$obra.nombre', 0] },
          total: 1,
          cantidad: 1
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Total por tipo de gasto - solo generales (incluye moneda en el desglose)
    const totalPorTipoGeneral = await Expense.aggregate([
      { $match: matchGeneral },
      {
        $group: {
          _id: { tipo: '$tipo', moneda: '$moneda' },
          total: { $sum: '$monto' },
          cantidad: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.tipo',
          total: { $sum: '$total' },
          cantidad: { $sum: '$cantidad' },
          desgloseMoneda: {
            $push: {
              moneda: '$_id.moneda',
              total: '$total'
            }
          }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Total por tipo de gasto - solo obras (incluye moneda en el desglose)
    const totalPorTipoObras = await Expense.aggregate([
      { $match: matchObras },
      {
        $group: {
          _id: { tipo: '$tipo', moneda: '$moneda' },
          total: { $sum: '$monto' },
          cantidad: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.tipo',
          total: { $sum: '$total' },
          cantidad: { $sum: '$cantidad' },
          desgloseMoneda: {
            $push: {
              moneda: '$_id.moneda',
              total: '$total'
            }
          }
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalGeneral,          // Todos los gastos (general + obras)
        totalGeneralSolo,      // Solo gastos generales (total combinado)
        totalObrasSolo,        // Solo gastos de obras (total combinado)
        totalGeneralSoloARS,  // Gastos generales en ARS
        totalGeneralSoloUSD,   // Gastos generales en USD
        totalObrasSoloARS,    // Gastos de obras en ARS
        totalObrasSoloUSD,    // Gastos de obras en USD
        totalPorObra,          // Listado por obra (sin gasto general)
        totalPorTipoGeneral,   // Tipos dentro de gastos generales (con desglose por moneda)
        totalPorTipoObras      // Tipos dentro de gastos de obras (con desglose por moneda)
      }
    });

  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
};

// Endpoint simple para exponer la tasa USD/ARS al frontend (solo lectura)
export const getUsdArsRateController = async (req, res) => {
  try {
    const { rate, source } = await getUsdArsRate();

    res.json({
      success: true,
      rate,
      source
    });
  } catch (error) {
    console.error('Error al obtener tasa USD/ARS:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener tasa USD/ARS'
    });
  }
};
