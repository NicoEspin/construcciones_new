import Notification from '../models/Notification.js';

/**
 * Helper para crear notificaciones automáticamente
 * 
 * Uso:
 * - Cuando se crea un gasto importante
 * - Cuando se genera un reporte
 * - Cuando hay cambios importantes en obras
 * - Cuando se acepta una invitación
 */
export async function createNotification({
  userId,
  tipo,
  titulo,
  mensaje,
  metadata = {}
}) {
  try {
    const notification = new Notification({
      userId,
      tipo,
      titulo,
      mensaje,
      metadata
    });

    await notification.save();
    return notification;
  } catch (error) {
    console.error(`[NOTIFICATIONS] Error al crear notificación para usuario ${userId}:`, error);
    // No lanzar error - las notificaciones no deben romper el flujo principal
    return null;
  }
}

/**
 * Crear notificación cuando se crea un gasto
 */
export async function notifyExpenseCreated(expense, user) {
  const isImportant = expense.monto > 10000 || expense.moneda === 'USD';
  
  if (isImportant) {
    // Notificar a todos los admins
    const User = (await import('../models/User.js')).default;
    const admins = await User.find({ role: 'admin' }).select('_id');
    
    const notifications = admins.map(admin => 
      createNotification({
        userId: admin._id,
        tipo: expense.monto > 50000 ? 'gasto_importante' : 'gasto_creado',
        titulo: expense.monto > 50000 ? '⚠️ Gasto Importante Creado' : '💰 Nuevo Gasto',
        mensaje: `${user.nombre || user.email} creó un gasto de ${expense.moneda} ${expense.monto.toLocaleString('es-AR')}${expense.obraId ? ' en una obra' : ' (general)'}`,
        metadata: {
          href: expense.obraId ? `/projects/${expense.obraId}` : '/expenses',
          expenseId: expense._id.toString()
        }
      })
    );

    await Promise.all(notifications);
  }
}

/**
 * Crear notificación cuando se genera un reporte
 */
export async function notifyReportGenerated(report, user) {
  // Notificar al usuario que generó el reporte
  await createNotification({
    userId: user._id,
    tipo: 'reporte_generado',
    titulo: '📊 Reporte Generado',
    mensaje: `Tu reporte "${report.tipo || 'General'}" ha sido generado exitosamente`,
    metadata: {
      href: '/reports',
      reportId: report._id?.toString()
    }
  });
}
