import { useRef, useState, useCallback, useEffect } from 'react';

type AppId = 'notepad' | 'paint' | 'calc' | 'explorer' | 'control';

interface WinState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
}

let zTop = 10;
let wSeq = 0;

function playWin95Click() {
  const audio = new Audio('/win95-click.mp3');
  audio.volume = 0.4;
  audio.play().catch(() => {});
}

const APP_META: Record<AppId, { title: string; w: number; h: number }> = {
  notepad: { title: 'Bloc de notas - Sin título', w: 360, h: 260 },
  paint: { title: 'Paint - Sin título', w: 380, h: 300 },
  calc: { title: 'Calculadora', w: 250, h: 320 },
  explorer: { title: 'Explorador - C:\\', w: 550, h: 360 },
  control: { title: 'Panel de Control', w: 380, h: 280 },
};

export default function Win95Desktop() {
  const [windows, setWindows] = useState<WinState[]>([]);
  const [startOpen, setStartOpen] = useState(false);
  const [programsOpen, setProgramsOpen] = useState(false);
  const [shuttingDown, setShuttingDown] = useState(false);
  const [desktopColor, setDesktopColor] = useState('#008080');
  
  const dragRef = useRef<{ id: string; offX: number; offY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const openApp = useCallback((appId: AppId) => {
    setStartOpen(false);
    setProgramsOpen(false);
    const existing = windows.find((w) => w.appId === appId);
    if (existing) {
      zTop += 1;
      setWindows((prev) =>
        prev.map((w) => (w.id === existing.id ? { ...w, minimized: false, z: zTop } : w))
      );
      return;
    }
    wSeq += 1;
    zTop += 1;
    const meta = APP_META[appId];
    const off = (wSeq % 4) * 26;
    setWindows((prev) => [
      ...prev,
      {
        id: `w${wSeq}`,
        appId,
        title: meta.title,
        x: 90 + off,
        y: 24 + off,
        w: meta.w,
        h: meta.h,
        z: zTop,
        minimized: false,
      },
    ]);
  }, [windows]);

  const closeWin = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const focusWin = useCallback((id: string) => {
    zTop += 1;
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, z: zTop, minimized: false } : w))
    );
  }, []);

  const toggleMin = useCallback((id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, minimized: !w.minimized } : w))
    );
  }, []);

  const onTitleDown = (e: React.PointerEvent, win: WinState) => {
    e.stopPropagation();
    focusWin(win.id);
    dragRef.current = { id: win.id, offX: e.clientX - win.x, offY: e.clientY - win.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    setWindows((prev) =>
      prev.map((w) =>
        w.id === d.id
          ? {
              ...w,
              x: Math.max(0, Math.min(rect.width - 80, px - d.offX)),
              y: Math.max(0, Math.min(rect.height - 80, py - d.offY)),
            }
          : w
      )
    );
  };

  const onPointerUp = () => { dragRef.current = null; };

  const handleRestart = () => {
    setWindows([]); // Borra todas las ventanas
    setShuttingDown(false);
    setStartOpen(false);
    setProgramsOpen(false);
  };

  if (shuttingDown) {
    return (
      <div
        className="w-full h-[500px] flex items-center justify-center"
        style={{ background: '#FFA500', fontFamily: 'Tahoma, "MS Sans Serif", sans-serif' }}
      >
        <div className="text-center text-black">
          <div className="text-xl font-bold mb-2">Es seguro apagar su equipo ahora.</div>
          <p className="text-sm mb-4">Todas las aplicaciones se han cerrado.</p>
          <button
            onClick={handleRestart}
            className="mt-2 px-6 py-2 bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-black border-r-black text-sm text-black font-bold active:border-t-black active:border-l-black active:border-b-white active:border-r-white"
          >
            Reiniciar Sistema
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerDown={() => { setStartOpen(false); setProgramsOpen(false); }}
      className="relative w-full h-[500px] overflow-hidden select-none"
      style={{ background: desktopColor, fontFamily: 'Tahoma, "MS Sans Serif", sans-serif', transition: 'background 0.3s' }}
    >
      {/* desktop icons */}
      <DesktopIcons onOpen={openApp} />

      {/* windows */}
      {windows.map((win) =>
        win.minimized ? null : (
          <Win95Window
            key={win.id}
            win={win}
            onTitleDown={onTitleDown}
            onClose={() => closeWin(win.id)}
            onMin={() => toggleMin(win.id)}
            onMax={() => {}}
            setDesktopColor={setDesktopColor}
          />
        )
      )}

      {/* start menu */}
      {startOpen && (
        <StartMenu
          programsOpen={programsOpen}
          onTogglePrograms={() => setProgramsOpen((p) => !p)}
          onOpen={openApp}
          onShutdown={() => { setStartOpen(false); setShuttingDown(true); }}
          onControlPanel={() => { setStartOpen(false); openApp('control'); }}
        />
      )}

      {/* taskbar */}
      <Taskbar
        windows={windows}
        onStart={() => setStartOpen((s) => !s)}
        startOpen={startOpen}
        onTaskClick={(id) => {
          const w = windows.find((x) => x.id === id);
          if (w?.minimized) focusWin(id);
          else if (windows.find((x) => x.id === id)?.z === Math.max(...windows.map((x) => x.z))) toggleMin(id);
          else focusWin(id);
        }}
      />
    </div>
  );
}

function DesktopIcons({ onOpen }: { onOpen: (a: AppId) => void }) {
  const items: { app: AppId; label: string; emoji: string }[] = [
    { app: 'notepad', label: 'Bloc de notas', emoji: '📝' },
    { app: 'paint', label: 'Paint', emoji: '🎨' },
    { app: 'calc', label: 'Calculadora', emoji: '🧮' },
    { app: 'explorer', label: 'Explorador', emoji: '📁' },
  ];
  return (
    <div className="absolute top-2 left-2 flex flex-col gap-4">
      {items.map((it) => (
        <button
          key={it.app}
          onDoubleClick={() => onOpen(it.app)}
          onClick={playWin95Click}
          className="flex flex-col items-center w-[68px] gap-0.5 group"
        >
          <span className="text-2xl leading-none group-hover:opacity-90">{it.emoji}</span>
          <span className="text-[11px] text-white text-center px-1 leading-tight group-focus:bg-[#000080] group-focus:text-white">
            {it.label}
          </span>
        </button>
      ))}
    </div>
  );
}

function Win95Window({
  win, onTitleDown, onClose, onMin, onMax, setDesktopColor
}: {
  win: WinState;
  onTitleDown: (e: React.PointerEvent, w: WinState) => void;
  onClose: () => void;
  onMin: () => void;
  onMax: () => void;
  setDesktopColor: (c: string) => void;
}) {
  return (
    <div
      className="absolute flex flex-col"
      style={{
        left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z,
        background: '#C0C0C0', border: '2px solid', borderTopColor: '#fff', borderLeftColor: '#fff', borderBottomColor: '#000', borderRightColor: '#000', boxShadow: '1px 1px 0 #808080',
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        onPointerDown={(e) => onTitleDown(e, win)}
        className="h-[22px] flex items-center justify-between px-1 cursor-move"
        style={{ background: '#000080', color: '#fff' }}
      >
        <span className="text-[12px] font-bold truncate pl-1">{win.title}</span>
        <div className="flex gap-0.5">
          <WinBtn label="_" onClick={onMin} />
          <WinBtn label="▢" onClick={onMax} />
          <WinBtn label="✕" onClick={onClose} close />
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-[#C0C0C0]">
        {win.appId === 'notepad' && <Notepad />}
        {win.appId === 'paint' && <Paint />}
        {win.appId === 'calc' && <Calc />}
        {win.appId === 'explorer' && <Explorer />}
        {win.appId === 'control' && <ControlPanel setDesktopColor={setDesktopColor} />}
      </div>
    </div>
  );
}

function WinBtn({ label, onClick, close }: { label: string; onClick: () => void; close?: boolean }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); playWin95Click(); onClick(); }}
      className="w-[18px] h-[16px] text-[10px] flex items-center justify-center font-bold text-black"
      style={{
        background: '#C0C0C0', border: '1px solid', borderTopColor: '#fff', borderLeftColor: '#fff', borderBottomColor: '#000', borderRightColor: '#000',
      }}
    >
      {close ? '✕' : label}
    </button>
  );
}

