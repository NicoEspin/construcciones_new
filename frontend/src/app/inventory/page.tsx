"use client";

import Link from "next/link";
import { PrivateShell } from "@components/layout/PrivateShell";

export default function InventoryPage() {
  return (
    <PrivateShell>
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/15 px-8 py-10 text-center max-w-sm">
          <p className="text-xl font-semibold text-white mb-2">Inventario</p>
          <p className="text-white/70 text-base">Próximamente</p>
          <Link
            href="/dashboard"
            className="inline-block mt-6 px-5 py-2.5 bg-muros-orange/90 hover:bg-muros-orange text-white rounded-xl text-sm font-medium transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </PrivateShell>
  );
}
