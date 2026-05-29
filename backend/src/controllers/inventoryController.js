import InventoryItem from '../models/InventoryItem.js';
import StockMovement from '../models/StockMovement.js';
import Project from '../models/Project.js';
import { SystemSettings } from '../models/Settings.js';

/**
 * Controlador de Inventario
 * 
 * Gestiona items de inventario y movimientos de stock
 */

/**
 * Obtener todos los items de inventario con filtros opcionales
 */
export const getInventoryItems = async (req, res) => {
  try {
    const {
      categoria,
      estado,
      obraId,
      search,
      lowStock,
      page = 1,
      limit = 50
    } = req.query;

    const query = {};

    // Filtros
    if (categoria) query.categoria = categoria;
    if (estado) query.estado = estado;
    if (obraId) query.obraAsociada = obraId;
    
    // Búsqueda por texto
    if (search) {
      query.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { descripcion: { $regex: search, $options: 'i' } }
      ];
    }

    // Stock bajo
    if (lowStock === 'true') {
      query.$expr = {
        $lte: ['$stockActual', '$stockMinimo']
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const items = await InventoryItem.find(query)
      .populate('obraAsociada', 'nombre estado')
      .populate('creadoPor', 'nombre email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await InventoryItem.countDocuments(query);

    res.json({
      success: true,
      data: items,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error al obtener items de inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener items de inventario',
      error: error.message
    });
  }
};

/**
 * Obtener un item específico por ID
 */
export const getInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await InventoryItem.findById(id)
      .populate('obraAsociada', 'nombre estado cliente direccion')
      .populate('creadoPor', 'nombre email')
      .lean();

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item no encontrado'
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Error al obtener item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener item',
      error: error.message
    });
  }
};

/**
 * Crear un nuevo item de inventario
 */
export const createInventoryItem = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      categoria,
      unidad,
      stockActual,
      stockMinimo,
      precioUnitario,
      moneda,
      ubicacion,
      proveedor,
      obraAsociada,
      estado,
      imagenUrl
    } = req.body;

    // Validar obra si se proporciona
    if (obraAsociada) {
      const obra = await Project.findById(obraAsociada);
      if (!obra) {
        return res.status(404).json({
          success: false,
          message: 'Obra no encontrada'
        });
      }
    }

    const item = new InventoryItem({
      nombre,
      descripcion: descripcion || '',
      categoria: categoria || 'otro',
      unidad: unidad || 'unidad',
      stockActual: stockActual || 0,
      stockMinimo: stockMinimo || 0,
      precioUnitario: precioUnitario || null,
      moneda: moneda || 'ARS',
      ubicacion: ubicacion || '',
      proveedor: proveedor || '',
      obraAsociada: obraAsociada || null,
      estado: estado || 'disponible',
      imagenUrl: imagenUrl || null,
      creadoPor: req.user._id
    });

    await item.save();

    const populatedItem = await InventoryItem.findById(item._id)
      .populate('obraAsociada', 'nombre estado')
      .populate('creadoPor', 'nombre email')
      .lean();

    res.status(201).json({
      success: true,
      data: populatedItem,
      message: 'Item creado exitosamente'
    });
  } catch (error) {
    console.error('Error al crear item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear item',
      error: error.message
    });
  }
};

/**
 * Actualizar un item de inventario
 */
export const updateInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validar obra si se proporciona
    if (updateData.obraAsociada) {
      const obra = await Project.findById(updateData.obraAsociada);
      if (!obra) {
        return res.status(404).json({
          success: false,
          message: 'Obra no encontrada'
        });
      }
    }

    // No permitir actualizar stockActual directamente (usar movimientos)
    delete updateData.stockActual;
    delete updateData.creadoPor; // No se puede cambiar el creador

    const item = await InventoryItem.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
      .populate('obraAsociada', 'nombre estado')
      .populate('creadoPor', 'nombre email')
      .lean();

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item no encontrado'
      });
    }

    res.json({
      success: true,
      data: item,
      message: 'Item actualizado exitosamente'
    });
  } catch (error) {
    console.error('Error al actualizar item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar item',
      error: error.message
    });
  }
};

/**
 * Eliminar un item de inventario
 */
export const deleteInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si tiene movimientos históricos
    const movementsCount = await StockMovement.countDocuments({ itemId: id });
    
    if (movementsCount > 0) {
      // Soft delete: cambiar estado a 'baja'
      const item = await InventoryItem.findByIdAndUpdate(
        id,
        { estado: 'baja' },
        { new: true }
      ).lean();

      if (!item) {
        return res.status(404).json({
          success: false,
          message: 'Item no encontrado'
        });
      }

      return res.json({
        success: true,
        message: 'Item marcado como baja (tiene movimientos históricos)',
        data: item
      });
    }

    // Si no tiene movimientos, eliminar completamente
    const item = await InventoryItem.findByIdAndDelete(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Item eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar item:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar item',
      error: error.message
    });
  }
};

/**
 * Obtener movimientos de un item específico
 */
