import { useRef, useState, useCallback, useEffect } from 'react';

type AppId = 'macwrite' | 'macpaint' | 'disco' | 'papelera';
type MenuId = 'apple' | 'file' | 'edit' | 'view' | 'special';

interface MenuItem {
  label: string;
  action?: () => void;
  separator?: boolean;
  disabled?: boolean;
}

interface DesktopIcon {
  id: AppId;
  label: string;
  x: number;
  y: number;
  art: string;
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
  try {
    const audio = new Audio('/mac-click.mp3');
    audio.volume = 0.4;
    audio.play().catch(() => {});
  } catch {}
}

const ICONS: DesktopIcon[] = [
  { id: 'macwrite', label: 'MacWrite', x: 24, y: 20, art: 'M4 4h24v24H4z M4 4h24 M4 9h24 M4 14h24 M4 19h24' },
  { id: 'macpaint', label: 'MacPaint', x: 24, y: 90, art: 'M4 4h24v24H4z M10 10h12v12H10z' },
  { id: 'disco', label: 'Disco', x: 24, y: 160, art: 'M16 4a12 12 0 100 24 12 12 0 000-24z M16 12a4 4 0 100 8 4 4 0 000-8z' },
  { id: 'papelera', label: 'Papelera', x: 24, y: 230, art: 'M6 8h20v2H6z M8 10h16l-1 18H9z M12 6h8v2h-8z' },
];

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
  const [focusedWinId, setFocusedWinId] = useState<string | null>(null);
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const dragRef = useRef<{ kind: 'icon' | 'window'; id: string; offX: number; offY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastClickRef = useRef<{ id: AppId; time: number } | null>(null);

  const isAppOpen = (appId: AppId) => windows.some(w => w.appId === appId);

  const focusWindow = useCallback((id: string) => {
    zCounter += 1;
    setWindows(prev => prev.map(w => w.id === id ? { ...w, z: zCounter } : w));
    setFocusedWinId(id);
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows(prev => prev.filter(w => w.id !== id));
    if (focusedWinId === id) setFocusedWinId(null);
  }, [focusedWinId]);

  const openApp = useCallback((appId: AppId) => {
    const existing = windows.find(w => w.appId === appId);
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
    setWindows(prev => [...prev, win]);
    setFocusedWinId(win.id);
  }, [windows, focusWindow]);

  const onPointerDownIcon = (e: React.PointerEvent, icon: DesktopIcon) => {
    e.stopPropagation();
    setOpenMenu(null);
    dragRef.current = { kind: 'icon', id: icon.id, offX: e.clientX, offY: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerDownWindow = (e: React.PointerEvent, win: WinState) => {
    e.stopPropagation();
    focusWindow(win.id);
    setOpenMenu(null);
    dragRef.current = { kind: 'window', id: win.id, offX: e.clientX - win.x, offY: e.clientY - win.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    if (drag.kind === 'icon') {
      setIcons(prev => prev.map(ic => ic.id === drag.id
        ? { ...ic, x: Math.max(0, Math.min(rect.width - 60, px - 16)), y: Math.max(0, Math.min(rect.height - 60, py - 16)) }
        : ic
      ));
    } else {
      setWindows(prev => prev.map(w => w.id === drag.id
        ? { ...w, x: Math.max(0, Math.min(rect.width - w.w, px - drag.offX)), y: Math.max(0, Math.min(rect.height - w.h, py - drag.offY)) }
        : w
      ));
    }
  };

  const onPointerUp = () => { dragRef.current = null; };

  const onIconClick = (id: AppId) => {
    playClickSound();
    setSelectedIcon(id);
    setOpenMenu(null);
    const now = Date.now();
    if (lastClickRef.current && lastClickRef.current.id === id && now - lastClickRef.current.time < 350) {
      const win = windows.find(w => w.appId === id);
      if (win) focusWindow(win.id);
      else openApp(id);
      lastClickRef.current = null;
      setSelectedIcon(null);
    } else {
      lastClickRef.current = { id, time: now };
    }
  };

  const menuItems: Record<MenuId, MenuItem[]> = {
    apple: [
      { label: 'Acerca del Museo…', action: () => { playClickSound(); alert('Museo del Sistema Operativo\nMacintosh 128K · 1984'); } },
      { label: 'Calculadora', disabled: true },
      { label: 'Reloj', disabled: true },
      { label: '', separator: true },
      { label: 'Reiniciar…', action: () => { setWindows([]); setFocusedWinId(null); } },
    ],
    file: [
      { label: 'Nueva ventana', disabled: true },
      { label: 'Abrir…', disabled: true },
      { label: '', separator: true },
      { label: 'Cerrar ventana', action: () => focusedWinId && closeWindow(focusedWinId) },
      { label: 'Guardar', disabled: true },
      { label: 'Imprimir…', disabled: true },
    ],
    edit: [
      { label: 'Deshacer', disabled: true },
      { label: '', separator: true },
      { label: 'Cortar', disabled: true },
      { label: 'Copiar', disabled: true },
      { label: 'Pegar', disabled: true },
      { label: 'Limpiar', disabled: true },
    ],
    view: [
      { label: 'Por icono', disabled: true },
      { label: 'Por nombre', disabled: true },
      { label: '', separator: true },
      { label: 'Alinear iconos', action: () => setIcons(ICONS) },
    ],
    special: [
      { label: 'Limpiar escritorio', action: () => { setWindows([]); setFocusedWinId(null); } },
      { label: 'Vaciar Papelera', action: () => openApp('papelera') },
      { label: '', separator: true },
      { label: 'Apagar…', action: () => { setWindows([]); setFocusedWinId(null); setSelectedIcon(null); } },
    ],
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerDown={() => { setSelectedIcon(null); setOpenMenu(null); }}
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
      {/* MENU BAR */}
      <div className="absolute top-0 left-0 right-0 h-5 bg-white border-b border-black flex items-center px-1 text-[11px] z-[9999]">
        <MenuButton id="apple" openMenu={openMenu} onOpen={setOpenMenu} items={menuItems.apple} isApple />
        <MenuButton id="file" openMenu={openMenu} onOpen={setOpenMenu} items={menuItems.file} label="File" />
        <MenuButton id="edit" openMenu={openMenu} onOpen={setOpenMenu} items={menuItems.edit} label="Edit" />
        <MenuButton id="view" openMenu={openMenu} onOpen={setOpenMenu} items={menuItems.view} label="View" />
        <MenuButton id="special" openMenu={openMenu} onOpen={setOpenMenu} items={menuItems.special} label="Special" />
        <span className="ml-auto pr-1">🖥 Macintosh 128K</span>
      </div>

      {/* DESKTOP ICONS */}
      <div className="absolute inset-0 pt-5">
        {icons.map(icon => (
          <button
            key={icon.id}
            onPointerDown={e => onPointerDownIcon(e, icon)}
            onClick={() => onIconClick(icon.id)}
            className="absolute flex flex-col items-center w-[60px]"
            style={{ left: icon.x, top: icon.y }}
          >
            <IconView
              art={icon.art}
              label={icon.label}
              selected={selectedIcon === icon.id}
              ghost={isAppOpen(icon.id)}
              iconId={icon.id}
            />
          </button>
        ))}
      </div>

      {/* WINDOWS */}
      {windows.map(win => (
        <MacWindow
          key={win.id}
          win={win}
          focused={focusedWinId === win.id}
          onTitlePointerDown={onPointerDownWindow}
          onClose={() => closeWindow(win.id)}
        />
      ))}

      {windows.length === 0 && (
        <div className="absolute bottom-3 right-3 text-[11px] text-black/70 bg-white/70 border border-black/40 px-2 py-1">
          Doble clic en un icono para abrirlo · arrastra los iconos
        </div>
      )}
    </div>
  );
}

/* ---------- MENU BUTTON + DROPDOWN ---------- */

function MenuButton({
  id, openMenu, onOpen, items, label, isApple,
}: {
  id: MenuId;
  openMenu: MenuId | null;
  onOpen: (m: MenuId | null) => void;
  items: MenuItem[];
  label?: string;
  isApple?: boolean;
}) {
  const isOpen = openMenu === id;
  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); onOpen(isOpen ? null : id); }}
        className={`px-1.5 h-4 flex items-center ${isOpen ? 'bg-black text-white' : ''}`}
        style={{ fontFamily: 'inherit' }}
      >
        {isApple ? <AppleIcon /> : label}
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-[9998]" onClick={() => onOpen(null)} />
          <div
            className="absolute top-full left-0 bg-white border border-black z-[9999] py-0.5 min-w-[160px] shadow-md"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {items.map((item, i) =>
              item.separator ? (
                <div key={i} className="my-1 border-t border-black/40" />
              ) : (
                <button
                  key={i}
                  onClick={() => { item.action?.(); onOpen(null); }}
                  disabled={item.disabled}
                  className={`block w-full text-left px-3 py-0.5 text-[11px] hover:bg-black hover:text-white ${item.disabled ? 'text-black/40' : ''}`}
                >
                  {item.label}
                </button>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}

function AppleIcon() {
  return (
    <svg width="11" height="13" viewBox="0 0 12 14" style={{ display: 'block' }}>
      <path
        d="M6 3 C5 1.5 2.5 1.5 1.2 3 C0 4.3 0 7 1.2 9.3 C2.2 11.3 4 12.5 6 12.5 C8 12.5 9.8 11.3 10.8 9.3 C12 7 12 4.3 10.8 3 C9.5 1.5 7 1.5 6 3 Z"
        fill="currentColor"
      />
      <path
        d="M6 3 C6.5 2 7.5 1 8.5 0.5"
        stroke="currentColor" strokeWidth="1" fill="none" strokeLinecap="round"
      />
    </svg>
  );
}

/* ---------- ICON VIEW (XOR + GHOST) ---------- */

function IconView({
  art, label, selected, ghost, iconId,
}: {
  art: string; label: string; selected: boolean; ghost: boolean; iconId: string;
}) {
  return (
    <div
      className="flex flex-col items-center gap-0.5 px-1 py-0.5"
      style={{
        background: selected ? '#fff' : 'transparent',
        filter: selected ? 'invert(1)' : 'none',
      }}
    >
      <svg width={32} height={32} viewBox="0 0 32 32" shapeRendering="crispEdges" style={{ imageRendering: 'pixelated' }}>
        <defs>
          <pattern id={`ghost-${iconId}`} width="2" height="2" patternUnits="userSpaceOnUse">
            <rect width="1" height="1" fill="#000" />
            <rect x="1" y="1" width="1" height="1" fill="#000" />
          </pattern>
        </defs>
        <path
          d={art}
          fill={ghost ? `url(#ghost-${iconId})` : '#000'}
          stroke={ghost ? `url(#ghost-${iconId})` : '#000'}
          strokeWidth="1"
        />
      </svg>
      <span
        className="text-[11px] leading-tight text-center"
        style={{
          color: selected ? '#000' : (ghost ? '#444' : '#000'),
          opacity: ghost && !selected ? 0.75 : 1,
        }}
      >
        {label}
      </span>
    </div>
  );
}

/* ---------- WINDOW ---------- */

function MacWindow({
  win, focused, onTitlePointerDown, onClose,
}: {
  win: WinState;
  focused: boolean;
  onTitlePointerDown: (e: React.PointerEvent, win: WinState) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="absolute border-2 border-black bg-white flex flex-col"
      style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* TITLE BAR with blinds when focused */}
      <div
        onPointerDown={(e) => onTitlePointerDown(e, win)}
        className="relative h-[18px] border-b-2 border-black flex items-center justify-center cursor-move"
        style={{
          background: focused
            ? 'repeating-linear-gradient(to bottom, #000 0 1px, #fff 1px 3px)'
            : '#E8E8E8',
        }}
      >
        {focused && (
          <button
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute left-1 top-1/2 -translate-y-1/2 w-[12px] h-[12px] border border-black bg-white hover:bg-black"
            aria-label="Cerrar"
          />
        )}
        <span
          className="text-[11px] font-bold text-black px-6 truncate"
          style={{ background: focused ? '#fff' : 'transparent' }}
        >
          {win.title}
        </span>
        {focused && (
          <button
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-[12px] h-[12px] border border-black bg-white hover:bg-black"
            aria-label="Zoom"
          />
        )}
      </div>

      {/* CONTENT + scroll rails */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 flex min-h-0">
          <div className="flex-1 overflow-auto min-h-0">
            {win.appId === 'macwrite' && <MacWriteContent />}
            {win.appId === 'macpaint' && <MacPaintContent />}
            {win.appId === 'disco' && <DiscoContent />}
            {win.appId === 'papelera' && <PapeleraContent />}
          </div>
          {/* Vertical scroll rail */}
          <div className="w-3 bg-[#D4D4D4] border-l border-black flex flex-col justify-between items-center py-0.5">
            <span className="text-[7px] leading-none">▲</span>
            <span className="text-[7px] leading-none">▼</span>
          </div>
        </div>
        {/* Horizontal scroll rail */}
        <div className="h-3 bg-[#D4D4D4] border-t border-black flex items-center justify-between px-0.5">
          <span className="text-[7px] leading-none">◀</span>
          <span className="text-[7px] leading-none">▶</span>
        </div>
      </div>

      {/* GROW BOX */}
      <div
        className="absolute bottom-0 right-0 w-3 h-3 pointer-events-none"
        style={{
          background: 'repeating-linear-gradient(135deg, transparent 0, transparent 1px, #000 1px, #000 2px)',
        }}
      />
    </div>
  );
}

/* ---------- CONTENT ---------- */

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
  const stop = () => { drawing.current = false; last.current = null; };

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
      width={320}
      height={220}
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