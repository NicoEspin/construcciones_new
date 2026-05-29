/**
 * Utilidades para manejar cookies de forma segura
 * Las cookies persisten mejor que localStorage, especialmente en móviles
 */

/**
 * Establece una cookie con expiración
 * @param name Nombre de la cookie
 * @param value Valor de la cookie
 * @param days Días hasta que expire (por defecto 30 días)
 */
export function setCookie(name: string, value: string, days: number = 30): void {
  if (typeof window === "undefined") return;

  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000); // Convertir días a milisegundos

  // Configurar cookie con SameSite=Lax para permitir compartir entre ventanas
  // Lax es seguro y permite que las cookies se compartan cuando el usuario navega desde un enlace externo
  // Secure solo en HTTPS (en desarrollo no funciona)
  const isProduction = process.env.NODE_ENV === "production";
  const secureFlag = isProduction ? "; Secure" : "";
  
  document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax${secureFlag}`;
}

/**
 * Obtiene el valor de una cookie
 * @param name Nombre de la cookie
 * @returns Valor de la cookie o null si no existe
 */
export function getCookie(name: string): string | null {
  if (typeof window === "undefined") return null;

  const nameEQ = name + "=";
  const cookies = document.cookie.split(";");

  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i];
    while (cookie.charAt(0) === " ") {
      cookie = cookie.substring(1, cookie.length);
    }
    if (cookie.indexOf(nameEQ) === 0) {
      return cookie.substring(nameEQ.length, cookie.length);
    }
  }

  return null;
}

/**
 * Elimina una cookie
 * @param name Nombre de la cookie
 */
export function deleteCookie(name: string): void {
  if (typeof window === "undefined") return;

  // Establecer expiración en el pasado para eliminar la cookie
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
}

