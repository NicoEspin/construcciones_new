# 📊 Guía de Implementación: Gráficos con Suavizado Tipo "Montaña Rusa"

## 🎯 Objetivo

Implementar gráficos de área (mountain charts) con transiciones suaves tipo "montaña rusa" que eviten cortes bruscos y líneas rectas horizontales entre picos de datos. La línea debe bajar gradualmente y subir suavemente, creando curvas continuas y profesionales.

---

## 🔧 Implementación Técnica

### 1. Estructura de Datos

Los datos deben ser un array de objetos con la siguiente estructura:

```typescript
interface ChartDataPoint {
  period: string;           // Identificador único del período (ej: "2026-01-15")
  label: string;            // Etiqueta para el eje X (ej: "15 ene")
  ars: number | null;       // Valor en ARS (puede ser null para interpolación)
  usd: number | null;       // Valor en USD (puede ser null para interpolación)
  fechaRepresentativa?: string; // Fecha formateada para tooltips
}
```

**IMPORTANTE**: Los valores pueden ser `number | null`. Usar `null` permite que Recharts interpole suavemente.

---

### 2. Función de Suavizado

#### Función Principal: `applySmoothing`

```typescript
const applySmoothing = (
  data: Array<{ ars: number | null; usd: number | null }>, 
  key: 'ars' | 'usd'
) => {
  // 1. Encontrar todos los índices con valores > 0 (picos)
  const peaks: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const value = data[i][key];
    if (value !== null && value !== undefined && value > 0) {
      peaks.push(i);
    }
  }

  // 2. Validar que hay al menos 2 picos para suavizar
  if (peaks.length < 2) return;

  // 3. Para cada par de picos consecutivos, generar curva suave
  for (let p = 0; p < peaks.length - 1; p++) {
    const startIndex = peaks[p];
    const endIndex = peaks[p + 1];
    const startValue = data[startIndex][key] as number;
    const endValue = data[endIndex][key] as number;
    const daysBetween = endIndex - startIndex;
    
    // 4. Solo aplicar si hay días intermedios
    if (daysBetween > 1) {
      // Calcular valor mínimo intermedio (40% del menor valor)
      const minValue = Math.min(startValue, endValue) * 0.4;
      
      // 5. Aplicar interpolación suave usando función seno
      for (let i = startIndex + 1; i < endIndex; i++) {
        const t = (i - startIndex) / daysBetween; // 0 a 1
        
        if (t <= 0.5) {
          // Primera mitad: bajar desde startValue hacia minValue
          const localT = t * 2; // 0 a 1 dentro de la primera mitad
          const smoothT = Math.sin(localT * Math.PI / 2);
          data[i][key] = startValue - (startValue - minValue) * smoothT;
        } else {
          // Segunda mitad: subir desde minValue hacia endValue
          const localT = (t - 0.5) * 2; // 0 a 1 dentro de la segunda mitad
          const smoothT = Math.sin(localT * Math.PI / 2);
          data[i][key] = minValue + (endValue - minValue) * smoothT;
        }
      }
    }
  }
};
```

#### Aplicar a Ambas Series

```typescript
if (result.length > 0) {
  applySmoothing(result, 'ars');
  applySmoothing(result, 'usd');
}
```

---

### 3. Configuración de Recharts

#### Componente AreaChart

```tsx
<AreaChart 
  data={chartData} 
  margin={{ top: 10, right: 5, left: 5, bottom: 5 }}
>
  {/* Gradientes para el degrade */}
  <defs>
    <linearGradient id="colorArs" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#60A5FA" stopOpacity={0.5} />
      <stop offset="50%" stopColor="#60A5FA" stopOpacity={0.3} />
      <stop offset="100%" stopColor="#60A5FA" stopOpacity={0.05} />
    </linearGradient>
    <linearGradient id="colorUsd" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FF7A00" stopOpacity={0.5} />
      <stop offset="50%" stopColor="#FF7A00" stopOpacity={0.3} />
      <stop offset="100%" stopColor="#FF7A00" stopOpacity={0.05} />
    </linearGradient>
  </defs>

  {/* Componente Area para ARS */}
  <Area
    yAxisId="left"
    type="monotone"           // ✅ CRÍTICO: Tipo monotone para curvas suaves
    dataKey="ars"
    stroke="#60A5FA"
    strokeWidth={3}
    fillOpacity={0.8}          // Opacidad del relleno (ajustable)
    fill="url(#colorArs)"
    dot={false}
    connectNulls={true}       // ✅ CRÍTICO: Conectar valores null
    isAnimationActive={true}
    name="ARS"
  />

  {/* Componente Area para USD */}
  <Area
    yAxisId="right"
    type="monotone"           // ✅ CRÍTICO: Tipo monotone para curvas suaves
    dataKey="usd"
    stroke="#FF7A00"
    strokeWidth={3}
    fillOpacity={0.8}          // Opacidad del relleno (ajustable)
    fill="url(#colorUsd)"
    dot={false}
    connectNulls={true}       // ✅ CRÍTICO: Conectar valores null
    isAnimationActive={true}
    name="USD"
  />
</AreaChart>
```

#### Propiedades Críticas

