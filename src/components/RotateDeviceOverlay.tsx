import { useState, useEffect } from 'react';
import { Smartphone, X } from 'lucide-react';

interface Props {
  /** Nombre del sistema que se está simulando, ej: "MS-DOS", "Windows XP" */
  systemName: string;
  /** Contenido del simulador */
  children: React.ReactNode;
}

/**
 * Envuelve un simulador de PC. Si el usuario está en un móvil en vertical,
 * muestra un overlay pidiendo que gire el celular. El usuario puede saltarlo.
 */
export default function RotateDeviceOverlay({ systemName, children }: Props) {
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const check = () => {
      const isMobile = window.innerWidth < 768;
      const isPortrait = window.innerHeight > window.innerWidth;
      setIsPortraitMobile(isMobile && isPortrait);
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  // Resetear 'dismissed' cuando el usuario gira el celular (landscape)
  useEffect(() => {
    if (!isPortraitMobile) setDismissed(false);
  }, [isPortraitMobile]);

  if (!isPortraitMobile || dismissed) {
    return <>{children}</>;
  }

  return (
    <div className="relative rounded-xl overflow-hidden border border-white/10 bg-[#0a0a0f]">
      {/* Preview borroso de fondo para que no se vea "vacío" */}
      <div className="absolute inset-0 opacity-20 blur-md pointer-events-none select-none" aria-hidden>
        {children}
      </div>

      {/* Overlay con mensaje */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-[340px] p-6 text-center">
        <div className="relative mb-6">
          {/* Celular animado girando */}
          <div
            className="w-16 h-24 rounded-2xl border-4 border-cyan-400 flex items-center justify-center bg-cyan-500/10"
            style={{
              animation: 'rotate-hint 2.4s ease-in-out infinite',
            }}
          >
            <Smartphone size={28} className="text-cyan-400" />
          </div>
        </div>

        <h3 className="text-white text-lg font-bold mb-2">
          Gira tu dispositivo 📱↻
        </h3>
        <p className="text-slate-300 text-sm max-w-xs leading-relaxed mb-1">
          El simulador de <b className="text-cyan-300">{systemName}</b> se ve mejor en horizontal.
        </p>
        <p className="text-slate-500 text-xs mb-6">
          Pon tu celular de lado para una experiencia completa.
        </p>

        <button
          onClick={() => setDismissed(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition"
        >
          <X size={12} /> Ver de todos modos
        </button>
      </div>

      {/* Keyframes de rotación */}
      <style>{`
        @keyframes rotate-hint {
          0%, 20%   { transform: rotate(0deg); }
          40%, 60%  { transform: rotate(90deg); }
          80%, 100% { transform: rotate(0deg); }
        }
      `}</style>
    </div>
  );
}