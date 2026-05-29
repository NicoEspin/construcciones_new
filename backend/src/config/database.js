import mongoose from 'mongoose';

/**
 * Configuración y conexión a MongoDB
 * 
 * Decisiones técnicas:
 * - Usamos mongoose para ODM (Object Document Mapping)
 * - Conexión con opciones optimizadas para desarrollo
 * - Manejo de errores y reconexión automática
 */
const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI no está definido en el .env');
  }
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Opciones recomendadas para evitar warnings
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
    
    // Manejo de eventos de conexión
    mongoose.connection.on('error', (err) => {
      console.error('❌ Error de MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB desconectado');
    });

  } catch (error) {
    console.error('❌ Error al conectar a MongoDB:', error.message);
    process.exit(1);
  }
};

export default connectDB;

