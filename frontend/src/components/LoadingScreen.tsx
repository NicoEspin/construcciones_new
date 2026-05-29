"use client";

import Image from "next/image";

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

/**
 * Componente de pantalla de carga unificada
 * 
 * Muestra el logo de la empresa sobre fondo naranja (#f07e0e)
 * Solo se usa en momentos importantes: inicio de sesión, recarga de página, verificación de sesión
 * 
 * Optimizado para evitar parpadeo:
 * - fixed position para evitar layout shift
 * - priority loading de imagen
 * - fondo sólido inmediato
 */
export function LoadingScreen({ message, fullScreen = true }: LoadingScreenProps) {
  const containerClass = fullScreen 
    ? "min-h-screen flex items-center justify-center fixed inset-0 z-50"
    : "flex items-center justify-center py-8";

  return (
    <div 
      className={containerClass}
      style={{ backgroundColor: "#f07e0e" }}
    >
      <div className="flex flex-col items-center justify-center px-4">
        <div className="mb-6">
          <Image
            src="/logo03.png"
            alt="MUROS Construcción y Negocios"
            width={260}
            height={110}
            className="object-contain w-64 md:w-72 lg:w-80 h-auto"
            priority
            unoptimized
          />
        </div>
        {message && (
          <p className="text-white text-sm font-medium opacity-90">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
