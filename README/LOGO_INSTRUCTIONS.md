# Instrucciones para Incorporar el Logo

## Ubicación del Logo

El logo debe colocarse en la siguiente ubicación:
```
frontend/public/logo.png
```

## Tamaño Recomendado

- **Tamaño original**: 512x512 px (PNG)
- El sistema lo redimensionará automáticamente según el contexto

## Dónde se Usará el Logo

1. **Header Desktop** (arriba a la izquierda)
   - Tamaño: 36x36 px
   - Ubicación: `frontend/src/components/layout/PrivateShell.tsx` (línea ~74)

2. **Header Mobile** (arriba a la izquierda, junto al botón hamburguesa)
   - Tamaño: 32x32 px
   - Ubicación: `frontend/src/components/layout/PrivateShell.tsx` (línea ~84)

3. **Menú Drawer** (dentro del menú hamburguesa)
   - Tamaño: 40x40 px
   - Ubicación: `frontend/src/components/layout/MenuDrawer.tsx` (línea ~53)

## Pasos para Incorporar

1. Coloca tu archivo `logo.png` (512x512 px) en `frontend/public/logo.png`

2. Descomenta y actualiza las líneas marcadas con `TODO` en:
   - `frontend/src/components/layout/PrivateShell.tsx`
   - `frontend/src/components/layout/MenuDrawer.tsx`

3. Reemplaza el código:
   ```tsx
   // Antes:
   <div className="h-9 w-9 rounded-full bg-muros-orange flex items-center justify-center text-white text-sm font-bold">
     M
   </div>
   
   // Después:
   <Image 
     src="/logo.png" 
     alt="MUROS" 
     width={36} 
     height={36}
     className="rounded-full object-cover"
   />
   ```

4. Asegúrate de importar `Image` de Next.js:
   ```tsx
   import Image from "next/image";
   ```

## Nota

El logo se mostrará en un contenedor circular. Si tu logo no es circular, considera usar `object-cover` para que se ajuste correctamente.

