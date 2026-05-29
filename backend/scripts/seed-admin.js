import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';

dotenv.config();

const EMAIL = 'info@murosnegocios.com';

/**
 * Crea o actualiza el usuario administrador corporativo.
 *
 * Contraseña: variable SEED_ADMIN_PASSWORD en .env (recomendado).
 * Si no está definida, usa la de desarrollo documentada en env.example.txt.
 *
 * Ejecutar desde backend/: npm run seed:admin
 */
async function seedAdmin() {
  const password =
    process.env.SEED_ADMIN_PASSWORD || 'MurosInfo2024!';

  if (password.length < 6) {
    console.error('❌ SEED_ADMIN_PASSWORD debe tener al menos 6 caracteres');
    process.exit(1);
  }

  if (!process.env.MONGODB_URI) {
    console.error('❌ Falta MONGODB_URI en .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    let user = await User.findOne({ email: EMAIL });

    if (user) {
      user.password = password;
      user.role = 'admin';
      if (!user.nombre) user.nombre = 'MUROS';
      await user.save();
      console.log(`✅ Usuario existente actualizado: ${EMAIL} (rol admin)`);
    } else {
      await User.create({
        email: EMAIL,
        password,
        nombre: 'MUROS',
        apellido: '',
        role: 'admin'
      });
      console.log(`✅ Usuario creado: ${EMAIL} (rol admin)`);
    }

    if (!process.env.SEED_ADMIN_PASSWORD) {
      console.warn(
        '⚠️  Usando contraseña por defecto de desarrollo. Definí SEED_ADMIN_PASSWORD en .env y volvé a ejecutar para cambiarla.'
      );
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}

seedAdmin();
