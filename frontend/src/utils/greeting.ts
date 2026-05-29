/**
 * Helper para generar saludos contextuales según la hora del día
 */

export function getGreeting(nombre?: string): string {
  const hora = new Date().getHours();
  let saludo = "";
  let carita = "";

  if (hora >= 5 && hora < 12) {
    saludo = "Buen día";
    carita = " :)";
  } else if (hora >= 12 && hora < 19) {
    saludo = "Buenas tardes";
    carita = " :D";
  } else {
    saludo = "Buenas noches";
    carita = " :]";
  }

  if (nombre) {
    return `${saludo}, ${nombre}${carita}`;
  }

  return saludo;
}

/** Hora en formato 24 hs con sufijo "hs" (ej. "18:06 hs") */
export function getCurrentTime(): string {
  const t = new Date().toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  return `${t} hs`;
}

