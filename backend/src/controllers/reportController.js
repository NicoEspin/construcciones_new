import Expense from '../models/Expense.js';
import Project from '../models/Project.js';
import InventoryItem from '../models/InventoryItem.js';
import { SystemSettings } from '../models/Settings.js';
import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

/**
 * Controlador de Reportes
 * 
 * Genera reportes en formato CSV y PDF
 * Los PDFs incluyen diseño profesional con logo de la empresa
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generar reporte de gastos generales
 */
export const generateGeneralReport = async (req, res) => {
  try {
    const { format = 'csv' } = req.query;

    // Obtener gastos generales
    const expenses = await Expense.find({ obraId: null })
      .populate('creadoPor', 'nombre email')
      .sort({ fecha: -1 })
      .lean();

    if (format === 'pdf') {
      const systemSettings = await SystemSettings.findOne().lean();
      const includeLogo = systemSettings?.includeLogoInReports !== false;
      const pdfBuffer = await generatePDFReport(expenses, 'general', null, includeLogo);
      const dateStr = new Date().toISOString().split('T')[0];
      const fileName = `MUROS-Reporte-Gastos-Generales-${dateStr}.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
      res.send(pdfBuffer);
      return;
    }

    // Por ahora solo CSV
    const csvContent = generateCSV(expenses);
    res.setHeader('Content-Type', 'text/csv;charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="gastos-generales-${Date.now()}.csv"`);
    res.send(csvContent);

  } catch (error) {
    console.error('Error al generar reporte general:', error);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message
    });
  }
};

/**
 * Generar reporte de gastos por obra
 */
export const generateProjectReport = async (req, res) => {
  try {
    const { obraId } = req.params;
    const { format = 'csv' } = req.query;

    // Validar obra
    const project = await Project.findById(obraId);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Obra no encontrada'
      });
    }

    // Obtener gastos de la obra
    const expenses = await Expense.find({ obraId })
      .populate('creadoPor', 'nombre email')
      .sort({ fecha: -1 })
      .lean();

    if (format === 'pdf') {
      const systemSettings = await SystemSettings.findOne().lean();
      const includeLogo = systemSettings?.includeLogoInReports !== false;
      const pdfBuffer = await generatePDFReport(expenses, 'obra', project, includeLogo);
      const dateStr = new Date().toISOString().split('T')[0];
      const projectName = (project.nombre || 'Obra').replace(/[^a-z0-9\s]/gi, '').replace(/\s+/g, '-');
      const clientName = project.cliente ? `-${project.cliente.replace(/[^a-z0-9\s]/gi, '').replace(/\s+/g, '-')}` : '';
      const fileName = `MUROS-Reporte-Gastos-${projectName}${clientName}-${dateStr}.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
      res.send(pdfBuffer);
      return;
    }

    // Por ahora solo CSV
    const csvContent = generateCSV(expenses, project);
    res.setHeader('Content-Type', 'text/csv;charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="gastos-${project.nombre}-${Date.now()}.csv"`);
    res.send(csvContent);

  } catch (error) {
    console.error('Error al generar reporte por obra:', error);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message
    });
  }
};

/**
 * Helper para generar CSV
 */
