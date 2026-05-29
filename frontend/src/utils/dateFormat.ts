/**
 * Formatea la hora según la preferencia del usuario (24hs o 12hs).
 * 24hs: "18:06 hs"
 * 12hs: "12:40 p. m." (español, mismo idioma que el resto del sistema)
 */
export function formatTime(date: Date, format: "24hs" | "12hs"): string {
  if (format === "24hs") {
    const t = date.toLocaleTimeString("es-AR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    return `${t} hs`;
  }
  const t = date.toLocaleTimeString("es-AR", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
  return t;
}
