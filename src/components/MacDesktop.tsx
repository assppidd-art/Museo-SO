import { useRef, useState, useCallback, useEffect } from 'react';

type AppId = 'macwrite' | 'macpaint' | 'disco' | 'papelera';

interface DesktopIcon {
  id: AppId;
  label: string;
  x: number;
  y: number;
  art: string; // inline SVG path
}

interface WinState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

let zCounter = 10;
let winCounter = 0;

function playClickSound() {
  const audio = new Audio('/mac-click.mp3');
  audio.volume = 0.4;
  audio.play().catch(() => {});
}

const ICONS: DesktopIcon[] = [
  {
    id: 'macwrite',
    label: 'MacWrite',
    x: 24,
    y: 20,
    art: 'M4 4h24v24H4z M4 4h24 M4 9h24 M4 14h24 M4 19h24',
  },
  {
    id: 'macpaint',
    label: 'MacPaint',
    x: 24,
    y: 90,
    art: 'M4 4h24v24H4z M10 10h12v12H10z',
  },
  {
    id: 'disco',
    label: 'Disco',
    x: 24,
    y: 160,
    art: 'M16 4a12 12 0 100 24 12 12 0 000-24z M16 12a4 4 0 100 8 4 4 0 000-8z',
  },
  {
    id: 'papelera',
    label: 'Papelera',
    x: 24,
    y: 230,
    art: 'M6 8h20v2H6z M8 10h16l-1 18H9z M12 6h8v2h-8z',
  },
];

function IconSvg({ art, size = 32 }: { art: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" style={{ imageRendering: 'pixelated' }}>
      <path d={art} fill="#000" stroke="#000" strokeWidth="1" />
    </svg>
  );
}

const TITLES: Record<AppId, string> = {
  macwrite: 'MacWrite — Documento 1',
  macpaint: 'MacPaint — Lienzo',
  disco: 'Disco',
  papelera: 'Papelera',
};

const SIZES: Record<AppId, { w: number; h: number }> = {
  macwrite: { w: 340, h: 240 },
  macpaint: { w: 360, h: 280 },
  disco: { w: 280, h: 180 },
  papelera: { w: 240, h: 160 },
};