function generateCSV(expenses, project = null) {
  const headers = ['Fecha', 'Monto', 'Moneda', 'Tipo', 'Obra', 'Proveedor', 'Comentario', 'Creado por'];
  const rows = expenses.map(exp => [
    new Date(exp.fecha).toLocaleDateString('es-AR'),
    exp.monto.toString(),
    exp.moneda || 'ARS',
    exp.tipo,
    project ? project.nombre : 'General',
    exp.proveedor || '',
    exp.comentario || '',
    exp.creadoPor?.nombre || exp.creadoPor?.email || ''
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  return csvContent;
}

/**
 * Genera un PDF profesional con diseño de la empresa
 * @param {boolean} includeLogo - Si es false, no se dibuja logo ni texto MUROS en el encabezado
 */
async function generatePDFReport(expenses, type, project = null, includeLogo = true) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ 
        margin: 50,
        size: 'A4',
        bufferPages: true,
        info: {
          Title: project ? `Reporte de Gastos - ${project.nombre}` : 'Reporte de Gastos Generales',
          Author: 'MUROS Construcción y Negocios',
          Subject: 'Reporte de Gastos',
          Creator: 'Sistema de Control de Gastos MUROS'
        }
      });

      const buffers = [];
      let totalPages = 1; // Rastrear páginas manualmente
      
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers);
        resolve(pdfBuffer);
      });
      doc.on('error', reject);

      // Colores de la empresa
      const primaryColor = '#FF6B35'; // muros-orange
      const darkColor = '#1E293B'; // slate-900
      const lightColor = '#64748B'; // slate-500

      // Función helper para agregar footer en cada página
      const addFooter = (pageNum, totalPages) => {
        // Footer a 50px del fondo de la página para dar espacio adecuado
        const footerY = doc.page.height - 50;
        doc.fillColor(lightColor)
           .fontSize(7)
           .font('Helvetica')
           .text(
             'MUROS Construcción y Negocios - Sistema de Control de Gastos',
             50,
             footerY - 10,
             {
               align: 'center',
               width: 495,
               height: 10, // Evita que el texto fluya y genere páginas extra
               lineBreak: false
             }
           )
           .text(
             `Página ${pageNum} de ${totalPages}`,
             50,
             footerY,
             {
               align: 'center',
               width: 495,
               height: 10, // Evita que el texto fluya y genere páginas extra
               lineBreak: false
             }
           );
      };

      // Función helper para agregar header en nuevas páginas (respeta includeLogo de configuración)
      const addPageHeader = () => {
        let logoY = 50;
        if (includeLogo) {
          const logoPath = path.join(__dirname, '..', '..', 'public', 'logo.png');
          if (fs.existsSync(logoPath)) {
            try {
              doc.image(logoPath, 50, logoY, { width: 200, height: 48 });
              logoY = 110;
            } catch (err) {
              console.warn('No se pudo cargar el logo, usando texto:', err.message);
              doc.fillColor(primaryColor)
                 .fontSize(24)
                 .font('Helvetica-Bold')
                 .text('MUROS', 50, logoY);
              doc.fillColor(lightColor)
                 .fontSize(10)
                 .font('Helvetica')
                 .text('Construcción y Negocios', 50, logoY + 25);
              logoY = 110;
            }
          } else {
            doc.fillColor(primaryColor)
               .fontSize(24)
               .font('Helvetica-Bold')
               .text('MUROS', 50, logoY, { lineBreak: false });
            doc.fillColor(lightColor)
               .fontSize(10)
               .font('Helvetica')
               .text('Construcción y Negocios', 50, logoY + 25);
            logoY = 110;
          }
          doc.strokeColor(primaryColor)
             .lineWidth(2)
             .moveTo(50, logoY - 5)
             .lineTo(545, logoY - 5)
             .stroke();
        }
        return logoY;
      };

      // ========== HEADER PRIMERA PÁGINA ==========
      let currentY = addPageHeader();

      // ========== TÍTULO DEL REPORTE ==========
      doc.fillColor(darkColor)
         .fontSize(18)
         .font('Helvetica-Bold')
         .text(
           project ? `Reporte de Gastos - ${project.nombre}` : 'Reporte de Gastos Generales',
           50,
           currentY,
           { align: 'left', lineBreak: false }
         );

      // ========== INFORMACIÓN DEL REPORTE ==========
      const fechaGeneracion = new Date().toLocaleDateString('es-AR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      currentY += 30;
      doc.fillColor(lightColor)
         .fontSize(9)
         .font('Helvetica')
         .text(`Generado el ${fechaGeneracion}`, 50, currentY, { align: 'left', lineBreak: false });

      if (project) {
        currentY += 15;
        doc.text(`Obra: ${project.nombre}`, 50, currentY, { align: 'left', lineBreak: false });
        if (project.cliente) {
          currentY += 15;
          doc.text(`Cliente: ${project.cliente}`, 50, currentY, { align: 'left', lineBreak: false });
        }
        if (project.direccion) {
          currentY += 15;
          doc.text(`Dirección: ${project.direccion}`, 50, currentY, { align: 'left', lineBreak: false });
        }
      }

      // ========== RESUMEN ESTADÍSTICO ==========
      const total = expenses.reduce((sum, exp) => sum + exp.monto, 0);
      const cantidad = expenses.length;

      // Calcular gastos por moneda
      const gastosPorMoneda = {};
      expenses.forEach(exp => {
        const moneda = exp.moneda || 'ARS';
        if (!gastosPorMoneda[moneda]) {
          gastosPorMoneda[moneda] = { total: 0, cantidad: 0 };
        }
        gastosPorMoneda[moneda].total += exp.monto;
        gastosPorMoneda[moneda].cantidad += 1;
      });

      // Calcular gastos por tipo
      const gastosPorTipo = {};
      expenses.forEach(exp => {
        const tipo = exp.tipo || 'otros';
        if (!gastosPorTipo[tipo]) {
          gastosPorTipo[tipo] = { total: 0, cantidad: 0 };
        }
        gastosPorTipo[tipo].total += exp.monto;
        gastosPorTipo[tipo].cantidad += 1;
      });

      const tipoLabels = {
        'material': 'Material',
        'mano de obra': 'Mano de Obra',
        'flete': 'Flete',
        'comida': 'Comida',
        'otros': 'Otros'
      };

      // Box de resumen - calcular altura correctamente
      currentY += 30;
      const summaryStartY = currentY;
      
      // Calcular altura necesaria: título (20) + total/cantidad (18) + altura máxima entre columnas + padding (25)
      // Las columnas están en paralelo, así que solo necesitamos la altura de la más alta
      const monedasCount = Object.keys(gastosPorMoneda).length;
      const tiposCount = Object.keys(gastosPorTipo).length;
      const alturaColumnaMoneda = 15 + (monedasCount * 12); // Título + items
      const alturaColumnaTipo = 15 + (tiposCount * 12); // Título + items
      const alturaMaximaColumnas = Math.max(alturaColumnaMoneda, alturaColumnaTipo);
      const summaryHeight = 20 + 18 + alturaMaximaColumnas + 25; // Título + total/cantidad + columnas + padding
      
      // Dibujar el contenedor del resumen PRIMERO (fondo)
      doc.roundedRect(50, summaryStartY, 495, summaryHeight, 5)
         .fillColor('#FFF5F0')
         .fill()
         .strokeColor(primaryColor)
         .lineWidth(1)
         .stroke();

      // Escribir contenido del resumen SOBRE el contenedor
      let summaryContentY = summaryStartY + 15;
      doc.fillColor(darkColor)
         .fontSize(12)
         .font('Helvetica-Bold')
         .text('RESUMEN', 65, summaryContentY, { lineBreak: false });

      summaryContentY += 20;
      doc.fillColor(darkColor)
         .fontSize(10)
         .font('Helvetica')
         .text(`Total: $${total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 65, summaryContentY, { lineBreak: false })
         .text(`Cantidad de gastos: ${cantidad}`, 300, summaryContentY, { lineBreak: false });

      // ========== DOS COLUMNAS: MONEDA (IZQUIERDA) Y TIPO (DERECHA) ==========
      summaryContentY += 18;
      const columnaIzquierdaX = 65;
      const columnaDerechaX = 300; // Aproximadamente a la mitad del ancho del contenedor
      const anchoColumna = 200; // Ancho disponible para cada columna
      
      // Columna izquierda: Desglose por moneda
      let columnaIzquierdaY = summaryContentY;
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .text('Desglose por moneda:', columnaIzquierdaX, columnaIzquierdaY, { lineBreak: false });
      
      columnaIzquierdaY += 12;
      Object.keys(gastosPorMoneda).forEach(moneda => {
        const info = gastosPorMoneda[moneda];
        const text = `${moneda}: $${info.total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${info.cantidad} ${info.cantidad === 1 ? 'gasto' : 'gastos'})`;
        
        doc.fontSize(8)
           .font('Helvetica')
           .text(text, columnaIzquierdaX + 10, columnaIzquierdaY, {
             width: anchoColumna - 10,
             height: 12, // Limita a una sola línea visual
             ellipsis: true
           });
        
        columnaIzquierdaY += 12;
      });

      // Columna derecha: Desglose por tipo (empieza en la misma altura Y que la izquierda)
      let columnaDerechaY = summaryContentY;
      doc.fontSize(9)
         .font('Helvetica-Bold')
         .text('Desglose por tipo:', columnaDerechaX, columnaDerechaY, { lineBreak: false });
      
      columnaDerechaY += 12;
      Object.keys(gastosPorTipo).forEach(tipo => {
        const label = tipoLabels[tipo] || tipo;
        const info = gastosPorTipo[tipo];
        const text = `${label}: $${info.total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${info.cantidad} ${info.cantidad === 1 ? 'gasto' : 'gastos'})`;
        
        doc.fontSize(8)
           .font('Helvetica')
           .text(text, columnaDerechaX + 10, columnaDerechaY, {
             width: anchoColumna - 10,
             height: 12, // Limita a una sola línea visual
             ellipsis: true
           });
        
        columnaDerechaY += 12;
      });

      // ========== TABLA DE GASTOS ==========
      currentY = summaryStartY + summaryHeight + 20;
      const tableStartY = currentY;

      // Encabezado de tabla
      doc.fillColor('#FFFFFF')
         .roundedRect(50, currentY, 495, 25, 3)
         .fill()
         .strokeColor(primaryColor)
         .lineWidth(1)
         .stroke();

      doc.fillColor(darkColor)
         .fontSize(9)
         .font('Helvetica-Bold')
         .text('FECHA', 60, currentY + 8, { lineBreak: false })
         .text('MONTO', 130, currentY + 8, { lineBreak: false })
         .text('MONEDA', 200, currentY + 8, { lineBreak: false })
         .text('TIPO', 250, currentY + 8, { lineBreak: false })
         .text('PROVEEDOR', 320, currentY + 8, { lineBreak: false })
         .text('COMENTARIO', 450, currentY + 8, { lineBreak: false });

      currentY += 30;

      // Filas de gastos
      expenses.forEach((expense, index) => {
        // Verificar si necesitamos nueva página (dejar espacio para footer: 80px)
        // El footer está a 50px del fondo y ocupa ~20px de altura, así que reservamos 80px para asegurar espacio adecuado
        if (currentY > doc.page.height - 80) {
          doc.addPage();
          totalPages++;
          currentY = addPageHeader() + 20;
          
          // Repetir encabezado de tabla en nueva página
          doc.fillColor('#FFFFFF')
             .roundedRect(50, currentY, 495, 25, 3)
             .fill()
             .strokeColor(primaryColor)
             .lineWidth(1)
             .stroke();

          doc.fillColor(darkColor)
             .fontSize(9)
             .font('Helvetica-Bold')
             .text('FECHA', 60, currentY + 8, { lineBreak: false })
             .text('MONTO', 130, currentY + 8, { lineBreak: false })
             .text('MONEDA', 200, currentY + 8, { lineBreak: false })
             .text('TIPO', 250, currentY + 8, { lineBreak: false })
             .text('PROVEEDOR', 320, currentY + 8, { lineBreak: false })
             .text('COMENTARIO', 450, currentY + 8, { lineBreak: false });

          currentY += 30;
        }

        // Fondo alternado para filas
        if (index % 2 === 0) {
          doc.fillColor('#F8FAFC')
             .roundedRect(50, currentY, 495, 20, 2)
             .fill();
        }

        const fecha = new Date(expense.fecha).toLocaleDateString('es-AR');
        const monto = expense.monto.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const moneda = expense.moneda || 'ARS';
        const tipo = tipoLabels[expense.tipo] || expense.tipo;
        const proveedor = (expense.proveedor || '').substring(0, 20);
        const comentario = (expense.comentario || '').substring(0, 25);

        doc.fillColor(darkColor)
           .fontSize(8)
           .font('Helvetica')
           .text(fecha, 60, currentY + 6, { lineBreak: false })
           .text(`$${monto}`, 130, currentY + 6, { lineBreak: false })
           .text(moneda, 200, currentY + 6, { lineBreak: false })
           .text(tipo, 250, currentY + 6, { lineBreak: false })
           .text(proveedor, 320, currentY + 6, { lineBreak: false })
           .text(comentario, 450, currentY + 6, { lineBreak: false });

        currentY += 22;
      });

      // ========== FOOTER EN TODAS LAS PÁGINAS ==========
      // Obtener el rango real de páginas del buffer
      const pageRange = doc.bufferedPageRange();
      const actualPageCount = pageRange ? (pageRange.count || totalPages) : totalPages;
      
      // Usar el mínimo entre las páginas reales y las que controlamos manualmente
      // Esto evita acceder a páginas "fantasma" creadas por flow automático
      const finalPageCount = Math.min(actualPageCount, totalPages);
      
      // Agregar footer solo a las páginas que realmente controlamos
      for (let i = 0; i < finalPageCount; i++) {
        try {
          doc.switchToPage(i);
          addFooter(i + 1, finalPageCount);
        } catch (err) {
          // Si hay error al cambiar de página, ignorar (página no existe o no es accesible)
          console.warn(`No se pudo agregar footer a la página ${i + 1}:`, err.message);
        }
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generar reporte de inventario
 */
export const generateInventoryReport = async (req, res) => {
  try {
    const { format = 'csv', categoria, estado, obraId, lowStock } = req.query;

    // Construir query
    const query = {};
    if (categoria) query.categoria = categoria;
    if (estado) query.estado = estado;
    if (obraId) query.obraAsociada = obraId;
    if (lowStock === 'true') {
      query.$expr = {
        $lte: ['$stockActual', '$stockMinimo']
      };
    }

    const items = await InventoryItem.find(query)
      .populate('obraAsociada', 'nombre estado')
      .populate('creadoPor', 'nombre email')
      .sort({ categoria: 1, nombre: 1 })
      .lean();

    if (format === 'pdf') {
      const pdfBuffer = await generateInventoryPDFReport(items, query);
      const dateStr = new Date().toISOString().split('T')[0];
      const fileName = `MUROS-Reporte-Inventario-${dateStr}.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(fileName)}"`);
      res.send(pdfBuffer);
      return;
    }

    // CSV
    const csvContent = generateInventoryCSV(items);
    const dateStr = new Date().toISOString().split('T')[0];
    const csvFileName = `MUROS-inventario-${dateStr}.csv`;
    res.setHeader('Content-Type', 'text/csv;charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(csvFileName)}"`);
    res.send(csvContent);

  } catch (error) {
    console.error('Error al generar reporte de inventario:', error);
    console.error(error.stack);
    res.status(500).json({
      success: false,
      message: 'Error al generar reporte',
      error: error.message
    });
  }
};

