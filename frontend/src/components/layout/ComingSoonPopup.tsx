"use client";

interface ComingSoonPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export function ComingSoonPopup({ isOpen, onClose, title = "Próximamente" }: ComingSoonPopupProps) {
  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 z-[200]"
        onClick={onClose}
        aria-hidden
      />
      <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white/15 backdrop-blur-xl rounded-2xl border border-white/20 px-6 py-5 text-center max-w-xs pointer-events-auto shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="text-lg font-semibold text-white">{title}</p>
          <p className="text-white/70 text-sm mt-1">Próximamente</p>
          <button
            onClick={onClose}
            className="mt-4 w-full px-4 py-2.5 bg-muros-orange/90 hover:bg-muros-orange text-white rounded-xl text-sm font-medium transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </>
  );
}