| Propiedad | Valor | Propósito |
|----------|-------|-----------|
| `type="monotone"` | Obligatorio | Crea curvas suaves en lugar de líneas rectas |
| `connectNulls={true}` | Obligatorio | Permite que Recharts interpole valores `null` |
| `fillOpacity` | 0.8 (ajustable) | Controla la visibilidad del degrade |
| `dot={false}` | Opcional | Oculta puntos individuales para diseño más limpio |

---

### 4. Cálculo de Máximos (Ignorar null)

```typescript
// Calcular máximos para los ejes Y (ignorar null)
const maxArs = Math.max(
  ...chartData.map(d => (d.ars !== null && d.ars !== undefined ? d.ars : 0)), 
  0
);
const maxUsd = Math.max(
  ...chartData.map(d => (d.usd !== null && d.usd !== undefined ? d.usd : 0)), 
  0
);
```

---

## 📐 Parámetros Ajustables

### Porcentaje del Valor Mínimo

```typescript
const minValue = Math.min(startValue, endValue) * 0.4; // 40%
```

**Valores recomendados:**
- `0.3` (30%): Curva más pronunciada, baja más
- `0.4` (40%): **Recomendado** - Balance entre suavidad y visibilidad
- `0.5` (50%): Curva más suave, baja menos

### Opacidad del Relleno (fillOpacity)

```typescript
fillOpacity={0.8} // Base cuando está activo
fillOpacity={0.1} // Cuando la otra línea está activa (overlay)
```

**Valores recomendados:**
- `0.6-0.7`: Degrade más sutil
- `0.8`: **Recomendado** - Degrade visible pero no excesivo
- `0.9-1.0`: Degrade muy marcado

### Opacidad del Gradiente (linearGradient)

```typescript
<stop offset="0%" stopOpacity={0.5} />   // Inicio: más opaco
<stop offset="50%" stopOpacity={0.3} />  // Medio: intermedio
<stop offset="100%" stopOpacity={0.05} /> // Final: casi transparente
```

**Ajustes:**
- Aumentar `stopOpacity` en `offset="0%"` para degrade más visible
- Aumentar `stopOpacity` en `offset="100%"` para que no termine completamente transparente

---

## 🎨 Efecto Visual Esperado

### Antes (Sin Suavizado)
- ❌ Líneas rectas horizontales entre picos
- ❌ Caídas bruscas a cero
- ❌ Transiciones abruptas

### Después (Con Suavizado)
- ✅ Curvas suaves tipo "montaña rusa"
- ✅ Baja gradualmente (no hasta cero)
- ✅ Sube suavemente hacia el siguiente pico
- ✅ Transiciones continuas y profesionales

---

## 🔄 Flujo Completo de Implementación

1. **Generar períodos base** (con valores 0 iniciales)
2. **Agregar datos reales** (valores > 0 en los picos)
3. **Aplicar suavizado** (`applySmoothing` para cada serie)
4. **Configurar Recharts** con `type="monotone"` y `connectNulls={true}`
5. **Ajustar parámetros** según necesidad visual

---

## ⚠️ Consideraciones Importantes

### 1. Tipos de Datos
- Los valores pueden ser `number | null`
- `null` permite interpolación suave
- `0` crea caídas bruscas (evitar en períodos intermedios)

### 2. Validaciones
- Verificar que hay al menos 2 picos antes de suavizar
- Validar que `daysBetween > 1` antes de interpolar
- Manejar casos edge (un solo pico, sin picos, etc.)

### 3. Rendimiento
- El suavizado se aplica una vez al procesar datos
- No afecta el rendimiento de renderizado
- Usar `useMemo` para evitar recálculos innecesarios

### 4. Compatibilidad
- Funciona para cualquier rango temporal (día, semana, mes)
- Se aplica independientemente a cada serie (ARS, USD)
- Compatible con tooltips personalizados

---

## 📝 Ejemplo Completo

```typescript
// 1. Generar datos base
const result = generatePeriods(timeRange);

// 2. Agregar gastos reales
expenses.forEach(expense => {
  const period = findPeriod(expense.fecha);
  if (expense.moneda === "ARS") {
    result[period].ars += expense.monto;
  } else {
    result[period].usd += expense.monto;
  }
});

// 3. Aplicar suavizado
applySmoothing(result, 'ars');
applySmoothing(result, 'usd');

// 4. Usar en Recharts
<AreaChart data={result}>
  <Area type="monotone" connectNulls={true} ... />
</AreaChart>
```

---

## 🎯 Checklist de Implementación

- [ ] Estructura de datos con `number | null`
- [ ] Función `applySmoothing` implementada
- [ ] Aplicada a todas las series (ARS, USD, etc.)
- [ ] Recharts configurado con `type="monotone"`
- [ ] Recharts configurado con `connectNulls={true}`
- [ ] Gradientes configurados con opacidades adecuadas
- [ ] `fillOpacity` ajustado según diseño
- [ ] Cálculo de máximos ignora valores `null`
- [ ] Tooltips manejan valores interpolados correctamente
- [ ] Probado con diferentes rangos temporales (día, semana, mes)

---

## 🔗 Referencias

- **Componente de ejemplo**: `frontend/src/components/dashboard/ExpenseTrendChart.tsx`
- **Librería**: Recharts (https://recharts.org/)
- **Documentación Recharts**: https://recharts.org/en-US/api/Area

---

**Última actualización**: Enero 2026
**Versión**: 1.0