/**
 * Helper para generar CSV de inventario
 */
function generateInventoryCSV(items) {
  const headers = ['Nombre', 'Categoría', 'Unidad', 'Stock Actual', 'Stock Mínimo', 'Precio ARS', 'Precio USD', 'Ubicación', 'Proveedor', 'Obra', 'Estado'];
  const rows = items.map(item => {
    const precioARS = item.precioUnitario && item.moneda === 'ARS' ? item.precioUnitario.toString() : '';
    const precioUSD = item.precioUnitario && item.moneda === 'USD' ? item.precioUnitario.toString() : '';
    return [
      item.nombre,
      item.categoria,
      item.unidad,
      item.stockActual.toString(),
      item.stockMinimo.toString(),
      precioARS,
      precioUSD,
      item.ubicacion || '',
      item.proveedor || '',
      item.obraAsociada ? item.obraAsociada.nombre : 'General',
      item.estado
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  return csvContent;
}

/**
 * Genera un PDF de inventario (respeta includeLogoInReports de configuración)
 */
async function generateInventoryPDFReport(items, filters = {}, includeLogo = true) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ 
        margin: 50,
        size: 'A4',
        bufferPages: true,
        info: {
          Title: 'Reporte de Inventario',
          Author: 'MUROS Construcción y Negocios',
          Subject: 'Reporte de Inventario',
          Creator: 'Sistema de Control de Gastos MUROS'
        }
      });

      const buffers = [];
      let totalPages = 1;
      
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers);
        resolve(pdfBuffer);
      });
      doc.on('error', reject);

      const primaryColor = '#FF6B35';
      const darkColor = '#1E293B';
      const lightColor = '#64748B';

      const addFooter = (pageNum, totalPages) => {
        const footerY = doc.page.height - 50;
        doc.fillColor(lightColor)
           .fontSize(7)
           .font('Helvetica')
           .text(
             'MUROS Construcción y Negocios - Sistema de Control de Gastos',
             50,
             footerY - 10,
             {
               align: 'center',
               width: 495,
               height: 10,
               lineBreak: false
             }
           )
           .text(
             `Página ${pageNum} de ${totalPages}`,
             50,
             footerY,
             {
               align: 'center',
               width: 495,
               height: 10,
               lineBreak: false
             }
           );
      };

      const addPageHeader = () => {
        let logoY = 50;
        if (includeLogo) {
          const logoPath = path.join(__dirname, '..', '..', 'public', 'logo.png');
          if (fs.existsSync(logoPath)) {
            try {
              doc.image(logoPath, 50, logoY, { width: 200, height: 48 });
              logoY = 110;
            } catch (err) {
              doc.fillColor(primaryColor)
                 .fontSize(24)
                 .font('Helvetica-Bold')
                 .text('MUROS', 50, logoY, { lineBreak: false });
              doc.fillColor(lightColor)
                 .fontSize(10)
                 .font('Helvetica')
                 .text('Construcción y Negocios', 50, logoY + 25, { lineBreak: false });
              logoY = 110;
            }
          } else {
            doc.fillColor(primaryColor)
               .fontSize(24)
               .font('Helvetica-Bold')
               .text('MUROS', 50, logoY, { lineBreak: false });
            doc.fillColor(lightColor)
               .fontSize(10)
               .font('Helvetica')
               .text('Construcción y Negocios', 50, logoY + 25, { lineBreak: false });
            logoY = 110;
          }
          doc.strokeColor(primaryColor)
             .lineWidth(2)
             .moveTo(50, logoY - 5)
             .lineTo(545, logoY - 5)
             .stroke();
        }
        return logoY;
      };

      let currentY = addPageHeader();

      doc.fillColor(darkColor)
         .fontSize(18)
         .font('Helvetica-Bold')
         .text('Reporte de Inventario', 50, currentY, { align: 'left', lineBreak: false });

      const fechaGeneracion = new Date().toLocaleDateString('es-AR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      currentY += 30;
      doc.fillColor(lightColor)
         .fontSize(9)
         .font('Helvetica')
         .text(`Generado el ${fechaGeneracion}`, 50, currentY, { align: 'left', lineBreak: false });

      // Estadísticas (ARS y USD por separado; no sumar monedas)
      const totalItems = items.length;
      const lowStockItems = items.filter(item => item.stockActual <= item.stockMinimo && item.estado !== 'baja').length;
      const valorTotalARS = items
        .filter(item => item.precioUnitario && item.moneda === 'ARS')
        .reduce((sum, item) => sum + (item.stockActual * item.precioUnitario), 0);
      const valorTotalUSD = items
        .filter(item => item.precioUnitario && item.moneda === 'USD')
        .reduce((sum, item) => sum + (item.stockActual * item.precioUnitario), 0);

      currentY += 25;
      const summaryStartY = currentY;
      const summaryHeight = valorTotalARS > 0 && valorTotalUSD > 0 ? 82 : (valorTotalARS > 0 || valorTotalUSD > 0 ? 68 : 60);
      
      doc.roundedRect(50, summaryStartY, 495, summaryHeight, 5)
         .fillColor('#FFF5F0')
         .fill()
         .strokeColor(primaryColor)
         .lineWidth(1)
         .stroke();

      let summaryY = summaryStartY + 15;
      doc.fillColor(darkColor)
         .fontSize(12)
         .font('Helvetica-Bold')
         .text('RESUMEN', 65, summaryY, { lineBreak: false });

      summaryY += 20;
      doc.fontSize(10)
         .font('Helvetica')
         .text(`Total de items: ${totalItems}`, 65, summaryY, { lineBreak: false })
         .text(`Items con stock bajo: ${lowStockItems}`, 300, summaryY, { lineBreak: false });

      summaryY += 15;
      if (valorTotalARS > 0 || valorTotalUSD > 0) {
        if (valorTotalARS > 0) {
          doc.text(`Valor total ARS: $${valorTotalARS.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 65, summaryY, { lineBreak: false });
          summaryY += 14;
        }
        if (valorTotalUSD > 0) {
          doc.text(`Valor total USD: $${valorTotalUSD.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 65, summaryY, { lineBreak: false });
        }
      } else {
        doc.text('Valor total del inventario: sin precios cargados', 65, summaryY, { lineBreak: false });
      }

      // Tabla de items
      currentY = summaryStartY + summaryHeight + 20;
      const tableStartY = currentY;

      doc.fillColor('#FFFFFF')
         .roundedRect(50, currentY, 495, 25, 3)
         .fill()
         .strokeColor(primaryColor)
         .lineWidth(1)
         .stroke();

      doc.fillColor(darkColor)
         .fontSize(9)
         .font('Helvetica-Bold')
         .text('NOMBRE', 60, currentY + 8, { lineBreak: false })
         .text('CATEGORÍA', 160, currentY + 8, { lineBreak: false })
         .text('STOCK', 230, currentY + 8, { lineBreak: false })
         .text('PRECIO ARS', 290, currentY + 8, { lineBreak: false })
         .text('PRECIO USD', 370, currentY + 8, { lineBreak: false })
         .text('ESTADO', 450, currentY + 8, { lineBreak: false });

      currentY += 30;

      const categoriaLabels = {
        'material': 'Material',
        'herramienta': 'Herramienta',
        'equipo': 'Equipo',
        'insumo': 'Insumo',
        'otro': 'Otro'
      };

      const estadoLabels = {
        'disponible': 'Disponible',
        'en_uso': 'En Uso',
        'mantenimiento': 'Mantenimiento',
        'baja': 'Baja'
      };

      items.forEach((item, index) => {
        if (currentY > doc.page.height - 80) {
          doc.addPage();
          totalPages++;
          currentY = addPageHeader() + 20;
          
          doc.fillColor('#FFFFFF')
             .roundedRect(50, currentY, 495, 25, 3)
             .fill()
             .strokeColor(primaryColor)
             .lineWidth(1)
             .stroke();

          doc.fillColor(darkColor)
             .fontSize(9)
             .font('Helvetica-Bold')
             .text('NOMBRE', 60, currentY + 8, { lineBreak: false })
             .text('CATEGORÍA', 160, currentY + 8, { lineBreak: false })
             .text('STOCK', 230, currentY + 8, { lineBreak: false })
             .text('PRECIO ARS', 290, currentY + 8, { lineBreak: false })
             .text('PRECIO USD', 370, currentY + 8, { lineBreak: false })
             .text('ESTADO', 450, currentY + 8, { lineBreak: false });

          currentY += 30;
        }

        if (index % 2 === 0) {
          doc.fillColor('#F8FAFC')
             .roundedRect(50, currentY, 495, 20, 2)
             .fill();
        }

        const isLowStock = item.stockActual <= item.stockMinimo && item.estado !== 'baja';
        const stockText = `${item.stockActual} ${item.unidad}`;
        const precioARS = item.precioUnitario && item.moneda === 'ARS'
          ? `$${item.precioUnitario.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : '-';
        const precioUSD = item.precioUnitario && item.moneda === 'USD'
          ? `$${item.precioUnitario.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : '-';

        doc.fillColor(isLowStock ? '#E11D48' : darkColor)
           .fontSize(8)
           .font('Helvetica')
           .text(item.nombre.substring(0, 22), 60, currentY + 6, { lineBreak: false })
           .fillColor(darkColor)
           .text(categoriaLabels[item.categoria] || item.categoria, 160, currentY + 6, { lineBreak: false })
           .text(stockText, 230, currentY + 6, { lineBreak: false })
           .text(precioARS, 290, currentY + 6, { lineBreak: false })
           .text(precioUSD, 370, currentY + 6, { lineBreak: false })
           .text(estadoLabels[item.estado] || item.estado, 450, currentY + 6, { lineBreak: false });

        currentY += 22;
      });

      const pageRange = doc.bufferedPageRange();
      const actualPageCount = pageRange ? (pageRange.count || totalPages) : totalPages;
      const finalPageCount = Math.min(actualPageCount, totalPages);
      
      for (let i = 0; i < finalPageCount; i++) {
        try {
          doc.switchToPage(i);
          addFooter(i + 1, finalPageCount);
        } catch (err) {
          console.warn(`No se pudo agregar footer a la página ${i + 1}:`, err.message);
        }
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