export const getItemMovements = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verificar que el item existe
    const item = await InventoryItem.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item no encontrado'
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const movements = await StockMovement.find({ itemId: id })
      .populate('obraId', 'nombre estado')
      .populate('realizadoPor', 'nombre email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await StockMovement.countDocuments({ itemId: id });

    res.json({
      success: true,
      data: movements,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error al obtener movimientos:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener movimientos',
      error: error.message
    });
  }
};

/**
 * Crear un movimiento de stock
 */
export const createStockMovement = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      tipo,
      cantidad,
      motivo,
      obraId,
      precioUnitario,
      moneda,
      comprobanteUrl,
      notas
    } = req.body;

    // Validar que el item existe
    const item = await InventoryItem.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item no encontrado'
      });
    }

    // Validar obra si se proporciona
    if (obraId) {
      const obra = await Project.findById(obraId);
      if (!obra) {
        return res.status(404).json({
          success: false,
          message: 'Obra no encontrada'
        });
      }
    }

    const cantidadNum = Math.max(0, Math.floor(Number(cantidad)) || 0);
    if (cantidadNum <= 0 && tipo !== 'ajuste') {
      return res.status(400).json({
        success: false,
        message: 'La cantidad debe ser mayor a 0.'
      });
    }

    // Validar que las salidas no dejen stock negativo
    if (tipo === 'salida' && (Number(item.stockActual) || 0) - cantidadNum < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock insuficiente. No se puede realizar la salida.'
      });
    }

    // Crear el movimiento
    const movement = new StockMovement({
      itemId: id,
      tipo,
      cantidad: cantidadNum,
      motivo,
      obraId: obraId || null,
      precioUnitario: precioUnitario || null,
      moneda: moneda || 'ARS',
      comprobanteUrl: comprobanteUrl || null,
      notas: notas || '',
      realizadoPor: req.user._id
    });

    await movement.save();

    // Actualizar stock del item según el tipo de movimiento (siempre entero)
    let nuevoStock = Number(item.stockActual) || 0;
    if (tipo === 'entrada') {
      nuevoStock += cantidadNum;
    } else if (tipo === 'salida') {
      nuevoStock -= cantidadNum;
    } else if (tipo === 'ajuste') {
      nuevoStock = cantidadNum; // El ajuste establece el stock directamente
    }

    const updateData = {
      stockActual: Math.max(0, Math.floor(nuevoStock)) // Siempre entero y no negativo
    };

    if (tipo === 'entrada' && precioUnitario) {
      updateData.fechaUltimaCompra = new Date();
    }
    if (tipo === 'salida') {
      updateData.fechaUltimoUso = new Date();
    }

    const updatedItem = await InventoryItem.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: false }
    )
      .populate('obraAsociada', 'nombre estado')
      .lean();

    if (updatedItem && process.env.NODE_ENV !== 'production') {
      console.log(`[Inventario] Stock actualizado item ${id} -> stockActual: ${updatedItem.stockActual}`);
    }

    const populatedMovement = await StockMovement.findById(movement._id)
      .populate('obraId', 'nombre estado')
      .populate('realizadoPor', 'nombre email')
      .lean();

    res.status(201).json({
      success: true,
      data: populatedMovement,
      updatedItem: updatedItem || null,
      message: 'Movimiento registrado exitosamente'
    });
  } catch (error) {
    console.error('Error al crear movimiento:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear movimiento',
      error: error.message
    });
  }
};

/**
 * Obtener items con stock bajo (usa umbral de SystemSettings.inventoryLowStockThreshold)
 */
export const getLowStockItems = async (req, res) => {
  try {
    const systemSettings = await SystemSettings.findOne().lean();
    const threshold = systemSettings?.inventoryLowStockThreshold ?? 10;

    const items = await InventoryItem.find({
      stockActual: { $lt: threshold },
      estado: { $ne: 'baja' }
    })
      .populate('obraAsociada', 'nombre estado')
      .sort({ stockActual: 1 })
      .lean();

    res.json({
      success: true,
      data: items,
      count: items.length
    });
  } catch (error) {
    console.error('Error al obtener items con stock bajo:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener items con stock bajo',
      error: error.message
    });
  }
};

/**
 * Obtener estadísticas del inventario (lowStockCount usa umbral de SystemSettings)
 */
export const getInventoryStats = async (req, res) => {
  try {
    const systemSettings = await SystemSettings.findOne().lean();
    const threshold = systemSettings?.inventoryLowStockThreshold ?? 10;

    const totalItems = await InventoryItem.countDocuments({ estado: { $ne: 'baja' } });
    const lowStockCount = await InventoryItem.countDocuments({
      stockActual: { $lt: threshold },
      estado: { $ne: 'baja' }
    });

    // Calcular valor total del inventario (solo items con precio)
    const itemsWithPrice = await InventoryItem.find({
      precioUnitario: { $ne: null },
      estado: { $ne: 'baja' }
    }).lean();

    const valorTotal = itemsWithPrice.reduce((sum, item) => {
      return sum + (item.stockActual * (item.precioUnitario || 0));
    }, 0);

    // Items por categoría
    const itemsByCategory = await InventoryItem.aggregate([
      { $match: { estado: { $ne: 'baja' } } },
      {
        $group: {
          _id: '$categoria',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalItems,
        lowStockCount,
        valorTotal,
        itemsByCategory: itemsByCategory.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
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
