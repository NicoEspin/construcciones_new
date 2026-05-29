import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Project from '../src/models/Project.js';
import User from '../src/models/User.js';

dotenv.config();

/**
 * Script de migración: Asignar creador a obras existentes
 * 
 * Este script asigna el primer admin como creador a todas las obras
 * que no tienen el campo creadoPor.
 * 
 * Ejecutar: node scripts/migrate-projects-creator.js
 */
async function migrateProjects() {
  try {
    console.log('🔄 Iniciando migración de obras...');
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // Obtener el primer admin como creador por defecto
    const firstAdmin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
    
    if (!firstAdmin) {
      console.error('❌ No se encontró ningún admin en la base de datos');
      process.exit(1);
    }

    console.log(`📋 Usando admin: ${firstAdmin.email} como creador por defecto`);

    // Contar obras sin creador
    const countWithoutCreator = await Project.countDocuments({ 
      creadoPor: { $exists: false } 
    });
    
    console.log(`📊 Obras sin creador: ${countWithoutCreator}`);

    if (countWithoutCreator === 0) {
      console.log('✅ Todas las obras ya tienen creador asignado');
      await mongoose.disconnect();
      process.exit(0);
    }

    // Actualizar todas las obras sin creador
    const result = await Project.updateMany(
      { creadoPor: { $exists: false } },
      { $set: { creadoPor: firstAdmin._id } }
    );

    console.log(`✅ ${result.modifiedCount} obras actualizadas con creador: ${firstAdmin.email}`);
    
    await mongoose.disconnect();
    console.log('✅ Migración completada');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en migración:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

migrateProjects();