// ---------------- PANEL DE CONTROL ----------------
function ControlPanel({ setDesktopColor }: { setDesktopColor: (c: string) => void }) {
  return (
    <div className="p-3 text-[11px] text-black bg-[#C0C0C0] h-full overflow-y-auto">
      <div className="font-bold border-b border-[#808080] pb-1 mb-3">Apariencia y Configuración</div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="border border-[#808080] bg-white p-2 flex flex-col items-center cursor-pointer hover:bg-gray-100 shadow-sm active:border-black"
             onClick={() => setDesktopColor('#008080')}>
          <span className="text-2xl mb-1">🟩</span>
          <span className="text-center font-bold text-[10px]">Fondo Verde<br/>(Predeterminado)</span>
        </div>

        <div className="border border-[#808080] bg-white p-2 flex flex-col items-center cursor-pointer hover:bg-gray-100 shadow-sm active:border-black"
             onClick={() => setDesktopColor('#3a6ea5')}>
          <span className="text-2xl mb-1">🟦</span>
          <span className="text-center font-bold text-[10px]">Fondo Azul<br/>(Clásico)</span>
        </div>

        <div className="border border-[#808080] bg-white p-2 flex flex-col items-center cursor-pointer hover:bg-gray-100 shadow-sm active:border-black"
             onClick={() => setDesktopColor('#4b4b4b')}>
          <span className="text-2xl mb-1">⬛</span>
          <span className="text-center font-bold text-[10px]">Fondo Oscuro<br/>(Alto Contraste)</span>
        </div>

        <div className="border border-[#808080] bg-white p-2 flex flex-col items-center shadow-sm">
          <span className="text-2xl mb-1">💻</span>
          <span className="text-center font-bold text-[10px]">Sistema<br/>Windows 95</span>
        </div>
      </div>
      <div className="mt-4 text-[10px] text-gray-600 italic border-t border-[#808080] pt-2">
        * Haz clic en los fondos para cambiar la apariencia del escritorio en tiempo real.
      </div>
    </div>
  );
}

// ---------------- APLICACIONES ----------------

function Notepad() {
  return (
    <textarea
      autoFocus
      spellCheck={false}
      defaultValue="Escribe aquí tu texto..."
      className="w-full h-full p-1 text-[13px] text-black bg-white outline-none resize-none border-0"
      style={{ fontFamily: 'Tahoma, "MS Sans Serif", monospace', lineHeight: '1.5' }}
    />
  );
}

const PAINT_COLORS = ['#000000', '#FF0000', '#00AA00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFFFFF'];

