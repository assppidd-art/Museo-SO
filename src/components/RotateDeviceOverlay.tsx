import { useState, useEffect, useRef } from 'react';
import { Smartphone, X } from 'lucide-react';

interface Props {
  /** Nombre del sistema que se está simulando, ej: "MS-DOS", "Windows XP" */
  systemName: string;
  /** Ancho lógico del simulador para calcular el scale en móvil horizontal.
   *  Si no se pasa, no se aplica scale (solo muestra overlay en vertical). */
  baseWidth?: number;
  /** Contenido del simulador */
  children: React.ReactNode;
}

/**
 * Envuelve un simulador de PC.
 * - En móvil VERTICAL: muestra overlay "gira el dispositivo".
 * - En móvil HORIZONTAL: escala el contenido automáticamente si se pasa `baseWidth`.
 * - En desktop/tablet: renderiza normal sin cambios.
 */
export default function RotateDeviceOverlay({ systemName, baseWidth, children }: Props) {
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [scale, setScale] = useState(1);
  const [dismissed, setDismissed] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number | null>(null);

  useEffect(() => {
    const check = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w < 768;
      const isPortrait = h > w;
      setIsPortraitMobile(isMobile && isPortrait);

      // Solo aplicar scale si se pasó baseWidth y estamos en móvil horizontal
      if (baseWidth && isMobile && !isPortrait) {
        const available = w * 0.96; // 96% del ancho disponible
        const newScale = Math.min(1, available / baseWidth);
        setScale(newScale);
      } else {
        setScale(1);
      }
    };
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, [baseWidth]);

  // Medir la altura real del contenido cuando hay scale
  useEffect(() => {
    if (scale === 1 || !wrapperRef.current) return;
    const measure = () => {
      if (wrapperRef.current) {
        setContentHeight(wrapperRef.current.scrollHeight);
      }
    };
    measure();
    const t = setTimeout(measure, 300);
    return () => clearTimeout(t);
  }, [scale, children]);

  // Resetear 'dismissed' cuando el usuario vuelve a portrait
  useEffect(() => {
    if (!isPortraitMobile) setDismissed(false);
  }, [isPortraitMobile]);

  // === MODO OVERLAY (móvil vertical) ===
  if (isPortraitMobile && !dismissed) {
    return (
      <div className="relative rounded-xl overflow-hidden border border-white/10 bg-[#0a0a0f]">
        {/* Preview borroso de fondo */}
        <div className="absolute inset-0 opacity-20 blur-md pointer-events-none select-none" aria-hidden>
          {children}
        </div>

        {/* Overlay con mensaje */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-[340px] p-6 text-center">
          <div className="relative mb-6">
            <div
              className="w-16 h-24 rounded-2xl border-4 border-cyan-400 flex items-center justify-center bg-cyan-500/10"
              style={{ animation: 'rotate-hint 2.4s ease-in-out infinite' }}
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

  // === MODO NORMAL (desktop o móvil horizontal) ===
  // Si no hay scale aplicable, renderizamos el children tal cual
  if (scale === 1 || !baseWidth) {
    return <>{children}</>;
  }

  // Con scale: envolvemos en un contenedor que reserve la altura correcta
  return (
    <div
      className="relative w-full overflow-hidden"
      style={{
        height: contentHeight ? `${contentHeight * scale}px` : undefined,
      }}
    >
      <div
        ref={wrapperRef}
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          width: `${baseWidth}px`,
          transition: 'transform 0.2s ease',
        }}
      >
        {children}
      </div>
    </div>
  );
}