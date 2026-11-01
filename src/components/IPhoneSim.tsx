import { useRef, useState, useCallback, useEffect } from 'react';

type Screen = 'lock' | 'home' | 'calculator' | 'music' | 'notes' | 'clock' | 'maps' | 'photos' | 'settings' | 'weather' | 'phone' | 'mail' | 'safari' | 'calendar' | 'camera' | 'appstore';

interface AppIcon {
  id: Screen;
  label: string;
  icon: React.ReactNode;
}

export default function IPhoneSim() {
  const [screen, setScreen] = useState<Screen>('lock');
  const [apps, setApps] = useState<AppIcon[]>(DEFAULT_APPS);
  const [dragId, setDragId] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  const reorder = useCallback((from: number, to: number) => {
    if (from === to) return;
    setApps((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  const openApp = (id: Screen) => {
    if (id === 'home') return;
    setScreen(id);
  };

  const goHome = () => {
    setScreen('home');
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <PhoneFrame screen={screen} onHome={goHome}>
        {screen === 'lock' && <LockScreen onUnlock={() => setScreen('home')} />}
        {screen === 'home' && (
          <HomeScreen
            apps={apps}
            onOpen={openApp}
            onDragStart={(i) => setDragId(i)}
            onDragEnter={(i) => setDragOver(i)}
            onDragEnd={() => {
              if (dragId !== null && dragOver !== null) reorder(dragId, dragOver);
              setDragId(null);
              setDragOver(null);
            }}
            dragOver={dragOver}
          />
        )}
        {screen === 'calculator' && <CalculatorApp onHome={goHome} />}
        {screen === 'music' && <MusicApp />}
        {screen === 'notes' && <NotesApp />}
        {screen === 'clock' && <ClockApp />}
        {screen === 'maps' && <PlaceholderApp emoji="🗺️" title="Mapas" onHome={goHome} />}
        {screen === 'photos' && <PlaceholderApp emoji="📷" title="Fotos" onHome={goHome} />}
        {screen === 'settings' && <PlaceholderApp emoji="⚙️" title="Ajustes" onHome={goHome} />}
        {screen === 'weather' && <PlaceholderApp emoji="☀️" title="Tiempo" onHome={goHome} />}
        {screen === 'phone' && <PlaceholderApp emoji="📞" title="Teléfono" onHome={goHome} />}
        {screen === 'mail' && <PlaceholderApp emoji="✉️" title="Correo" onHome={goHome} />}
        {screen === 'safari' && <PlaceholderApp emoji="🧭" title="Safari" onHome={goHome} />}
        {screen === 'calendar' && <PlaceholderApp emoji="📅" title="Calendario" onHome={goHome} />}
        {screen === 'camera' && <PlaceholderApp emoji="📸" title="Cámara" onHome={goHome} />}
        {screen === 'appstore' && <PlaceholderApp emoji="🛍️" title="App Store" onHome={goHome} />}
      </PhoneFrame>
      <p className="text-[11px] text-slate-400">
        Arrastra para desbloquear · mantén y arrastra un icono para reordenar
      </p>
    </div>
  );
}

function PhoneFrame({
  children,
  onHome,
  screen,
}: {
  children: React.ReactNode;
  onHome: () => void;
  screen: Screen;
}) {
  return (
    <div
      className="relative w-[290px] h-[580px] rounded-[40px] p-[10px] z-10"
      style={{
        background: 'linear-gradient(145deg, #2a2a2a, #0a0a0a)',
        boxShadow: '0 12px 30px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.15)',
      }}
    >
      <div className="relative w-full h-full rounded-[32px] overflow-hidden bg-black">
        <div className="absolute top-0 left-0 right-0 h-[24px] z-50 flex items-center justify-between px-5 text-white text-[11px] font-semibold" style={{ pointerEvents: 'none' }}>
          <span>9:41</span>
          <div className="flex items-center gap-1">
            <span className="text-[10px]">📶</span>
            <span className="text-[10px]">🔋</span>
          </div>
        </div>

        {children}

        {screen !== 'lock' && (
          <button
            onClick={onHome}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 w-[34px] h-[34px] rounded-full border-2 border-white/30 z-50 flex items-center justify-center hover:bg-white/10 transition"
            aria-label="Inicio"
          >
            <div className="w-[10px] h-[10px] rounded-sm border border-white/50" />
          </button>
        )}
      </div>
    </div>
  );
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pos, setPos] = useState(0);
  const startX = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const maxSlide = 180;

  const onDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const delta = e.clientX - startX.current;
    setPos(Math.max(0, Math.min(maxSlide, delta)));
  };
  const onUp = () => {
    if (pos > maxSlide * 0.6) {
      onUnlock();
    }
    setPos(0);
    startX.current = null;
  };

  const time = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
  const date = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 flex flex-col items-center justify-between py-12"
      style={{
        background: 'linear-gradient(to bottom, #1a3a5c 0%, #2d5a8e 30%, #4a8bc2 60%, #7bb8e0 100%)',
      }}
    >
      <div className="flex flex-col items-center mt-6">
        <div className="text-white text-[13px] font-medium capitalize opacity-90">{date}</div>
        <div className="text-white text-[64px] font-light tracking-tight leading-none mt-1" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
          {time}
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 opacity-70">
        <div className="text-white text-[28px]">🌙</div>
      </div>

      <div className="flex flex-col items-center gap-2 mb-6">
        <div className="text-white/70 text-[13px] font-medium">Desliza para desbloquear</div>
        <div
          className="relative w-[220px] h-[48px] rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.2)' }}
        >
          <div
            className="absolute top-0 bottom-0 flex items-center"
            style={{ left: `${pos}px`, transition: startX.current === null ? 'left 0.3s ease' : 'none' }}
          >
            <div
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              className="w-[44px] h-[44px] rounded-full ml-[2px] flex items-center justify-center cursor-grab active:cursor-grabbing"
              style={{
                background: 'linear-gradient(to bottom, #f5f5f5, #c0c0c0)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.8)',
              }}
            >
              <span className="text-slate-600 text-[18px]">→</span>
            </div>
          </div>
          <div className="absolute inset-0 flex items-center pl-[56px] text-white/50 text-[12px] pointer-events-none">
            deslizar →
          </div>
        </div>
      </div>
    </div>
  );
}

const DEFAULT_APPS: AppIcon[] = [
  { id: 'phone', label: 'Teléfono', icon: '📞' },
  { id: 'mail', label: 'Correo', icon: '✉️' },
  { id: 'safari', label: 'Safari', icon: '🧭' },
  { id: 'maps', label: 'Mapas', icon: '🗺️' },
  { id: 'calculator', label: 'Calculadora', icon: null },
  { id: 'calendar', label: 'Calendario', icon: '📅' },
  { id: 'photos', label: 'Fotos', icon: '📷' },
  { id: 'camera', label: 'Cámara', icon: '📸' },
  { id: 'clock', label: 'Reloj', icon: null },
  { id: 'weather', label: 'Tiempo', icon: '☀️' },
  { id: 'notes', label: 'Notas', icon: '📝' },
  { id: 'settings', label: 'Ajustes', icon: '⚙️' },
  { id: 'music', label: 'Música', icon: '🎵' },
  { id: 'appstore', label: 'App Store', icon: '🛍️' },
  { id: 'calculator', label: '', icon: null },
  { id: 'calculator', label: '', icon: null },
];

function HomeScreen({
  apps,
  onOpen,
  onDragStart,
  onDragEnter,
  onDragEnd,
  dragOver,
}: {
  apps: AppIcon[];
  onOpen: (id: Screen) => void;
  onDragStart: (i: number) => void;
  onDragEnter: (i: number) => void;
  onDragEnd: () => void;
  dragOver: number | null;
}) {
  const visible = apps.filter((a) => a.label !== '');
  return (
    <div
      className="absolute inset-0 pt-[30px] px-3"
      style={{
        background: 'linear-gradient(to bottom, #1e2a45 0%, #2c3e6b 50%, #3a5a8c 100%)',
      }}
    >
      <div className="grid grid-cols-4 gap-x-3 gap-y-4">
        {visible.map((app, i) => (
          <button
            key={`${app.id}-${i}`}
            draggable
            onDragStart={() => onDragStart(i)}
            onDragEnter={() => onDragEnter(i)}
            onDragEnd={onDragEnd}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => onOpen(app.id)}
            className="flex flex-col items-center gap-1 group"
            style={{ opacity: dragOver === i ? 0.4 : 1 }}
          >
            <div
              className="w-[50px] h-[50px] rounded-[12px] flex items-center justify-center text-[26px] group-active:scale-90 transition-transform"
              style={{
                background: appBg(app.id),
                boxShadow: '0 2px 5px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.2)',
              }}
            >
              {app.icon ?? <CustomIcon id={app.id} />}
            </div>
            <span className="text-white text-[10px] font-medium text-center leading-tight" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>
              {app.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function appBg(id: Screen): string {
  const bgs: Partial<Record<Screen, string>> = {
    phone: 'linear-gradient(to bottom, #4dd858, #2ba83a)',
    mail: 'linear-gradient(to bottom, #5ac8fa, #007aff)',
    safari: 'linear-gradient(to bottom, #e8e8e8, #a0a0a0)',
    maps: 'linear-gradient(to bottom, #a8e06a, #56ab2f)',
    calendar: 'linear-gradient(to bottom, #ffffff, #e0e0e0)',
    photos: 'linear-gradient(to bottom, #f5f5f5, #d0d0d0)',
    camera: 'linear-gradient(to bottom, #555555, #222222)',
    weather: 'linear-gradient(to bottom, #5ac8fa, #007aff)',
    notes: 'linear-gradient(to bottom, #fff9e6, #ffe080)',
    settings: 'linear-gradient(to bottom, #d0d0d0, #808080)',
    music: 'linear-gradient(to bottom, #ff6b9d, #c92a68)',
    appstore: 'linear-gradient(to bottom, #5ac8fa, #007aff)',
  };
  return bgs[id] ?? 'linear-gradient(to bottom, #e0e0e0, #a0a0a0)';
}

function CustomIcon({ id }: { id: Screen }) {
  if (id === 'calculator') {
    return (
      <div className="flex flex-col w-[34px] h-[34px] rounded-[4px] overflow-hidden">
        <div className="h-[9px] bg-[#1a1a1a] flex items-center justify-end px-1 text-white text-[7px]">0</div>
        <div className="grid grid-cols-4 gap-[1px] flex-1 bg-[#1a1a1a]">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className={i % 4 === 3 ? 'bg-[#ff9500]' : i < 4 ? 'bg-[#a5a5a5]' : 'bg-[#333333]'} />
          ))}
        </div>
      </div>
    );
  }
  if (id === 'clock') {
    return (
      <div className="w-[36px] h-[36px] rounded-full bg-white border-2 border-black relative flex items-center justify-center">
        <div className="absolute w-[1px] h-[12px] bg-black top-2 left-1/2 -translate-x-1/2 origin-bottom" style={{ transform: 'translateX(-50%) rotate(0deg)' }} />
        <div className="absolute w-[1.5px] h-[8px] bg-black left-1/2 top-1/2 origin-left" style={{ transform: 'rotate(90deg)' }} />
        <div className="w-[3px] h-[3px] rounded-full bg-black z-10" />
      </div>
    );
  }
  return null;
}

// ---------- CALCULADORA MEJORADA ----------

function CalculatorApp({ onHome: _onHome }: { onHome: () => void }) {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const [expression, setExpression] = useState('');

  const inputDigit = (d: string) => {
    if (fresh) { setDisplay(d); setFresh(false); }
    else setDisplay(display === '0' ? d : display + d);
  };

  const inputDot = () => {
    if (fresh) { setDisplay('0.'); setFresh(false); }
    else if (!display.includes('.')) setDisplay(display + '.');
  };

  const compute = (a: number, b: number, o: string): number => {
    switch (o) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? NaN : a / b;
      default: return b;
    }
  };

  const applyOp = (o: string) => {
    const cur = parseFloat(display);
    let newAcc: number;

    if (acc === null) {
      newAcc = cur;
      setExpression(`${cur} ${o}`);
    } else if (op && !fresh) { 
      newAcc = compute(acc, cur, op); 
      setExpression(`${acc} ${op} ${cur} ${o}`);
      setDisplay(isNaN(newAcc) ? 'Error' : String(newAcc));
    } else {
      newAcc = acc;
      setExpression(`${acc} ${o}`);
    }

    setAcc(newAcc);
    setOp(o);
    setFresh(true);
  };

  const equals = () => {
    if (op === null || acc === null) return;
    const cur = parseFloat(display);
    const r = compute(acc, cur, op);
    setExpression(`${acc} ${op} ${cur} =`);
    setDisplay(isNaN(r) ? 'Error' : String(r));
    setAcc(null);
    setOp(null);
    setFresh(true);
  };

  const clear = () => { 
    setDisplay('0'); 
    setAcc(null); 
    setOp(null); 
    setFresh(true); 
    setExpression('');
  };
  
  const sign = () => setDisplay(String(parseFloat(display) * -1));
  const percent = () => setDisplay(String(parseFloat(display) / 100));
  
  const backspace = () => {
    if (fresh) return;
    if (display.length > 1) setDisplay(display.slice(0, -1));
    else { setDisplay('0'); setFresh(true); }
  };

  const sqrt = () => { 
    const v = parseFloat(display); 
    setExpression(`√(${display})`); 
    setDisplay(String(Math.sqrt(v))); 
    setFresh(true); 
  };

  const inverse = () => { 
    setExpression(`1/(${display})`); 
    setDisplay(String(1 / parseFloat(display))); 
    setFresh(true); 
  };

  const buttons = [
    { label: display !== '0' && !fresh ? 'C' : 'AC', onClick: clear, bg: '#A5A5A5', color: '#000', span: false },
    { label: '←', onClick: backspace, bg: '#A5A5A5', color: '#000', span: false },
    { label: '%', onClick: percent, bg: '#A5A5A5', color: '#000', span: false },
    { label: '÷', onClick: () => applyOp('÷'), bg: '#FF9F0A', color: '#fff', span: false },
    
    { label: '7', onClick: () => inputDigit('7'), bg: '#333333', color: '#fff', span: false },
    { label: '8', onClick: () => inputDigit('8'), bg: '#333333', color: '#fff', span: false },
    { label: '9', onClick: () => inputDigit('9'), bg: '#333333', color: '#fff', span: false },
    { label: '×', onClick: () => applyOp('×'), bg: '#FF9F0A', color: '#fff', span: false },
    
    { label: '4', onClick: () => inputDigit('4'), bg: '#333333', color: '#fff', span: false },
    { label: '5', onClick: () => inputDigit('5'), bg: '#333333', color: '#fff', span: false },
    { label: '6', onClick: () => inputDigit('6'), bg: '#333333', color: '#fff', span: false },
    { label: '−', onClick: () => applyOp('−'), bg: '#FF9F0A', color: '#fff', span: false },
    
    { label: '1', onClick: () => inputDigit('1'), bg: '#333333', color: '#fff', span: false },
    { label: '2', onClick: () => inputDigit('2'), bg: '#333333', color: '#fff', span: false },
    { label: '3', onClick: () => inputDigit('3'), bg: '#333333', color: '#fff', span: false },
    { label: '+', onClick: () => applyOp('+'), bg: '#FF9F0A', color: '#fff', span: false },
    
    { label: '0', onClick: () => inputDigit('0'), bg: '#333333', color: '#fff', span: true },
    { label: ',', onClick: inputDot, bg: '#333333', color: '#fff', span: false },
    { label: '=', onClick: equals, bg: '#FF9F0A', color: '#fff', span: false },
  ];

  return (
    <div className="absolute inset-0 flex flex-col bg-black pt-[30px] pb-6 px-4">
      {/* Pantalla de dos líneas */}
      <div className="flex-1 flex flex-col items-end justify-end pb-4">
        <span className="text-gray-400 text-[16px] h-6 truncate max-w-full">
          {expression || '\u00A0'}
        </span>
        <span className="text-white text-[64px] font-light leading-none truncate tracking-tight">
          {display}
        </span>
      </div>

      {/* Teclado */}
      <div className="grid grid-cols-4 gap-3">
        {buttons.map((btn, i) => (
          <button
            key={`${btn.label}-${i}`}
            onClick={btn.onClick}
            className={`flex items-center justify-center rounded-full text-[28px] font-medium transition-all active:opacity-70 ${
              btn.span ? 'col-span-2 justify-start pl-7' : 'aspect-square'
            }`}
            style={{ background: btn.bg, color: btn.color }}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Botones extra */}
      <div className="flex justify-center gap-4 mt-2">
        <button onClick={sqrt} className="text-[#FF9F0A] text-[14px] font-medium px-4 py-1 rounded bg-[#1C1C1E]">√x</button>
        <button onClick={inverse} className="text-[#FF9F0A] text-[14px] font-medium px-4 py-1 rounded bg-[#1C1C1E]">1/x</button>
      </div>
    </div>
  );
}

// ---------- Música (Nombres unificados) ----------

function MusicApp() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [track, setTrack] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 🎵 Lista de canciones unificada con Windows 95 y XP
  const tracks = [
    { title: 'Auto Rojo', artist: 'Vilma Palma e Vampiros', file: '/xp-musica1.mpeg', duration: 225 },
    { title: 'Avispas', artist: 'Juan Luis Guerra', file: '/xp-musica2.mpeg', duration: 250 },
    { title: 'Amor Mio', artist: 'Diego Barrera Requintista, Los Miranda', file: '/xp-musica3.mpeg', duration: 200 },
    { title: 'Obsessica', artist: 'Malcolm Todd', file: '/xp-musica4.mpeg', duration: 210 },
  ];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    
    audioRef.current = new Audio(tracks[track].file);
    audioRef.current.loop = true;

    if (playing) {
      audioRef.current.play().catch((e) => console.log('Audio bloqueado', e));
    }

    return () => {
      audioRef.current?.pause();
    };
  }, [track]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch((e) => console.log('Audio bloqueado', e));
    }
    setPlaying(!playing);
  };

  const changeTrack = (newIndex: number) => {
    setTrack(newIndex);
    setProgress(0);
  };

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= tracks[track].duration) {
          changeTrack((track + 1) % tracks.length);
          return 0;
        }
        return p + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [playing, track]);

  const cur = tracks[track];
  const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const covers = [
    'linear-gradient(135deg, #ff6b9d, #c92a68)',
    'linear-gradient(135deg, #4993ff, #0058e6)',
    'linear-gradient(135deg, #ffaa00, #ff6600)',
    'linear-gradient(135deg, #22c55e, #16a34a)',
  ];

  return (
    <div className="absolute inset-0 flex flex-col items-center pt-[40px] px-5 pb-[50px]" style={{ background: 'linear-gradient(to bottom, #2a2a3e, #1a1a2e)' }}>
      <div className="text-white/60 text-[11px] uppercase tracking-wider mb-1">Reproduciendo ahora</div>
      <div className="text-white text-[14px] font-semibold mb-4 text-center truncate w-full">{cur.title}</div>

      <div
        className="w-[160px] h-[160px] rounded-[10px] mb-5 flex items-center justify-center text-4xl"
        style={{
          background: covers[track % covers.length],
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}
      >
        🎵
      </div>

      <div className="text-center mb-3">
        <div className="text-white text-[15px] font-semibold">{cur.title}</div>
        <div className="text-gray-400 text-[12px]">{cur.artist}</div>
      </div>

      <div className="w-full mb-4">
        <div className="h-[3px] bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full" style={{ width: `${(progress / cur.duration) * 100}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-gray-400 mt-1">
          <span>{fmt(progress)}</span>
          <span>-{fmt(cur.duration - progress)}</span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button onClick={() => changeTrack((track - 1 + tracks.length) % tracks.length)} className="text-white text-[24px] active:scale-90 transition">⏮</button>
        <button onClick={togglePlay} className="w-[52px] h-[52px] rounded-full bg-white flex items-center justify-center text-[24px] text-black active:scale-90 transition">
          {playing ? '⏸' : '▶'}
        </button>
        <button onClick={() => changeTrack((track + 1) % tracks.length)} className="text-white text-[24px] active:scale-90 transition">⏭</button>
      </div>

      <div className="w-full mt-6 flex-1 overflow-y-auto">
        {tracks.map((t, i) => (
          <button
            key={i}
            onClick={() => { changeTrack(i); if (!playing) togglePlay(); }}
            className="w-full text-left px-3 py-2 text-[12px] rounded text-gray-300 hover:bg-white/10"
            style={{ background: i === track ? 'rgba(255,255,255,0.1)' : 'transparent' }}
          >
            <span className="text-gray-500 mr-2">{i + 1}.</span>
            {t.title}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- Notes ----------

function NotesApp() {
  const [text, setText] = useState('Escribe aquí tu nota...');
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const i = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col bg-[#fff9e6] pt-[30px] px-4 pb-[50px]">
      <div className="text-center text-[11px] text-gray-500 mb-2">
        {time.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 w-full bg-transparent text-[15px] text-[#333] outline-none resize-none leading-relaxed"
        style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}
        spellCheck={false}
      />
      <div className="text-[10px] text-gray-400 text-right mt-1">{text.length} caracteres</div>
    </div>
  );
}

// ---------- Clock ----------

function ClockApp() {
  const [time, setTime] = useState(new Date());
  const [tab, setTab] = useState<'world' | 'alarm' | 'stopwatch'>('world');

  useEffect(() => {
    const i = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(i);
  }, []);

  const sec = time.getSeconds();
  const min = time.getMinutes();
  const hr = time.getHours() % 12;

  const secAng = sec * 6;
  const minAng = min * 6 + sec * 0.1;
  const hrAng = hr * 30 + min * 0.5;

  return (
    <div className="absolute inset-0 flex flex-col bg-black pt-[30px]">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="relative w-[160px] h-[160px] rounded-full bg-white border-4 border-gray-300 mb-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-[2px] h-[6px] bg-black"
              style={{
                top: '4px',
                left: '50%',
                transformOrigin: '50% 76px',
                transform: `translateX(-50%) rotate(${i * 30}deg)`,
              }}
            />
          ))}
          <div className="absolute w-[3px] h-[40px] bg-black left-1/2 top-1/2 origin-bottom" style={{ transform: `translate(-50%, -100%) rotate(${hrAng}deg)` }} />
          <div className="absolute w-[2px] h-[58px] bg-black left-1/2 top-1/2 origin-bottom" style={{ transform: `translate(-50%, -100%) rotate(${minAng}deg)` }} />
          <div className="absolute w-[1px] h-[62px] bg-[#ff9500] left-1/2 top-1/2 origin-bottom" style={{ transform: `translate(-50%, -100%) rotate(${secAng}deg)` }} />
          <div className="absolute w-[8px] h-[8px] rounded-full bg-black left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10" />
        </div>
        <div className="text-white text-[32px] font-light tracking-tight">
          {time.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </div>
        <div className="text-gray-400 text-[13px] mt-1 capitalize">
          {time.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </div>

      <div className="flex border-t border-white/10 pb-[40px]">
        {(['world', 'alarm', 'stopwatch'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="flex-1 py-2 text-[11px] font-medium"
            style={{ color: tab === t ? '#ff9500' : '#666' }}
          >
            {t === 'world' ? 'Mundial' : t === 'alarm' ? 'Alarma' : 'Cronómetro'}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- Placeholder ----------

function PlaceholderApp({ emoji, title, onHome: _onHome }: { emoji: string; title: string; onHome: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-gray-800 to-gray-900 pt-[30px]">
      <div className="text-5xl mb-3">{emoji}</div>
      <div className="text-white text-[18px] font-semibold mb-2">{title}</div>
      <div className="text-gray-400 text-[12px] px-8 text-center">
        Esta app es una demostración del museo. Pulsa el botón inicio para volver.
      </div>
    </div>
  );
}