function Paint() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState('#000000');
  const [eraser, setEraser] = useState(false);

  const pos = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const start = (e: React.PointerEvent) => { drawing.current = true; last.current = pos(e); stroke(e); };
  const stroke = (e: React.PointerEvent) => {
    if (!drawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const p = pos(e);
    const c = eraser ? '#FFFFFF' : color;
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = eraser ? 14 : 2; ctx.lineCap = 'round';
    if (last.current) {
      ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    } else {
      ctx.fillRect(p.x, p.y, 2, 2);
    }
    last.current = p;
  };
  const stop = () => { drawing.current = false; last.current = null; };

  useEffect(() => {
    const c = canvasRef.current;
    if (c) { const ctx = c.getContext('2d')!; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, c.width, c.height); }
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 p-1 border-b border-[#808080]">
        <button onClick={() => setEraser(false)} className="px-1.5 py-0.5 text-[10px] text-black" style={{ background: !eraser ? '#000080' : '#C0C0C0', color: !eraser ? '#fff' : '#000', border: '1px solid #808080' }}>Lápiz</button>
        <button onClick={() => setEraser(true)} className="px-1.5 py-0.5 text-[10px]" style={{ background: eraser ? '#000080' : '#C0C0C0', color: eraser ? '#fff' : '#000', border: '1px solid #808080' }}>Borrador</button>
        <div className="flex gap-0.5 ml-1">
          {PAINT_COLORS.map((c) => (
            <button key={c} onClick={() => { setColor(c); setEraser(false); }} className="w-4 h-4 border border-[#808080]" style={{ background: c, outline: color === c ? '1px solid #fff' : 'none' }} />
          ))}
        </div>
      </div>
      <canvas ref={canvasRef} width={372} height={260} onPointerDown={start} onPointerMove={stroke} onPointerUp={stop} onPointerLeave={stop} className="block bg-white cursor-crosshair flex-1" style={{ touchAction: 'none' }} />
    </div>
  );
}

function Calc() {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const [expression, setExpression] = useState('');

  const inputDigit = (d: string) => {
    if (fresh) { setDisplay(d); setFresh(false); } else { setDisplay(display === '0' ? d : display + d); }
  };
  const inputDot = () => {
    if (fresh) { setDisplay('0.'); setFresh(false); } else if (!display.includes('.')) { setDisplay(display + '.'); }
  };
  const compute = (a: number, b: number, o: string): number => {
    switch (o) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return b === 0 ? NaN : a / b; default: return b; }
  };
  const applyOp = (o: string) => {
    const cur = parseFloat(display);
    let newAcc: number;
    if (acc === null) { newAcc = cur; setExpression(`${cur} ${o}`); } 
    else if (op && !fresh) { newAcc = compute(acc, cur, op); setExpression(`${acc} ${op} ${cur} ${o}`); setDisplay(isNaN(newAcc) ? 'Error' : String(newAcc)); } 
    else { newAcc = acc; setExpression(`${acc} ${o}`); }
    setAcc(newAcc); setOp(o); setFresh(true);
  };
  const equals = () => {
    if (op === null || acc === null) return;
    const cur = parseFloat(display); const r = compute(acc, cur, op);
    setExpression(`${acc} ${op} ${cur} =`); setDisplay(isNaN(r) ? 'Error' : String(r));
    setAcc(null); setOp(null); setFresh(true);
  };
  const clear = () => { setDisplay('0'); setAcc(null); setOp(null); setFresh(true); setExpression(''); };
  const clearEntry = () => { setDisplay('0'); setFresh(true); };
  const backspace = () => { if (fresh) return; if (display.length > 1) setDisplay(display.slice(0, -1)); else { setDisplay('0'); setFresh(true); } };
  const sign = () => setDisplay(String(parseFloat(display) * -1));
  const sqrt = () => { const v = parseFloat(display); setExpression(`√(${display})`); setDisplay(String(Math.sqrt(v))); setFresh(true); };
  const percent = () => setDisplay(String(parseFloat(display) / 100));

  const btnClass = "flex items-center justify-center text-[13px] font-bold text-black border-t-[2px] border-l-[2px] border-t-white border-l-white border-b-[2px] border-r-[2px] border-b-[#808080] border-r-[#808080] bg-[#C0C0C0] active:border-t-[#808080] active:border-l-[#808080] active:border-b-white active:border-r-white active:bg-[#A0A0A0] select-none cursor-pointer";
  const btnRed = "flex items-center justify-center text-[13px] font-bold text-red-600 border-t-[2px] border-l-[2px] border-t-white border-l-white border-b-[2px] border-r-[2px] border-b-[#808080] border-r-[#808080] bg-[#C0C0C0] active:border-t-[#808080] active:border-l-[#808080] active:border-b-white active:border-r-white active:bg-[#A0A0A0] select-none cursor-pointer";

  return (
    <div className="flex flex-col w-full h-full bg-[#C0C0C0] p-1.5" style={{ fontFamily: 'Tahoma, sans-serif' }}>
      <div className="flex gap-3 text-[11px] text-black mb-1 px-1">
        <span className="hover:bg-[#000080] hover:text-white px-1 cursor-default">Edición</span>
        <span className="hover:bg-[#000080] hover:text-white px-1 cursor-default">Ver</span>
        <span className="hover:bg-[#000080] hover:text-white px-1 cursor-default">Ayuda</span>
      </div>
      <div className="w-full bg-white border-t-[2px] border-l-[2px] border-t-[#808080] border-l-[#808080] border-b-[2px] border-r-[2px] border-b-white border-r-white mb-2 flex flex-col items-end justify-end px-2 py-1 min-h-[48px]">
        <span className="text-[9px] text-gray-600 leading-tight h-3 self-end text-right truncate max-w-full">{expression || '\u00A0'}</span>
        <span className="text-[16px] font-bold text-black tracking-wider leading-tight">{display}</span>
      </div>
      <div className="grid grid-cols-5 gap-[3px] flex-1">
        <button className={btnRed} onClick={clear}>C</button>
        <button className={btnClass} onClick={clearEntry}>CE</button>
        <button className={btnClass} onClick={backspace}>←</button>
        <button className={btnClass} onClick={() => applyOp('/')}>/</button>
        <button className={btnClass} onClick={sqrt}>sqrt</button>

        <button className={btnClass} onClick={() => inputDigit('7')}>7</button>
        <button className={btnClass} onClick={() => inputDigit('8')}>8</button>
        <button className={btnClass} onClick={() => inputDigit('9')}>9</button>
        <button className={btnClass} onClick={() => applyOp('*')}>*</button>
        <button className={btnClass} onClick={percent}>%</button>

        <button className={btnClass} onClick={() => inputDigit('4')}>4</button>
        <button className={btnClass} onClick={() => inputDigit('5')}>5</button>
        <button className={btnClass} onClick={() => inputDigit('6')}>6</button>
        <button className={btnClass} onClick={() => applyOp('-')}>-</button>
        <button className={btnClass} onClick={() => { setExpression(`1/(${display})`); setDisplay(String(1 / parseFloat(display))); setFresh(true); }}>1/x</button>

        <button className={btnClass} onClick={() => inputDigit('1')}>1</button>
        <button className={btnClass} onClick={() => inputDigit('2')}>2</button>
        <button className={btnClass} onClick={() => inputDigit('3')}>3</button>
        <button className={btnClass} onClick={() => applyOp('+')}>+</button>
        <button className={`row-span-2 ${btnClass}`} onClick={equals}>=</button>

        <button className={`col-span-2 ${btnClass}`} onClick={() => inputDigit('0')}>0</button>
        <button className={btnClass} onClick={inputDot}>.</button>
        <button className={btnClass} onClick={sign}>+/-</button>
      </div>
    </div>
  );
}