export default function MacDesktop() {
  const [icons, setIcons] = useState<DesktopIcon[]>(ICONS);
  const [windows, setWindows] = useState<WinState[]>([]);
  const [selected, setSelected] = useState<AppId | null>(null);
  const dragRef = useRef<{
    kind: 'icon' | 'window';
    id: string;
    offX: number;
    offY: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const focusWindow = useCallback((id: string) => {
    zCounter += 1;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, z: zCounter } : w))
    );
  }, []);

  const openApp = useCallback(
    (appId: AppId) => {
      // If already open, focus it instead of duplicating
      const existing = windows.find((w) => w.appId === appId);
      if (existing) {
        focusWindow(existing.id);
        return;
      }
      winCounter += 1;
      zCounter += 1;
      const size = SIZES[appId];
      const offset = (winCounter % 4) * 24;
      const win: WinState = {
        id: `win-${winCounter}`,
        appId,
        title: TITLES[appId],
        x: 120 + offset,
        y: 30 + offset,
        w: size.w,
        h: size.h,
        z: zCounter,
      };
      setWindows((prev) => [...prev, win]);
    },
    [windows, focusWindow]
  );

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const onPointerDownIcon = (e: React.PointerEvent, icon: DesktopIcon) => {
    e.stopPropagation();
    setSelected(icon.id);
    dragRef.current = { kind: 'icon', id: icon.id, offX: e.clientX, offY: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerDownWindow = (e: React.PointerEvent, win: WinState) => {
    e.stopPropagation();
    focusWindow(win.id);
    dragRef.current = {
      kind: 'window',
      id: win.id,
      offX: e.clientX - win.x,
      offY: e.clientY - win.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (drag.kind === 'icon') {
      setIcons((prev) =>
        prev.map((ic) =>
          ic.id === drag.id
            ? { ...ic, x: Math.max(0, Math.min(rect.width - 60, px - 16)), y: Math.max(0, Math.min(rect.height - 60, py - 16)) }
            : ic
        )
      );
    } else {
      setWindows((prev) =>
        prev.map((w) =>
          w.id === drag.id
            ? {
                ...w,
                x: Math.max(0, Math.min(rect.width - w.w, px - drag.offX)),
                y: Math.max(0, Math.min(rect.height - w.h, py - drag.offY)),
              }
            : w
        )
      );
    }
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  // double click handling for icons
  const lastClickRef = useRef<{ id: AppId; time: number } | null>(null);
  const onIconClick = (id: AppId) => {
    playClickSound();
    setSelected(id);
    const now = Date.now();
    if (lastClickRef.current && lastClickRef.current.id === id && now - lastClickRef.current.time < 350) {
      openApp(id);
      lastClickRef.current = null;
    } else {
      lastClickRef.current = { id, time: now };
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerDown={() => setSelected(null)}
      className="relative w-full h-[460px] sm:h-[520px] overflow-hidden border-2 border-black"
      style={{
        background: '#D4D4D4',
        backgroundImage: 'radial-gradient(#999 1px, transparent 1px)',
        backgroundSize: '4px 4px',
        fontFamily: '"Chicago", "Charcoal", "Geneva", "Verdana", sans-serif',
        cursor: 'default',
        userSelect: 'none',
      }}
    >
      {/* menu bar */}
      <div className="absolute top-0 left-0 right-0 h-5 bg-white border-b border-black flex items-center px-2 text-[11px] z-[9999]">
        <span className="font-bold">File</span>
        <span className="ml-3">Edit</span>
        <span className="ml-3">View</span>
        <span className="ml-3">Special</span>
        <span className="ml-auto pr-1">🖥 Macintosh 128K</span>
      </div>

      {/* desktop icons */}
      <div className="absolute inset-0 pt-5">
        {icons.map((icon) => (
          <button
            key={icon.id}
            onPointerDown={(e) => onPointerDownIcon(e, icon)}
            onClick={() => onIconClick(icon.id)}
            className="absolute flex flex-col items-center w-[60px] gap-1"
            style={{ left: icon.x, top: icon.y }}
          >
            <span
              className="p-1"
              style={{
                background: selected === icon.id ? '#000' : 'transparent',
              }}
            >
              <IconSvg
                art={icon.art}
                size={32}
              />
            </span>
            <span
              className="text-[11px] leading-tight text-center px-1"
              style={{
                color: selected === icon.id ? '#fff' : '#000',
                background: selected === icon.id ? '#000' : 'transparent',
              }}
            >
              {icon.label}
            </span>
          </button>
        ))}
      </div>

      {/* windows */}
      {windows.map((win) => (
        <MacWindow
          key={win.id}
          win={win}
          onPointerDownTitle={onPointerDownWindow}
          onClose={() => closeWindow(win.id)}
        />
      ))}

      {/* hint */}
      {windows.length === 0 && (
        <div className="absolute bottom-3 right-3 text-[11px] text-black/70 bg-white/70 border border-black/40 px-2 py-1">
          Doble clic en un icono para abrirlo · arrastra los iconos
        </div>
      )}
    </div>
  );
}

function MacWindow({
  win,
  onPointerDownTitle,
  onClose,
}: {
  win: WinState;
  onPointerDownTitle: (e: React.PointerEvent, win: WinState) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute border-2 border-black bg-white"
      style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* title bar */}
      <div
        onPointerDown={(e) => onPointerDownTitle(e, win)}
        className="relative h-[18px] bg-[#E8E8E8] border-b-2 border-black flex items-center justify-center cursor-move"
      >
        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute left-1 top-1/2 -translate-y-1/2 w-[12px] h-[12px] border border-black bg-white hover:bg-[#ccc]"
          aria-label="Cerrar"
        />
        <span className="text-[11px] font-bold text-black px-6 truncate">{win.title}</span>
      </div>

      {/* content */}
      <div className="relative w-full" style={{ height: win.h - 20 }}>
        {win.appId === 'macwrite' && <MacWriteContent />}
        {win.appId === 'macpaint' && <MacPaintContent />}
        {win.appId === 'disco' && <DiscoContent />}
        {win.appId === 'papelera' && <PapeleraContent />}
      </div>
    </div>
  );
}

function MacWriteContent() {
  return (
    <textarea
      autoFocus
      spellCheck={false}
      defaultValue="Escribe aquí, como en 1984."
      className="w-full h-full p-2 text-[13px] text-black bg-white outline-none resize-none border-0"
      style={{ fontFamily: '"Chicago", "Geneva", "Verdana", sans-serif', lineHeight: '1.5' }}
    />
  );
}

function MacPaintContent() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  const pos = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const start = (e: React.PointerEvent) => {
    drawing.current = true;
    last.current = pos(e);
    draw(e);
  };

  const draw = (e: React.PointerEvent) => {
    if (!drawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const p = pos(e);
    ctx.fillStyle = '#000';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    if (last.current) {
      ctx.beginPath();
      ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    } else {
      ctx.fillRect(p.x, p.y, 2, 2);
    }
    last.current = p;
  };

  const stop = () => {
    drawing.current = false;
    last.current = null;
  };

  useEffect(() => {
    const c = canvasRef.current;
    if (c) {
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={356}
      height={258}
      onPointerDown={start}
      onPointerMove={draw}
      onPointerUp={stop}
      onPointerLeave={stop}
      className="block bg-white cursor-crosshair"
      style={{ touchAction: 'none' }}
    />
  );
}

function DiscoContent() {
  return (
    <div className="w-full h-full bg-white p-3 text-[12px] text-black flex flex-col gap-2 overflow-y-auto">
      <div className="font-bold border-b border-black/40 pb-1">Contenido del disco:</div>
      <ul className="leading-relaxed">
        <li>📁 Sistema</li>
        <li>📄 Documento 1</li>
        <li>📄 Carta.txt</li>
        <li>🎨 Dibujo.paint</li>
        <li>📊 Notas</li>
      </ul>
      <div className="mt-auto text-[11px] text-black/70 border-t border-black/30 pt-1">
        400 KB · 128 KB libres
      </div>
    </div>
  );
}

function PapeleraContent() {
  return (
    <div className="w-full h-full bg-white flex items-center justify-center text-[12px] text-black/70">
      La papelera está vacía.
    </div>
  );
}
