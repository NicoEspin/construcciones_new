# 🔄 Migración: Agregar Campo `creadoPor` a Obras Existentes

## ⚠️ Importante

Se agregó el campo `creadoPor` al modelo `Project`. Las obras existentes en la base de datos **NO tienen este campo**, lo que puede causar errores.

## 🔧 Solución

### Opción 1: Script de Migración (Recomendado)

Ejecutar un script para asignar un creador a todas las obras existentes:

```javascript
// backend/scripts/migrate-projects-creator.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Project from '../src/models/Project.js';
import User from '../src/models/User.js';

dotenv.config();

async function migrateProjects() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // Obtener el primer admin como creador por defecto
    const firstAdmin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
    
    if (!firstAdmin) {
      console.error('❌ No se encontró ningún admin en la base de datos');
      process.exit(1);
    }

    // Actualizar todas las obras sin creador
    const result = await Project.updateMany(
      { creadoPor: { $exists: false } },
      { $set: { creadoPor: firstAdmin._id } }
    );

    console.log(`✅ ${result.modifiedCount} obras actualizadas con creador: ${firstAdmin.email}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en migración:', error);
    process.exit(1);
  }
}

migrateProjects();
```

**Ejecutar:**
```bash
cd backend
node scripts/migrate-projects-creator.js
```

### Opción 2: Reset Manual (Solo en Desarrollo)

Si estás en desarrollo y puedes resetear los datos:

1. Eliminar todas las obras existentes
2. Crear nuevas obras (ahora incluirán `creadoPor` automáticamente)

---

## 📝 Nota

- Las obras nuevas **SÍ incluyen** `creadoPor` automáticamente
- Las obras existentes necesitan migración
- El campo es **requerido** en el modelo, pero MongoDB permite documentos sin él hasta la primera actualización