function Explorer() {
  const [activeFolder, setActiveFolder] = useState<'mi-pc' | 'procesos' | 'documentos' | 'musica' | 'disco' | 'programas'>('mi-pc');
  
  // --- ESTADOS MEJORADOS DE LOS PROCESOS ---
  interface Process {
    pid: number;
    name: string;
    state: 'Ejecutando' | 'Listo' | 'Bloqueado' | 'Terminado';
    priority: number;
    memory: string;
    pc: string;
    waitTime: number; // NUEVO: Tiempo de espera
    waitingFor?: string; // NUEVO: Recurso bloqueado
  }

  const [processes, setProcesses] = useState<Process[]>([
    { pid: 1024, name: 'Editor.exe', state: 'Ejecutando', priority: 2, memory: '4 MB', pc: '0x004A', waitTime: 0 },
    { pid: 2048, name: 'Musica.exe', state: 'Listo', priority: 1, memory: '8 MB', pc: '0x0012', waitTime: 0 },
    { pid: 3072, name: 'Descarga.exe', state: 'Bloqueado', priority: 3, memory: '12 MB', pc: '0x00F1', waitTime: 0, waitingFor: 'Esperando Mutex de Red' },
  ]);
  
  const [selectedPid, setSelectedPid] = useState<number | null>(1024);
  const [isPaused, setIsPaused] = useState(false);
  
  // NUEVOS ESTADOS
  const [algo, setAlgo] = useState<'RR' | 'FCFS'>('RR'); // Algoritmo
  const [isSwitching, setIsSwitching] = useState(false); // Para animación de contexto

  // --- ESTADOS DE LA MÚSICA ---
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(0);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const tracks = [
    { title: 'Auto Rojo', artist: 'Vilma Palma e Vampiros', file: '/xp-musica1.mpeg', duration: 225 },
    { title: 'Avispas', artist: 'Juan Luis Guerra', file: '/xp-musica2.mpeg', duration: 250 },
    { title: 'Amor Mio', artist: 'Diego Barrera Requintista, Los Miranda', file: '/xp-musica3.mpeg', duration: 200 },
    { title: 'Obsessica', artist: 'Malcolm Todd', file: '/xp-musica4.mpeg', duration: 210 },
  ];

  useEffect(() => {
    if (audioRef.current) audioRef.current.pause();
    audioRef.current = new Audio(tracks[track].file);
    audioRef.current.loop = true;
    if (playing) audioRef.current.play().catch((e) => console.log('Audio bloqueado', e));
    return () => { audioRef.current?.pause(); };
  }, [track]);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= tracks[track].duration) { setTrack((t) => (t + 1) % tracks.length); return 0; }
        return p + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [playing, track]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) audioRef.current.pause();
    else audioRef.current.play().catch((e) => console.log('Audio bloqueado', e));
    setPlaying(!playing);
  };

  // --- MOTOR DEL SIMULADOR (Round Robin y FCFS) ---
  useEffect(() => {
    if (isPaused || activeFolder !== 'procesos') return;

    const interval = setInterval(() => {
      setProcesses(prev => {
        // 1. Aumentar el tiempo de espera a los procesos en "Listo"
        let next = prev.map(p => p.state === 'Listo' ? { ...p, waitTime: p.waitTime + 1 } : p);
        
        const ejecutando = next.find(p => p.state === 'Ejecutando');
        const listos = next.filter(p => p.state === 'Listo');

        // 2. Lógica según el Algoritmo
        if (algo === 'RR') {
          // Round Robin: Cambio de contexto cada 3 segundos
          if (ejecutando && listos.length > 0) {
            setIsSwitching(true);
            setTimeout(() => setIsSwitching(false), 800); // Animación visual

            const nextPid = listos[0].pid;
            next = next.map(p => {
              if (p.pid === ejecutando.pid) return { ...p, state: 'Listo' };
              if (p.pid === nextPid) return { ...p, state: 'Ejecutando' };
              return p;
            });
          }
        } else if (algo === 'FCFS') {
          // FCFS: No cambia automáticamente. El usuario debe terminar la ráfaga.
          // Solo actualizamos tiempos.
        }

        return next;
      });
    }, 3000); // El reloj del sistema avanza cada 3 segundos reales
    
    return () => clearInterval(interval);
  }, [isPaused, activeFolder, algo]);

  // --- ACCIONES ---
  const handleCreate = () => {
    const newPid = Math.floor(Math.random() * 9000) + 1000;
    const nombres = ['Chrome.exe', 'Spotify.exe', 'Word.exe', 'Excel.exe', 'WhatsApp.exe', 'Discord.exe', 'Zoom.exe', 'Steam.exe', 'Photoshop.exe'];
    const name = nombres[Math.floor(Math.random() * nombres.length)];
    
    setProcesses([...processes, { 
      pid: newPid, name, state: 'Listo', priority: 2, memory: '2 MB', pc: '0x0000', waitTime: 0 
    }]);
    setSelectedPid(newPid);
  };

  const handleKill = () => {
    if (!selectedPid) return;
    setProcesses(processes.map(p => p.pid === selectedPid ? { ...p, state: 'Terminado', waitingFor: undefined } : p));
  };

  const handleFinishBurst = () => {
    // Botón para simular que el proceso actual terminó su ráfaga (Útil para FCFS)
    setProcesses(prev => {
      const ejecutando = prev.find(p => p.state === 'Ejecutando');
      if (!ejecutando) return prev;
      
      const listos = prev.filter(p => p.state === 'Listo');
      setIsSwitching(true);
      setTimeout(() => setIsSwitching(false), 800);

      return prev.map(p => {
        // El que estaba ejecutando se termina
        if (p.pid === ejecutando.pid) return { ...p, state: 'Terminado' };
        // El primero de la lista toma la CPU
        if (listos.length > 0 && p.pid === listos[0].pid) return { ...p, state: 'Ejecutando' };
        return p;
      });
    });
  };

  const handleUnblock = () => {
    // Botón para simular que el proceso bloqueado consiguió el recurso
    if (!selectedPid) return;
    setProcesses(processes.map(p => p.pid === selectedPid ? { ...p, state: 'Listo', waitingFor: undefined } : p));
  };

  const selectedProcess = processes.find(p => p.pid === selectedPid);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  // Items del disco y programas (sin cambios)
  const diskItems = [
    { icon: '📁', name: 'WINDOWS', desc: 'Carpeta de sistema' },
    { icon: '📁', name: 'Archivos de programa', desc: 'Carpeta' },
    { icon: '📄', name: 'AUTOEXEC.BAT', desc: 'Archivo por lotes' },
    { icon: '⚙️', name: 'COMMAND.COM', desc: 'Intérprete de comandos' },
    { icon: '📄', name: 'CONFIG.SYS', desc: 'Archivo de configuración' },
  ];
  const programItems = [
    { icon: '📁', name: 'Accesorios', desc: 'Bloc de notas, Paint, Calc' },
    { icon: '🎵', name: 'Windows Media Player', desc: 'Reproductor' },
    { icon: '📁', name: 'MS-DOS Prompt', desc: 'Símbolo del sistema' },
  ];

  return (
    <div className="flex h-full bg-white text-black" style={{ fontFamily: 'Tahoma, "MS Sans Serif", sans-serif' }}>
      
      {/* PANEL IZQUIERDO */}
      <div className="w-[130px] p-1 text-[11px] text-black border-r border-[#808080] bg-[#C0C0C0] flex flex-col">
        <div className="font-bold mb-2">Explorador</div>
        
        <button onClick={() => setActiveFolder('mi-pc')} className={`text-left leading-snug mb-1 px-1 py-0.5 ${activeFolder === 'mi-pc' ? 'bg-[#000080] text-white' : 'hover:bg-gray-300'}`}>💻 Mi PC</button>
        <button onClick={() => setActiveFolder('disco')} className={`text-left leading-snug mb-1 px-1 py-0.5 ${activeFolder === 'disco' ? 'bg-[#000080] text-white' : 'hover:bg-gray-300'}`}>💾 Disco Local (C:)</button>
        <button onClick={() => setActiveFolder('documentos')} className={`text-left leading-snug mb-1 px-1 py-0.5 ${activeFolder === 'documentos' ? 'bg-[#000080] text-white' : 'hover:bg-gray-300'}`}>📄 Documentos</button>
        <button onClick={() => setActiveFolder('programas')} className={`text-left leading-snug mb-1 px-1 py-0.5 ${activeFolder === 'programas' ? 'bg-[#000080] text-white' : 'hover:bg-gray-300'}`}>📁 Archivos programa</button>
        <button onClick={() => setActiveFolder('musica')} className={`text-left leading-snug mb-1 px-1 py-0.5 ${activeFolder === 'musica' ? 'bg-[#000080] text-white' : 'hover:bg-gray-300'}`}>🎵 Mi música</button>

        <div className="my-1 border-t border-[#808080]"></div>

        <button onClick={() => setActiveFolder('procesos')} className={`text-left leading-snug mb-1 px-1 py-0.5 font-bold ${activeFolder === 'procesos' ? 'bg-[#000080] text-white' : 'hover:bg-gray-300 text-blue-800'}`}>⚙️ Monitor de Procesos</button>
      </div>

      {/* PANEL DERECHO */}
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        
        {/* ... (Vistas Mi PC, Disco, Programas, Documentos se mantienen igual) ... */}
        {activeFolder === 'mi-pc' && (
          <div className="p-3">
            <div className="text-[12px] text-black mb-3 border-b border-[#808080] pb-1">Contenido de <b>Mi PC</b></div>
            <div className="grid grid-cols-2 gap-3">
              <div onClick={() => setActiveFolder('disco')} className="flex items-center gap-2 p-1 hover:bg-[#000080] hover:text-white text-black cursor-pointer"><span className="text-2xl">💾</span><div className="leading-tight"><div className="text-[12px]">C:\</div><div className="text-[10px] opacity-70">Disco local</div></div></div>
              <div onClick={() => setActiveFolder('documentos')} className="flex items-center gap-2 p-1 hover:bg-[#000080] hover:text-white text-black cursor-pointer"><span className="text-2xl">📂</span><div className="leading-tight"><div className="text-[12px]">Mis documentos</div><div className="text-[10px] opacity-70">Carpeta</div></div></div>
              <div onClick={() => setActiveFolder('programas')} className="flex items-center gap-2 p-1 hover:bg-[#000080] hover:text-white text-black cursor-pointer"><span className="text-2xl">📁</span><div className="leading-tight"><div className="text-[12px]">Archivos de programa</div><div className="text-[10px] opacity-70">Carpeta</div></div></div>
              <div onClick={() => setActiveFolder('musica')} className="flex items-center gap-2 p-1 hover:bg-[#000080] hover:text-white text-black cursor-pointer"><span className="text-2xl">🎵</span><div className="leading-tight"><div className="text-[12px]">Mi música</div><div className="text-[10px] opacity-70">Reproductor</div></div></div>
            </div>
          </div>
        )}

        {activeFolder === 'disco' && (
          <div className="p-3">
            <div className="text-[12px] text-black mb-3 border-b border-[#808080] pb-1">Contenido de <b>C:\</b> (Disco local)</div>
            <div className="grid grid-cols-2 gap-3">
              {diskItems.map((it) => (
                <div key={it.name} className="flex items-center gap-2 p-1 hover:bg-[#000080] hover:text-white text-black cursor-default">
                  <span className="text-2xl">{it.icon}</span>
                  <div className="leading-tight"><div className="text-[12px]">{it.name}</div><div className="text-[10px] opacity-70">{it.desc}</div></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeFolder === 'programas' && (
          <div className="p-3">
            <div className="text-[12px] text-black mb-3 border-b border-[#808080] pb-1">Contenido de <b>Archivos de programa</b></div>
            <div className="grid grid-cols-2 gap-3">
              {programItems.map((it) => (
                <div key={it.name} className="flex items-center gap-2 p-1 hover:bg-[#000080] hover:text-white text-black cursor-default">
                  <span className="text-2xl">{it.icon}</span>
                  <div className="leading-tight"><div className="text-[12px]">{it.name}</div><div className="text-[10px] opacity-70">{it.desc}</div></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeFolder === 'documentos' && (
          <div className="p-3">
            <div className="text-[12px] text-black mb-3 border-b border-[#808080] pb-1">Contenido de <b>Mis documentos</b></div>
            <div className="text-[11px] text-gray-500 italic">Carpeta vacía.</div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MONITOR DE PROCESOS ULTRA MEJORADO */}
        {/* ======================================================== */}
        {activeFolder === 'procesos' && (
          <div className="flex flex-col h-full">
            
            {/* Barra de Herramientas del Monitor */}
            <div className="bg-[#C0C0C0] border-b border-[#808080] p-1 flex items-center justify-between">
              <div className="flex gap-2 items-center text-[10px]">
                <span className="font-bold">Algoritmo:</span>
                <select 
                  value={algo} 
                  onChange={(e) => setAlgo(e.target.value as 'RR' | 'FCFS')}
                  className="border border-[#808080] bg-white px-1 py-0.5 outline-none"
                >
                  <option value="RR">Round Robin (Apropiativo)</option>
                  <option value="FCFS">FCFS (No Apropiativo)</option>
                </select>
              </div>
              <div className="text-[9px] font-bold text-blue-900 bg-blue-100 px-2 py-0.5 border border-blue-300">
                Uso CPU: {isPaused ? '0%' : '12%'}
              </div>
            </div>

            <div className="flex-1 flex min-h-0">
              
              {/* Tabla de procesos (Izquierda) */}
              <div className="w-1/2 border-r border-[#808080] flex flex-col bg-white">
                <div className="flex justify-between px-2 py-0.5 bg-[#E0E0E0] border-b border-[#808080] text-[9px] font-bold text-gray-600">
                  <span className="w-1/2">Nombre / PID</span>
                  <span className="w-1/4 text-center">Estado</span>
                  <span className="w-1/4 text-right">Espera</span>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {processes.map(p => (
                    <div key={p.pid} onClick={() => setSelectedPid(p.pid)} className={`flex items-center justify-between px-2 py-1 text-[11px] cursor-pointer border-b border-gray-100 ${selectedPid === p.pid ? 'bg-[#000080] text-white' : 'hover:bg-gray-100'}`}>
                      <span className="truncate w-1/2 flex items-center gap-1">
                        <span className="text-[10px]">{p.state === 'Ejecutando' ? '⚙️' : p.state === 'Bloqueado' ? '🔒' : '📄'}</span>
                        <div className="flex flex-col leading-none">
                          <span>{p.name}</span>
                          <span className="text-[8px] opacity-70">PID: {p.pid}</span>
                        </div>
                      </span>
                      <span className="w-1/4 text-center">
                        <span className={`px-1 rounded text-[9px] font-bold ${
                          p.state === 'Ejecutando' ? 'bg-green-200 text-green-800' : 
                          p.state === 'Listo' ? 'bg-blue-200 text-blue-800' : 
                          p.state === 'Bloqueado' ? 'bg-red-200 text-red-800' : 'bg-gray-300 text-gray-600'
                        }`}>
                          {p.state}
                        </span>
                      </span>
                      <span className="w-1/4 text-right font-mono text-[10px] font-bold text-orange-700">
                        {p.waitTime}s
                      </span>
                    </div>
                  ))}
                </div>

                {/* Controles */}
                <div className="p-1 bg-[#C0C0C0] border-t border-[#808080] flex flex-wrap gap-1">
                  <button onClick={handleCreate} className="px-1.5 py-0.5 bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] text-[9px] active:border-t-[#808080] active:border-l-[#808080]" title="Crear proceso">+ Nuevo</button>
                  <button onClick={() => setIsPaused(!isPaused)} className="px-1.5 py-0.5 bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] text-[9px] active:border-t-[#808080] active:border-l-[#808080]">{isPaused ? '▶' : '⏸'}</button>
                  <button onClick={handleKill} className="px-1.5 py-0.5 bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] text-[9px] text-red-700 active:border-t-[#808080] active:border-l-[#808080]">✖ Matar</button>
                  
                  {/* Botones especiales para simular otros comportamientos */}
                  <button onClick={handleFinishBurst} className="px-1.5 py-0.5 bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] text-[9px] active:border-t-[#808080] active:border-l-[#808080]" title="Simula que el proceso terminó su ráfaga (FCFS)">Terminar Ráfaga</button>
                  <button onClick={handleUnblock} className="px-1.5 py-0.5 bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] text-[9px] active:border-t-[#808080] active:border-l-[#808080]" title="Simula que el recurso bloqueado ya está libre">Desbloquear</button>
                </div>
              </div>

              {/* Panel del PCB (Derecha) */}
              <div className="w-1/2 flex flex-col bg-[#F0F0F0] relative">
                <div className="bg-[#C0C0C0] px-2 py-1 text-[11px] font-bold border-b border-[#808080]">Bloque de Control (PCB)</div>
                
                {/* Animación de Cambio de Contexto */}
                {isSwitching && (
                  <div className="absolute inset-0 bg-yellow-100/90 z-10 flex flex-col items-center justify-center font-bold text-blue-900 border-l-4 border-yellow-500">
                    <span className="text-2xl mb-1">💾</span>
                    <span className="text-[12px]">Guardando Contexto...</span>
                    <span className="text-[10px] font-normal">Restaurando registros de la CPU</span>
                  </div>
                )}

                <div className="p-2 text-[11px] overflow-y-auto flex-1">
                  {selectedProcess ? (
                    <div className="border-2 border-[#808080] p-2 bg-white shadow-[2px_2px_0_rgba(0,0,0,0.2)]">
                      <div className="font-bold border-b border-[#808080] pb-1 mb-2 flex justify-between items-center">
                        <span>{selectedProcess.name}</span>
                        <span className="text-[9px] bg-gray-200 px-1 rounded text-black">PID: {selectedProcess.pid}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-y-1.5 mb-3">
                        <span className="font-bold text-gray-500">Estado:</span> 
                        <span className="font-bold" style={{ color: selectedProcess.state === 'Ejecutando' ? '#16a34a' : selectedProcess.state === 'Bloqueado' ? '#dc2626' : '#2563eb' }}>
                          {selectedProcess.state}
                        </span>
                        
                        <span className="font-bold text-gray-500">T. Espera:</span> 
                        <span className="font-mono text-orange-700 font-bold">{selectedProcess.waitTime} segs</span>
                        
                        <span className="font-bold text-gray-500">Prioridad:</span> <span>{selectedProcess.priority}</span>
                        <span className="font-bold text-gray-500">Memoria:</span> <span>{selectedProcess.memory}</span>
                        <span className="font-bold text-gray-500">PC:</span> <span className="font-mono text-[10px]">{selectedProcess.pc}</span>
                      </div>

                      {/* Recurso Bloqueado */}
                      {selectedProcess.state === 'Bloqueado' && (
                        <div className="mb-3 p-1.5 bg-red-50 border border-red-200">
                          <div className="text-[9px] text-red-700 font-bold uppercase mb-0.5">Recurso Bloqueado</div>
                          <div className="text-[10px] text-red-900 font-mono">{selectedProcess.waitingFor || 'Esperando E/S'}</div>
                        </div>
                      )}

                      {/* Barra de memoria */}
                      <div className="mb-3">
                        <div className="flex justify-between text-[9px] text-gray-500 mb-0.5"><span>Uso de Memoria</span><span>45%</span></div>
                        <div className="w-full h-2 bg-gray-300 border border-gray-400 p-[1px]"><div className="h-full bg-blue-600 w-[45%]"></div></div>
                      </div>
                      
                      <div className="text-[9px] text-gray-500 italic mt-2 border-t border-gray-300 pt-1 bg-yellow-50 p-1 border-l-2 border-yellow-400">
                        {selectedProcess.state === 'Ejecutando' && "* Este proceso tiene la CPU. El planificador se lo cederá a otro pronto."}
                        {selectedProcess.state === 'Listo' && "* Este proceso está en la cola de listos esperando su turno."}
                        {selectedProcess.state === 'Bloqueado' && "* Este proceso no puede usar la CPU hasta que el recurso se libere."}
                        {selectedProcess.state === 'Terminado' && "* Este proceso ha finalizado. Sus recursos serán liberados."}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 mt-10 text-[10px]">Selecciona un proceso de la lista</div>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
        {/* ======================================================== */}

        {activeFolder === 'musica' && (
          <div className="flex flex-col h-full bg-[#C0C0C0] p-2">
             {/* Reproductor ... (igual que antes) */}
             <div className="bg-black border-t-[2px] border-l-[2px] border-t-[#808080] border-l-[#808080] border-b-[2px] border-r-[2px] border-b-white border-r-white p-1 mb-2 flex flex-col items-center">
              <div className="text-green-500 font-mono text-[9px]">CD AUDIO</div>
              <div className="text-green-500 font-mono text-[12px] truncate w-full text-center">{tracks[track].title}</div>
              <div className="text-green-600 font-mono text-[9px]">{fmt(progress)} / {fmt(tracks[track].duration)}</div>
            </div>
            <div className="w-full h-2 bg-[#808080] border-t border-l border-black mb-2 p-[1px]">
              <div className="h-full bg-[#000080]" style={{ width: `${(progress / tracks[track].duration) * 100}%` }} />
            </div>
            <div className="flex justify-center gap-1 mb-2">
              <button onClick={() => setTrack((track - 1 + tracks.length) % tracks.length)} className="w-8 h-7 flex items-center justify-center bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] active:border-t-[#808080] active:border-l-[#808080] text-[10px]">⏮</button>
              <button onClick={togglePlay} className="w-10 h-7 flex items-center justify-center bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] active:border-t-[#808080] active:border-l-[#808080] text-[10px]">{playing ? '⏸' : '▶'}</button>
              <button onClick={() => setTrack((track + 1) % tracks.length)} className="w-8 h-7 flex items-center justify-center bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] active:border-t-[#808080] active:border-l-[#808080] text-[10px]">⏭</button>
              <button onClick={() => { setPlaying(false); setProgress(0); if(audioRef.current) audioRef.current.pause(); }} className="w-8 h-7 flex items-center justify-center bg-[#C0C0C0] border border-white border-b-[#808080] border-r-[#808080] active:border-t-[#808080] active:border-l-[#808080] text-[10px]">⏹</button>
            </div>
            <div className="flex-1 bg-white border-t-[2px] border-l-[2px] border-t-[#808080] border-l-[#808080] border-b-[2px] border-r-[2px] border-b-white border-r-white overflow-y-auto">
              {tracks.map((t, i) => (
                <div key={i} onClick={() => { setTrack(i); if (!playing) togglePlay(); }} className={`px-2 py-1 text-[10px] cursor-pointer flex justify-between ${i === track ? 'bg-[#000080] text-white' : 'text-black hover:bg-gray-200'}`}>
                  <span>{i + 1}. {t.title}</span>
                  <span>{fmt(t.duration)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function StartMenu({
  programsOpen,
  onTogglePrograms,
  onOpen,
  onShutdown,
  onControlPanel,
}: {
  programsOpen: boolean;
  onTogglePrograms: () => void;
  onOpen: (a: AppId) => void;
  onShutdown: () => void;
  onControlPanel: () => void;
}) {
  const item = 'flex items-center justify-between px-3 py-1.5 text-[12px] text-black hover:bg-[#000080] hover:text-white cursor-pointer w-full';
  return (
    <div
      className="absolute bottom-[38px] left-0 w-[220px] z-[9000]"
      style={{ background: '#C0C0C0', border: '2px solid', borderTopColor: '#fff', borderLeftColor: '#fff', borderBottomColor: '#000', borderRightColor: '#000' }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center bg-[#000080] text-white px-2 py-1 text-[11px] font-bold border-b border-[#808080]">Windows 95</div>
      <div className="py-1">
        <button className={item} onClick={() => { playWin95Click(); onTogglePrograms(); }}>
          <span>📁 Programas</span><span>▶</span>
        </button>
        {programsOpen && (
          <div className="absolute left-[218px] top-[28px] w-[170px]" style={{ background: '#C0C0C0', border: '2px solid', borderTopColor: '#fff', borderLeftColor: '#fff', borderBottomColor: '#000', borderRightColor: '#000' }}>
            <button className={item} onClick={() => { playWin95Click(); onOpen('notepad'); }}><span>📝 Bloc de notas</span></button>
            <button className={item} onClick={() => { playWin95Click(); onOpen('paint'); }}><span>🎨 Paint</span></button>
            <button className={item} onClick={() => { playWin95Click(); onOpen('calc'); }}><span>🧮 Calculadora</span></button>
            <button className={item} onClick={() => { playWin95Click(); onOpen('explorer'); }}><span>📁 Explorador</span></button>
          </div>
        )}
        <button className={item} onClick={() => { playWin95Click(); onControlPanel(); }}><span>⚙️ Configuración</span></button>
        <button className={item} onClick={playWin95Click}><span>🔎 Buscar</span></button>
        <button className={item} onClick={playWin95Click}><span>❓ Ayuda</span></button>
        <div className="border-t border-[#808080] my-1" />
        <button className={item} onClick={() => { playWin95Click(); onShutdown(); }}><span>⏻ Apagar el sistema...</span></button>
      </div>
    </div>
  );
}

function Taskbar({
  windows,
  onStart,
  startOpen,
  onTaskClick,
}: {
  windows: WinState[];
  onStart: () => void;
  startOpen: boolean;
  onTaskClick: (id: string) => void;
}) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 h-[38px] flex items-center px-1 gap-1"
      style={{ background: '#C0C0C0', borderTop: '2px solid #fff' }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => { playWin95Click(); onStart(); }}
        className="flex items-center gap-1 px-2 py-1 text-[13px] font-bold text-black"
        style={{ background: '#C0C0C0', border: '2px solid', borderTopColor: startOpen ? '#000' : '#fff', borderLeftColor: startOpen ? '#000' : '#fff', borderBottomColor: startOpen ? '#fff' : '#000', borderRightColor: startOpen ? '#fff' : '#000' }}
      >
        <span className="text-[15px]">⊞</span> Inicio
      </button>

      <div className="flex-1 flex items-center gap-1 overflow-x-auto">
        {windows.map((w) => (
          <button
            key={w.id}
            onClick={() => onTaskClick(w.id)}
            className="flex items-center gap-1 px-2 py-1 text-[11px] text-black min-w-[90px] max-w-[160px] truncate"
            style={{ background: '#C0C0C0', border: '2px solid', borderTopColor: w.minimized ? '#fff' : '#000', borderLeftColor: w.minimized ? '#fff' : '#000', borderBottomColor: w.minimized ? '#000' : '#fff', borderRightColor: w.minimized ? '#000' : '#fff' }}
          >
            <span>{iconFor(w.appId)}</span>
            <span className="truncate">{w.title.split(' - ')[0]}</span>
          </button>
        ))}
      </div>

      <div className="px-2 text-[11px] text-black border-l border-[#808080] h-full flex items-center">
        9:41
      </div>
    </div>
  );
}

function iconFor(app: AppId): string {
  switch (app) {
    case 'notepad': return '📝';
    case 'paint': return '🎨';
    case 'calc': return '🧮';
    case 'explorer': return '📁';
    case 'control': return '⚙️';
    default: return '📄';
  }
}