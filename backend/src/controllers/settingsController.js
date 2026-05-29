import { UserSettings, SystemSettings } from '../models/Settings.js';

/**
 * Obtener configuraciones del usuario autenticado
 * Si no existen, crear con valores por defecto
 */
export const getUserSettings = async (req, res) => {
  try {
    const userId = req.user._id;

    let userSettings = await UserSettings.findOne({ userId });

    // Si no existe, crear con valores por defecto
    if (!userSettings) {
      userSettings = await UserSettings.create({
        userId,
        dateFormat: '24hs',
        language: 'es',
        emailNotifications: true,
        pushNotifications: false,
        theme: 'dark'
      });
    }

    res.json({
      success: true,
      data: userSettings
    });
  } catch (error) {
    console.error('Error al obtener configuraciones de usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener configuraciones',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Actualizar configuraciones del usuario autenticado
 */
export const updateUserSettings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { dateFormat, language, emailNotifications, pushNotifications, theme } = req.body;

    // Validar campos opcionales
    const updateData = {};
    if (theme !== undefined) {
      if (!['dark', 'light'].includes(theme)) {
        return res.status(400).json({
          success: false,
          message: 'Tema inválido. Debe ser "dark" o "light"'
        });
      }
      updateData.theme = theme;
    }
    if (dateFormat !== undefined) {
      if (!['24hs', '12hs'].includes(dateFormat)) {
        return res.status(400).json({
          success: false,
          message: 'Formato de fecha inválido. Debe ser "24hs" o "12hs"'
        });
      }
      updateData.dateFormat = dateFormat;
    }
    if (language !== undefined) {
      if (!['es', 'en'].includes(language)) {
        return res.status(400).json({
          success: false,
          message: 'Idioma inválido. Debe ser "es" o "en"'
        });
      }
      updateData.language = language;
    }
    if (emailNotifications !== undefined) {
      updateData.emailNotifications = Boolean(emailNotifications);
    }
    if (pushNotifications !== undefined) {
      updateData.pushNotifications = Boolean(pushNotifications);
    }

    // Buscar o crear configuración (theme ya manejado arriba)
    let userSettings = await UserSettings.findOne({ userId });

    if (!userSettings) {
      userSettings = await UserSettings.create({
        userId,
        ...updateData
      });
    } else {
      Object.assign(userSettings, updateData);
      await userSettings.save();
    }

    res.json({
      success: true,
      message: 'Configuraciones actualizadas correctamente',
      data: userSettings
    });
  } catch (error) {
    console.error('Error al actualizar configuraciones de usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar configuraciones',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Obtener configuraciones del sistema
 * Solo admins pueden acceder
 * Si no existen, crear con valores por defecto
 */
export const getSystemSettings = async (req, res) => {
  try {
    // Verificar que sea admin (ya debería estar verificado por middleware, pero por seguridad)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para acceder a configuraciones del sistema'
      });
    }

    let systemSettings = await SystemSettings.findOne();

    // Si no existe, crear con valores por defecto
    if (!systemSettings) {
      systemSettings = await SystemSettings.create({
        inventoryLowStockThreshold: 10,
        inventoryAlertsEnabled: true,
        defaultReportFormat: 'pdf',
        includeLogoInReports: true,
        requireInvitationCode: true,
        defaultCurrency: 'ARS'
      });
    }

    res.json({
      success: true,
      data: systemSettings
    });
  } catch (error) {
    console.error('Error al obtener configuraciones del sistema:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener configuraciones del sistema',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Actualizar configuraciones del sistema
 * Solo admins pueden actualizar
 */
export const updateSystemSettings = async (req, res) => {
  try {
    // Verificar que sea admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para actualizar configuraciones del sistema'
      });
    }

    const {
      inventoryLowStockThreshold,
      inventoryAlertsEnabled,
      defaultReportFormat,
      includeLogoInReports,
      requireInvitationCode,
      defaultCurrency
    } = req.body;

    // Validar campos opcionales
    const updateData = {};
    if (inventoryLowStockThreshold !== undefined) {
      const threshold = Number(inventoryLowStockThreshold);
      if (isNaN(threshold) || threshold < 1) {
        return res.status(400).json({
          success: false,
          message: 'El umbral de stock bajo debe ser un número mayor a 0'
        });
      }
      updateData.inventoryLowStockThreshold = threshold;
    }
    if (inventoryAlertsEnabled !== undefined) {
      updateData.inventoryAlertsEnabled = Boolean(inventoryAlertsEnabled);
    }
    if (defaultReportFormat !== undefined) {
      if (!['pdf', 'csv'].includes(defaultReportFormat)) {
        return res.status(400).json({
          success: false,
          message: 'Formato de reporte inválido. Debe ser "pdf" o "csv"'
        });
      }
      updateData.defaultReportFormat = defaultReportFormat;
    }
    if (includeLogoInReports !== undefined) {
      updateData.includeLogoInReports = Boolean(includeLogoInReports);
    }
    if (requireInvitationCode !== undefined) {
      updateData.requireInvitationCode = Boolean(requireInvitationCode);
    }
    if (defaultCurrency !== undefined) {
      if (!['ARS', 'USD'].includes(defaultCurrency)) {
        return res.status(400).json({
          success: false,
          message: 'Moneda inválida. Debe ser "ARS" o "USD"'
        });
      }
      updateData.defaultCurrency = defaultCurrency;
    }

    // Buscar o crear configuración del sistema
    let systemSettings = await SystemSettings.findOne();

    if (!systemSettings) {
      systemSettings = await SystemSettings.create(updateData);
    } else {
      Object.assign(systemSettings, updateData);
      await systemSettings.save();
    }

    res.json({
      success: true,
      message: 'Configuraciones del sistema actualizadas correctamente',
      data: systemSettings
    });
  } catch (error) {
    console.error('Error al actualizar configuraciones del sistema:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar configuraciones del sistema',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
