import dotenv from 'dotenv';
import app from './src/app.js';
import connectDB from './src/config/database.js';

/**
 * Servidor principal
 * 
 * Decisiones técnicas:
 * - Separación de app.js y server.js para testing
 * - Conexión a DB antes de iniciar servidor
 * - Manejo de errores no capturados
 */

// Cargar variables de entorno (por seguridad, también aquí)
dotenv.config();

const PORT = process.env.PORT || 3001;
const HOST = '0.0.0.0'; // Escuchar en todas las interfaces para acceso desde red local

// Conectar a MongoDB
connectDB();

// Iniciar servidor
app.listen(PORT, HOST, () => {
  console.log(`🚀 Servidor corriendo en ${HOST}:${PORT}`);
  console.log(`📡 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  // Nota: La IP local puede cambiar (DHCP). Verificar con: ipconfig o Get-NetIPAddress
  console.log(`🌐 Accesible desde: http://localhost:${PORT} y http://[IP_LOCAL]:${PORT}`);
  console.log(`🔗 CORS configurado para: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

// Manejo de errores no capturados
process.on('unhandledRejection', (err) => {
  console.error('❌ Error no manejado:', err);
  process.exit(1);
});

