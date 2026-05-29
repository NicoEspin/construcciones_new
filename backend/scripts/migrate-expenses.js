/**
 * Script de migración para asignar creadoPor a gastos existentes
 * 
 * Uso: node scripts/migrate-expenses.js
 * 
 * Este script asigna el primer usuario admin encontrado a todos los gastos
 * que no tienen creadoPor. Si no hay usuarios, no hace nada.
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Expense from '../src/models/Expense.js';
import User from '../src/models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function migrateExpenses() {
  try {
    // Conectar a MongoDB
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      console.error('❌ MONGODB_URI no está definida en .env');
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log('✅ Conectado a MongoDB');

    // Buscar el primer usuario admin (o el primer usuario si no hay admin)
    const adminUser = await User.findOne({ role: 'admin' }) || await User.findOne();
    
    if (!adminUser) {
      console.log('⚠️  No hay usuarios en la base de datos. No se puede migrar.');
      await mongoose.disconnect();
      return;
    }

    console.log(`📌 Usando usuario: ${adminUser.email} (${adminUser.role || 'user'})`);

    // Buscar gastos sin creadoPor
    const expensesWithoutCreator = await Expense.find({ creadoPor: { $exists: false } });
    
    if (expensesWithoutCreator.length === 0) {
      console.log('✅ Todos los gastos ya tienen creadoPor asignado.');
      await mongoose.disconnect();
      return;
    }

    console.log(`📊 Encontrados ${expensesWithoutCreator.length} gastos sin creadoPor`);

    // Actualizar todos los gastos
    const result = await Expense.updateMany(
      { creadoPor: { $exists: false } },
      { $set: { creadoPor: adminUser._id } }
    );

    console.log(`✅ Migración completada: ${result.modifiedCount} gastos actualizados`);
    
    await mongoose.disconnect();
    console.log('✅ Desconectado de MongoDB');
    
  } catch (error) {
    console.error('❌ Error durante la migración:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Ejecutar migración
migrateExpenses();

