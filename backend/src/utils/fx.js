/**
 * Utilidades para manejo de tipo de cambio ARS/USD
 *
 * Decisiones técnicas:
 * - Usamos DolarAPI (https://dolarapi.com/v1/dolares/oficial) como fuente principal.
 * - Tomamos SIEMPRE el valor de venta del dólar OFICIAL.
 * - Devolvemos la tasa como "ARS por 1 USD" (ej: 1200 = 1 USD = 1200 ARS).
 * - La función es un wrapper simple para poder cambiar la fuente en el futuro.
 */

const DEFAULT_FX_SOURCE = "dolarapi-oficial";

export async function getUsdArsRate() {
  // Permitir sobreescribir la URL vía variable de entorno si en el futuro
  // queremos usar blue / MEP / otra fuente.
  const defaultUrl = "https://dolarapi.com/v1/dolares/oficial";
  const url = process.env.USD_ARS_API_URL || defaultUrl;

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error(`Error al obtener tasa USD/ARS desde DolarAPI: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();

  // Según la documentación de DolarAPI, el campo "venta" representa
  // el valor de venta del dólar en ARS.
  const rate = data?.venta;

  if (!rate || typeof rate !== "number" || rate <= 0) {
    throw new Error("Respuesta inválida de DolarAPI para tasa USD/ARS");
  }

  return {
    rate,          // ARS por 1 USD
    source: DEFAULT_FX_SOURCE
  };
}


