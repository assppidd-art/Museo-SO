import { useRef, useState, useCallback, useEffect } from 'react';

type AppId = 'browser' | 'player' | 'documents';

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

/* AQUÍ ESTÁ EL CAMBIO DE TAMAÑO DE LAS VENTANAS */
const APP_META: Record<AppId, { title: string; w: number; h: number }> = {
  browser: { title: 'Internet Explorer', w: 500, h: 220 },
  player: { title: 'Reproductor de Windows Media', w: 380, h: 180 },
  documents: { title: 'Mis documentos', w: 580, h: 240 },
};

export default function XpDesktop() {
  const [windows, setWindows] = useState<WinState[]>([]);
  const [startOpen, setStartOpen] = useState(false);
  const [shuttingDown, setShuttingDown] = useState(false);
  const dragRef = useRef<{ id: string; offX: number; offY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const playXpClick = useCallback(() => {
    try {
      const audio = new Audio('/xp-click.mp3');
      audio.volume = 0.8;
      const playPromise = audio.play();
      
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(800, ctx.currentTime);
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        });
      }
    } catch (e) {
      console.log('Audio no soportado', e);
    }
  }, []);

  const openApp = useCallback((appId: AppId) => {
    setStartOpen(false);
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
    const off = (wSeq % 4) * 24;
    setWindows((prev) => [
      ...prev,
      {
        id: `w${wSeq}`,
        appId,
        title: meta.title,
        x: 80 + off,
        y: 18 + off,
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
              y: Math.max(0, Math.min(rect.height - 70, py - d.offY)),
            }
          : w
      )
    );
  };

  const onPointerUp = () => { dragRef.current = null; };

  const handleShutdown = () => {
    setWindows([]);
    setStartOpen(false);
    setShuttingDown(true);
  };

  if (shuttingDown) {
    return (
      /* AQUÍ TAMBIÉN CAMBIA EL ALTO A 600px */
      <div className="w-full h-[450px] flex flex-col items-center justify-center bg-[#5A7EDC] text-white font-sans select-none">
        <div className="flex items-center gap-4 mb-8">
          <span className="text-4xl">🪟</span>
          <h2 className="text-3xl font-bold tracking-wide drop-shadow-md">Windows se está cerrando...</h2>
        </div>
        <p className="text-sm opacity-90 mb-12">Guardando la configuración del sistema.</p>
        <button
          onClick={() => setShuttingDown(false)}
          className="px-8 py-2 bg-[#ECE9D8] text-black font-bold text-sm rounded shadow-[2px_2px_0_#0A246A] border border-white active:border-[#0A246A] active:bg-[#D4D0C8]"
        >
          Reiniciar Sistema
        </button>
      </div>
    );
  }

  return (
    /* AQUÍ ESTÁ EL CAMBIO DEL CONTENEDOR PRINCIPAL A 600px */
    <div
      ref={containerRef}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerDown={() => setStartOpen(false)}
      className="relative w-full h-[450px] overflow-hidden select-none"
      style={{ fontFamily: 'Tahoma, "Segoe UI", Verdana, sans-serif' }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, #4A90D9 0%, #6BB6F0 45%, #8FD0A0 55%, #5BA84A 75%, #3D8B33 100%)',
        }}
      />
      <svg className="absolute bottom-[34px] left-0 w-full" height="160" viewBox="0 0 800 160" preserveAspectRatio="none">
        <ellipse cx="200" cy="180" rx="380" ry="120" fill="#4FA040" />
        <ellipse cx="600" cy="190" rx="340" ry="100" fill="#5BB04C" />
      </svg>

      <div className="absolute top-3 left-3 flex flex-col gap-4 z-[5]">
        <DesktopIcon emoji="🌐" label="Internet Explorer" onOpen={() => { playXpClick(); openApp('browser'); }} />
        <DesktopIcon emoji="🎵" label="Reproductor de música" onOpen={() => { playXpClick(); openApp('player'); }} />
        <DesktopIcon emoji="📁" label="Mis documentos" onOpen={() => { playXpClick(); openApp('documents'); }} />
      </div>

      {windows.map((win) =>
        win.minimized ? null : (
          <XpWindow
            key={win.id}
            win={win}
            openApp={openApp}
            onTitleDown={onTitleDown}
            onClose={() => { playXpClick(); closeWin(win.id); }}
            onMin={() => { playXpClick(); toggleMin(win.id); }}
          />
        )
      )}

      {startOpen && (
        <XpStartMenu 
          onOpen={(app) => { playXpClick(); openApp(app); }} 
          onClose={() => setStartOpen(false)} 
          onShutdown={() => { playXpClick(); handleShutdown(); }}
        />
      )}

      <XpTaskbar
        windows={windows}
        startOpen={startOpen}
        onStart={() => { playXpClick(); setStartOpen((s) => !s); }}
        onTaskClick={(id) => {
          playXpClick();
          const w = windows.find((x) => x.id === id);
          if (w?.minimized) focusWin(id);
          else if (w && w.z === Math.max(...windows.map((x) => x.z))) toggleMin(id);
          else focusWin(id);
        }}
      />
    </div>
  );
}

function DesktopIcon({ emoji, label, onOpen }: { emoji: string; label: string; onOpen: () => void }) {
  return (
    <button
      onDoubleClick={onOpen}
      className="flex flex-col items-center w-[76px] gap-0.5 group"
    >
      <span className="text-3xl leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] group-hover:scale-105 transition-transform">{emoji}</span>
      <span className="text-[11px] text-white text-center px-1 leading-tight rounded group-focus:bg-[#0A3AAB] group-focus:text-white" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.7)' }}>
        {label}
      </span>
    </button>
  );
}

function XpWindow({
  win,
  openApp,
  onTitleDown,
  onClose,
  onMin,
}: {
  win: WinState;
  openApp: (appId: AppId) => void;
  onTitleDown: (e: React.PointerEvent, w: WinState) => void;
  onClose: () => void;
  onMin: () => void;
}) {
  return (
    <div
      className="absolute flex flex-col rounded-t-lg overflow-hidden"
      style={{
        left: win.x,
        top: win.y,
        width: win.w,
        height: win.h,
        zIndex: win.z,
        background: '#ECE9D8',
        border: '1px solid #0A246A',
        boxShadow: '2px 2px 8px rgba(0,0,0,0.3)',
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        onPointerDown={(e) => onTitleDown(e, win)}
        className="h-[28px] flex items-center justify-between px-2 cursor-move"
        style={{
          background: 'linear-gradient(to bottom, #0058E6 0%, #0A3AAB 45%, #1058D0 50%, #4993FF 100%)',
          color: '#fff',
        }}
      >
        <span className="text-[12px] font-bold truncate pl-1 drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">{win.title}</span>
        <div className="flex gap-1">
          <RoundBtn label="—" onClick={onMin} />
          <RoundBtn label="▢" onClick={() => {}} />
          <RoundBtn label="✕" onClick={onClose} close />
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {win.appId === 'browser' && <Browser />}
        {win.appId === 'player' && <MediaPlayer />}
        {win.appId === 'documents' && <Documents openApp={openApp} />}
      </div>
    </div>
  );
}

function RoundBtn({ label, onClick, close }: { label: string; onClick: () => void; close?: boolean }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="w-[20px] h-[18px] rounded-full text-[10px] flex items-center justify-center font-bold text-white"
      style={{
        background: close ? '#E84B3C' : '#3A7BD5',
        border: '1px solid rgba(255,255,255,0.4)',
      }}
    >
      {label}
    </button>
  );
}

const PAGES: Record<string, { title: string; render: (nav: (url: string) => void) => React.ReactNode }> = {
  'www.museo-so.com/bienvenida': {
    title: 'Bienvenida - Museo del SO',
    render: (nav) => (
      <div className="p-4 text-black">
        <h1 className="text-xl font-bold text-[#003399] mb-2">¡Bienvenido a Internet!</h1>
        <p className="text-[13px] leading-relaxed mb-3">
          Has llegado al Museo de Sistemas Operativos. En los años 2000, millones de personas
          se conectaron por primera vez a la red desde su casa. Esto cambió todo: la forma de
          comunicarnos, de aprender, de trabajar y de divertirnos.
        </p>
        <div className="my-3 p-2 bg-[#FFF7D0] border border-[#E8C800] text-[12px]">
          💡 Internet no es una sola cosa: es una red de redes que conecta computadoras de todo el mundo.
        </div>
        <h2 className="text-sm font-bold mt-4 mb-1">Explora más:</h2>
        <ul className="text-[13px] text-[#0000EE] underline space-y-1">
          <li><button onClick={() => nav('www.museo-so.com/noticias')} className="hover:text-[#551A8B]">📰 Noticias de tecnología de los 2000</button></li>
          <li><button onClick={() => nav('www.museo-so.com/musica')} className="hover:text-[#551A8B]">🎵 Descargar música</button></li>
        </ul>
      </div>
    ),
  },
  'www.museo-so.com/noticias': {
    title: 'Noticias de tecnología - Museo del SO',
    render: (nav) => (
      <div className="p-4 text-black">
        <h1 className="text-xl font-bold text-[#003399] mb-2">Noticias de los 2000</h1>
        <div className="space-y-3 text-[13px] leading-relaxed">
          <article className="border-b border-gray-300 pb-2">
            <h2 className="font-bold text-sm">2001: Lanza Windows XP</h2>
            <p>Microsoft unifica las líneas de consumo y profesional con una interfaz colorida y amigable. El botón Inicio se vuelve verde.</p>
          </article>
          <article className="border-b border-gray-300 pb-2">
            <h2 className="font-bold text-sm">2003: iTunes revoluciona la música</h2>
            <p>Apple lanza su tienda de música digital. Cada canción cuesta 0,99 € y cambia la industria para siempre.</p>
          </article>
          <article className="border-b border-gray-300 pb-2">
            <h2 className="font-bold text-sm">2004: Firefox desafía a Explorer</h2>
            <p>Un navegador libre gana cuota de mercado frente al dominante Internet Explorer. El navegador deja de ser un producto: es una herramienta.</p>
          </article>
          <article>
            <h2 className="font-bold text-sm">2007: El iPhone redefine el móvil</h2>
            <p>Apple presenta un teléfono sin teclado físico, todo pantalla táctil. Inicia la era moderna del smartphone.</p>
          </article>
        </div>
        <div className="mt-3 text-[12px]">
          <button onClick={() => nav('www.museo-so.com/bienvenida')} className="text-[#0000EE] underline hover:text-[#551A8B]">← Volver a la bienvenida</button>
        </div>
      </div>
    ),
  },
  'www.museo-so.com/musica': {
    title: 'Música - Museo del SO',
    render: (nav) => (
      <div className="p-4 text-black">
        <h1 className="text-xl font-bold text-[#003399] mb-2">Descargar música 🎵</h1>
        <p className="text-[13px] leading-relaxed mb-3">
          A principios de los 2000, programas como Napster y luego iTunes cambiaron cómo escuchábamos
          música. Antes se compraba un CD entero; ahora, una canción a la vez.
        </p>
        <div className="space-y-2">
          {[
            { name: 'Canción del verano.mp3', size: '3.2 MB', time: '3:45' },
            { name: 'Rock clásico.mp3', size: '4.1 MB', time: '4:10' },
            { name: 'Balada suave.mp3', size: '2.8 MB', time: '3:20' },
          ].map((song) => (
            <div key={song.name} className="flex items-center justify-between p-2 bg-white border border-gray-300 rounded">
              <div>
                <div className="text-[13px] font-semibold">🎵 {song.name}</div>
                <div className="text-[11px] text-gray-500">{song.size} · {song.time}</div>
              </div>
              <button
                onClick={() => nav('www.museo-so.com/bienvenida')}
                className="px-3 py-1 text-[11px] text-white rounded"
                style={{ background: 'linear-gradient(to bottom, #5BA8F0, #0A5BD0)' }}
              >
                Descargar
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[12px]">
          <button onClick={() => nav('www.museo-so.com/bienvenida')} className="text-[#0000EE] underline hover:text-[#551A8B]">← Volver a la bienvenida</button>
        </div>
      </div>
    ),
  },
};

function Browser() {
  const [history, setHistory] = useState<string[]>(['www.museo-so.com/bienvenida']);
  const [idx, setIdx] = useState(0);
  const [urlInput, setUrlInput] = useState('www.museo-so.com/bienvenida');
  const [loading, setLoading] = useState(false);

  const current = history[idx];

  const navigate = useCallback((url: string) => {
    setLoading(true);
    setTimeout(() => setLoading(false), 400);
    setHistory((prev) => [...prev.slice(0, idx + 1), url]);
    setIdx((i) => i + 1);
    setUrlInput(url);
  }, [idx]);

  const goBack = () => {
    if (idx > 0) { setIdx(idx - 1); setUrlInput(history[idx - 1]); }
  };
  const goForward = () => {
    if (idx < history.length - 1) { setIdx(idx + 1); setUrlInput(history[idx + 1]); }
  };
  const goHome = () => navigate('www.museo-so.com/bienvenida');

  const submitUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = urlInput.trim();
    if (clean && clean !== current) navigate(clean);
  };

  const page = PAGES[current];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-1 p-1 bg-[#ECE9D8] border-b border-gray-400">
        <NavBtn label="←" onClick={goBack} disabled={idx === 0} />
        <NavBtn label="→" onClick={goForward} disabled={idx >= history.length - 1} />
        <NavBtn label="■" onClick={() => setLoading(false)} />
        <NavBtn label="🏠" onClick={goHome} />
      </div>
      <form onSubmit={submitUrl} className="flex items-center gap-1 px-1 py-1 bg-[#ECE9D8] border-b border-gray-400">
        <span className="text-[11px] text-gray-700 ml-1">Dirección</span>
        <input
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          className="flex-1 px-2 py-0.5 text-[12px] text-black border border-gray-400 bg-white outline-none"
          spellCheck={false}
        />
        <button type="submit" className="px-2 py-0.5 text-[11px] text-black bg-[#ECE9D8] border border-gray-400 rounded">Ir</button>
      </form>
      <div className="flex-1 overflow-y-auto bg-white relative">
        {loading && (
          <div className="absolute inset-0 bg-white flex items-center justify-center text-[13px] text-gray-600 z-10">
            <span className="animate-pulse">Cargando {current}...</span>
          </div>
        )}
        {page ? page.render(navigate) : (
          <div className="p-6 text-center text-gray-700">
            <div className="text-3xl mb-2">⚠️</div>
            <h2 className="text-lg font-bold mb-1">No se puede mostrar la página</h2>
            <p className="text-[13px]">La dirección <b>{current}</b> no existe en este museo.</p>
            <p className="text-[12px] text-gray-500 mt-2">Prueba: www.museo-so.com/bienvenida</p>
          </div>
        )}
      </div>
      <div className="px-2 py-0.5 text-[10px] text-gray-600 bg-[#ECE9D8] border-t border-gray-400 flex justify-between">
        <span>{loading ? 'Abriendo página...' : 'Listo'}</span>
        <span>🔒 Internet</span>
      </div>
    </div>
  );
}

function NavBtn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-[26px] h-[24px] text-[14px] flex items-center justify-center rounded border border-gray-400"
      style={{
        background: disabled ? '#E0E0E0' : 'linear-gradient(to bottom, #F5F5F5, #D0D0D0)',
        opacity: disabled ? 0.5 : 1,
        color: disabled ? '#999' : '#333',
      }}
    >
      {label}
    </button>
  );
}

function MediaPlayer() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [bars, setBars] = useState<number[]>(Array(16).fill(4));
  const [track, setTrack] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const tracks = [
    { title: 'Auto Rojo', artist: 'Vilma Palma e Vampiros', file: '/xp-musica1.mpeg', time: '3:45' },
    { title: 'Avispas', artist: 'Juan Luis Guerra', file: '/xp-musica2.mpeg', time: '4:10' },
    { title: 'Amor Mio', artist: 'Diego Barrera Requintista, Los Miranda', file: '/xp-musica3.mpeg', time: '3:20' },
    { title: 'Obsessica', artist: 'Malcolm Todd', file: '/xp-musica4.mpeg', time: '2:50' },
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
    if (!playing) {
      setBars(Array(16).fill(4));
      return;
    }
    const interval = setInterval(() => {
      setBars((prev) => prev.map(() => Math.random() * 44 + 6));
      setProgress((p) => (p >= 100 ? 0 : p + 0.6));
    }, 150);
    return () => clearInterval(interval);
  }, [playing]);

  return (
    <div className="flex flex-col h-full" style={{ background: 'linear-gradient(to bottom, #2A2A3E, #1A1A2E)' }}>
      <div className="flex items-end justify-center gap-1 h-[90px] py-3 px-4">
        {bars.map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t transition-all"
            style={{
              height: `${h}px`,
              background: `linear-gradient(to top, #00E5FF, #4993FF, #7B68EE)`,
              transitionDuration: '150ms',
            }}
          />
        ))}
      </div>

      <div className="px-4 py-2 text-center text-white">
        <div className="text-[13px] font-bold">{tracks[track].title}</div>
        <div className="text-[11px] text-gray-300">{tracks[track].artist}</div>
      </div>

      <div className="px-4 py-1">
        <div className="h-2 bg-black/40 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{ width: `${progress}%`, background: 'linear-gradient(to right, #00E5FF, #4993FF)' }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
          <span>{formatTime(progress)}</span>
          <span>{tracks[track].time}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 py-2">
        <button
          onClick={() => changeTrack((track - 1 + tracks.length) % tracks.length)}
          className="w-8 h-8 rounded-full text-white text-sm flex items-center justify-center"
          style={{ background: 'linear-gradient(to bottom, #5BA8F0, #0A5BD0)' }}
        >
          ⏮
        </button>
        <button
          onClick={togglePlay}
          className="w-11 h-11 rounded-full text-white text-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(to bottom, #5BA8F0, #0A5BD0)' }}
        >
          {playing ? '⏸' : '▶'}
        </button>
        <button
          onClick={() => changeTrack((track + 1) % tracks.length)}
          className="w-8 h-8 rounded-full text-white text-sm flex items-center justify-center"
          style={{ background: 'linear-gradient(to bottom, #5BA8F0, #0A5BD0)' }}
        >
          ⏭
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {tracks.map((t, i) => (
          <button
            key={i}
            onClick={() => { changeTrack(i); if (!playing) togglePlay(); }}
            className="w-full text-left px-2 py-1 text-[11px] rounded text-gray-200 hover:bg-white/10"
            style={{ background: i === track ? 'rgba(73,147,255,0.25)' : 'transparent' }}
          >
            <span className="text-gray-400 mr-2">{i + 1}.</span>
            {t.title} <span className="text-gray-500">— {t.artist}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function formatTime(p: number): string {
  const totalSec = (p / 100) * 225;
  const m = Math.floor(totalSec / 60);
  const s = Math.floor(totalSec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function Documents({ openApp }: { openApp: (appId: AppId) => void }) {
  const [view, setView] = useState<'home' | 'mi-pc' | 'favoritos' | 'procesos' | 'trabajo' | 'disco' | 'dvd' | 'impresora'>('home');
  const [previewFile, setPreviewFile] = useState<string | null>(null);

  // --- ESTADOS PARA DVD ---
  const [dvdInserted, setDvdInserted] = useState(false);
  const [dvdTrayOpen, setDvdTrayOpen] = useState(false);

  // --- ESTADOS PARA IMPRESORA ---
  const [printQueue, setPrintQueue] = useState<{id: number, name: string, progress: number}[]>([]);
  const [isPrinting, setIsPrinting] = useState(false);

  // --- ESTADOS PARA PROCESOS ---
  interface Process {
    pid: number; name: string; state: 'Ejecutando' | 'Listo' | 'Bloqueado' | 'Terminado'; priority: number;
  }
  const [processes, setProcesses] = useState<Process[]>([
    { pid: 1024, name: 'Explorer.exe', state: 'Ejecutando', priority: 1 },
    { pid: 2048, name: 'MediaPlayer.exe', state: 'Listo', priority: 2 },
    { pid: 3072, name: 'Antivirus.exe', state: 'Bloqueado', priority: 3 },
  ]);

  useEffect(() => {
    if (view !== 'procesos') return;
    const interval = setInterval(() => {
      setProcesses(prev => {
        const listos = prev.filter(p => p.state === 'Listo');
        const ejecutando = prev.filter(p => p.state === 'Ejecutando');
        if (ejecutando.length > 0 && listos.length > 0) {
          const current = ejecutando[0];
          const next = listos[0];
          return prev.map(p => {
            if (p.pid === current.pid) return { ...p, state: 'Listo' };
            if (p.pid === next.pid) return { ...p, state: 'Ejecutando' };
            return p;
          });
        }
        return prev;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [view]);

  // --- SIMULADOR DE IMPRESIÓN ---
  useEffect(() => {
    if (!isPrinting || printQueue.length === 0) return;
    const interval = setInterval(() => {
      setPrintQueue(prev => {
        if (prev.length === 0) return [];
        const newQueue = [...prev];
        newQueue[0].progress += 5;
        if (newQueue[0].progress >= 100) {
          newQueue.shift();
          if (newQueue.length === 0) setIsPrinting(false);
        }
        return newQueue;
      });
    }, 300);
    return () => clearInterval(interval);
  }, [isPrinting, printQueue]);

  const playSound = (sound: string, vol = 0.4) => {
    try {
      const audio = new Audio(`/${sound}.mp3`);
      audio.volume = vol;
      audio.play().catch(() => {});
    } catch {}
  };

  const handlePrint = () => {
    playSound('select');
    const newDoc = { id: Date.now(), name: `Documento_${printQueue.length + 1}.doc`, progress: 0 };
    setPrintQueue([...printQueue, newDoc]);
    setIsPrinting(true);
  };

  const handleDvdToggle = () => {
    playSound('xp-click');
    setDvdTrayOpen(!dvdTrayOpen);
    if (dvdTrayOpen && dvdInserted) {
      // Si está cerrando y hay disco
      setTimeout(() => playSound('select'), 500);
    }
  };

  const itemsHome = [
    { icon: '📄', name: 'Curriculum.doc', desc: 'Documento de Word', type: 'word' },
    { icon: '📊', name: 'Presupuesto.xls', desc: 'Hoja de cálculo', type: 'excel' },
    { icon: '🖼️', name: 'Foto vacaciones.jpg', desc: 'Imagen JPEG', type: 'image' },
    { icon: '🎵', name: 'Playlist.m3u', desc: 'Lista de reproducción', type: 'audio' },
    { icon: '📁', name: 'Trabajo', desc: 'Carpeta', type: 'folder' },
  ];

  const itemsTrabajo = [
    { icon: '📄', name: 'Informe_Final.docx', desc: 'Documento de Word', type: 'word' },
    { icon: '📊', name: 'Gastos_2024.xls', desc: 'Hoja de cálculo', type: 'excel' },
    { icon: '📁', name: '..', desc: 'Volver atrás', type: 'back' },
  ];

  const itemsMiPC = [
    { icon: '💾', name: 'Disco Local (C:)', desc: 'Sistema', type: 'disco' },
    { icon: '💿', name: 'Unidad de DVD (D:)', desc: 'Vacía', type: 'dvd' },
    { icon: '🖨️', name: 'Impresora', desc: 'Lista', type: 'impresora' },
  ];

  const itemsDisco = [
    { icon: '📁', name: 'WINDOWS', desc: 'Carpeta de sistema' },
    { icon: '📁', name: 'Archivos de programa', desc: 'Carpeta' },
    { icon: '📁', name: 'Documents and Settings', desc: 'Carpeta' },
    { icon: '📄', name: 'boot.ini', desc: 'Archivo de configuración' },
    { icon: '📄', name: 'NTDETECT.COM', desc: 'Archivo de sistema' },
  ];

  const currentItems = view === 'home' ? itemsHome : view === 'trabajo' ? itemsTrabajo : view === 'mi-pc' ? itemsMiPC : [];

  const handleFileClick = (file: any) => {
    if (file.type === 'folder') {
      if (file.name === 'Trabajo') setView('trabajo');
      return;
    }
    if (file.type === 'back') {
      setView('home');
      return;
    }
    if (file.type === 'audio') {
      openApp('player');
      return;
    }
    setPreviewFile(file.type);
  };

  const handlePCClick = (item: any) => {
    if (item.type === 'disco') {
      playSound('xp-click');
      setView('disco');
    } else if (item.type === 'dvd') {
      playSound('xp-click');
      setView('dvd');
    } else if (item.type === 'impresora') {
      playSound('xp-click');
      setView('impresora');
    }
  };

  // --- VISTA: IMPRESORA ---
  if (view === 'impresora') {
    return (
      <div className="flex flex-col h-full bg-[#ECE9D8] text-black font-sans">
        <div className="bg-[#ECE9D8] border-b border-gray-400 px-2 py-1 flex items-center justify-between text-[11px]">
          <span className="font-bold text-[#003399]">📍 Impresora</span>
          <button onClick={() => setView('mi-pc')} className="text-blue-600 hover:underline">← Volver a Mi PC</button>
        </div>
        
        <div className="p-4 flex-1 flex flex-col items-center">
          {/* Visual de la Impresora */}
          <div className="w-48 h-32 bg-gray-300 border-4 border-gray-500 rounded-t-xl relative shadow-lg mt-4">
            <div className="absolute top-2 left-2 right-2 h-8 bg-gray-800 rounded flex items-center justify-center text-green-400 text-xs font-mono">
              {isPrinting ? 'IMPRIMIENDO...' : 'LISTA'}
            </div>
            {/* Hoja de papel saliendo */}
            <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-32 bg-white border border-gray-400 transition-all duration-300 flex flex-col items-center pt-2 ${isPrinting && printQueue.length > 0 ? 'h-24' : 'h-2'}`}>
               {isPrinting && printQueue.length > 0 && (
                 <>
                   <div className="w-24 h-1 bg-gray-300 mb-1"></div>
                   <div className="w-20 h-1 bg-gray-300 mb-1"></div>
                   <div className="w-24 h-1 bg-gray-300"></div>
                 </>
               )}
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-48 h-4 bg-gray-400 border-x-4 border-b-4 border-gray-500 rounded-b-lg"></div>
          </div>

          <button 
            onClick={handlePrint}
            className="mt-12 px-6 py-2 bg-gradient-to-b from-[#5BA8F0] to-[#0A5BD0] text-white font-bold rounded shadow-md active:scale-95 border border-blue-900"
          >
            Imprimir página de prueba
          </button>

          {/* Cola de impresión */}
          <div className="w-full max-w-md mt-6 bg-white border border-gray-400 h-32 overflow-y-auto">
            <div className="bg-gray-200 px-2 py-1 text-xs font-bold border-b border-gray-400 flex justify-between">
              <span>Cola de impresión</span>
              <span>{printQueue.length} documento(s)</span>
            </div>
            {printQueue.map((doc, i) => (
              <div key={doc.id} className="px-2 py-1 text-xs flex flex-col border-b border-gray-100">
                <div className="flex justify-between mb-1">
                  <span>{doc.name}</span>
                  <span>{i === 0 && isPrinting ? 'Imprimiendo...' : 'En espera'}</span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 rounded overflow-hidden">
                  <div className="h-full bg-blue-500 transition-all" style={{ width: `${doc.progress}%` }}></div>
                </div>
              </div>
            ))}
            {printQueue.length === 0 && (
              <div className="text-center text-gray-500 text-xs mt-8 italic">La impresora está en espera.</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- VISTA: UNIDAD DE DVD ---
  if (view === 'dvd') {
    return (
      <div className="flex flex-col h-full bg-[#ECE9D8] text-black font-sans">
        <div className="bg-[#ECE9D8] border-b border-gray-400 px-2 py-1 flex items-center justify-between text-[11px]">
          <span className="font-bold text-[#003399]">📍 Unidad de DVD (D:)</span>
          <button onClick={() => setView('mi-pc')} className="text-blue-600 hover:underline">← Volver a Mi PC</button>
        </div>

        <div className="p-4 flex-1 flex flex-col items-center justify-center">
          {/* Visual de la Unidad */}
          <div className="w-64 h-32 bg-[#C0C0C0] border-4 border-gray-400 rounded shadow-inner relative flex flex-col items-center justify-center overflow-hidden">
            <div className="text-2xl mb-2">{dvdInserted ? '💿' : '📀'}</div>
            <div className="text-xs font-bold text-gray-600">Unidad D:</div>

            {/* Bandeja */}
            <div 
              className={`absolute bottom-0 left-0 right-0 bg-[#A0A0A0] border-t border-gray-500 transition-all duration-500 flex items-center justify-center ${
                dvdTrayOpen ? 'h-16' : 'h-0'
              }`}
            >
              {dvdTrayOpen && (
                <div className="flex flex-col items-center justify-center w-full h-full">
                  {dvdInserted ? (
                    <button onClick={() => setDvdInserted(false)} className="w-16 h-16 bg-white rounded-full border-2 border-gray-400 flex items-center justify-center shadow hover:bg-gray-100">
                      <div className="w-4 h-4 bg-gray-300 rounded-full border border-gray-400"></div>
                    </button>
                  ) : (
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-gray-500 flex items-center justify-center text-xs text-gray-500">
                      Vacío
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={handleDvdToggle}
            className="mt-8 px-6 py-2 bg-gradient-to-b from-[#C0C0C0] to-[#909090] text-black font-bold text-xs rounded border border-gray-500 shadow active:scale-95"
          >
            {dvdTrayOpen ? 'Cerrar Bandeja' : 'Abrir Bandeja'}
          </button>

          {/* Contenido */}
          <div className="w-full max-w-md mt-6 bg-white border border-gray-400 h-32 overflow-y-auto">
             <div className="bg-gray-200 px-2 py-1 text-xs font-bold border-b border-gray-400">Contenido del DVD</div>
             {dvdInserted && !dvdTrayOpen ? (
               <div className="p-2">
                 <div className="flex items-center gap-2 mb-2 hover:bg-blue-100 p-1 cursor-pointer">
                   <span className="text-xl">🎵</span>
                   <span className="text-xs font-semibold">Pista_Audio_01.cda</span>
                 </div>
                 <div className="flex items-center gap-2 hover:bg-blue-100 p-1 cursor-pointer">
                   <span className="text-xl">🎵</span>
                   <span className="text-xs font-semibold">Pista_Audio_02.cda</span>
                 </div>
               </div>
             ) : (
               <div className="text-center text-gray-500 text-xs mt-8 italic">
                 {dvdTrayOpen ? 'Por favor, inserte un disco en la bandeja.' : 'Inserte un disco para ver su contenido.'}
               </div>
             )}
          </div>
        </div>
      </div>
    );
  }

  // --- VISTA: DISCO LOCAL ---
  if (view === 'disco') {
    return (
      <div className="flex flex-col h-full bg-[#ECE9D8] text-black font-sans">
        <div className="bg-[#ECE9D8] border-b border-gray-400 px-2 py-1 flex items-center justify-between text-[11px]">
          <span className="font-bold text-[#003399]">📍 Disco Local (C:)</span>
          <button onClick={() => setView('mi-pc')} className="text-blue-600 hover:underline">← Volver a Mi PC</button>
        </div>
        
        <div className="flex-1 p-3 bg-white overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            {itemsDisco.map((it) => (
              <div key={it.name} className="flex items-center gap-2 p-1.5 hover:bg-[#316AC5] hover:text-white rounded cursor-pointer group">
                <span className="text-3xl drop-shadow-sm">{it.icon}</span>
                <div className="leading-tight">
                  <div className="text-[12px]">{it.name}</div>
                  <div className="text-[10px] opacity-70 group-hover:opacity-90">{it.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Barra de estado del disco */}
        <div className="bg-[#ECE9D8] border-t border-gray-400 px-3 py-1 text-[10px] text-gray-600">
          Espacio libre: 15.2 GB de 40 GB
        </div>
      </div>
    );
  }

  // --- VISTA: PROCESOS (Mantenida) ---
  if (view === 'procesos') {
    return (
      <div className="flex flex-col h-full bg-[#F0F0F0]">
        <div className="bg-[#ECE9D8] border-b border-gray-400 px-2 py-1 flex items-center justify-between text-[11px]">
          <span className="font-bold text-[#003399]">📍 Administrador de Tareas</span>
          <button onClick={() => setView('mi-pc')} className="text-blue-600 hover:underline">← Volver</button>
        </div>
        <div className="p-2 flex-1 flex flex-col">
          <div className="text-[11px] font-bold text-blue-900 mb-2 border-b border-gray-400 pb-1">Procesos (Round Robin)</div>
          <div className="bg-white border border-gray-400 flex-1 overflow-y-auto">
            <table className="w-full text-[10px] text-left border-collapse">
              <thead className="bg-[#ECE9D8] border-b border-gray-400 sticky top-0">
                <tr>
                  <th className="p-1 border-r border-gray-300">Nombre</th>
                  <th className="p-1 border-r border-gray-300">PID</th>
                  <th className="p-1">Estado</th>
                </tr>
              </thead>
              <tbody>
                {processes.map(p => (
                  <tr key={p.pid} className="border-b border-gray-200 hover:bg-blue-50">
                    <td className="p-1 border-r border-gray-200 flex items-center gap-1">
                      <span>{p.state === 'Ejecutando' ? '⚙️' : '📄'}</span> {p.name}
                    </td>
                    <td className="p-1 border-r border-gray-200 text-gray-500">{p.pid}</td>
                    <td className="p-1">
                      <span className={`px-1 rounded text-white font-bold text-[9px] ${p.state === 'Ejecutando' ? 'bg-green-600' : p.state === 'Listo' ? 'bg-blue-600' : 'bg-red-600'}`}>
                        {p.state}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // --- VISTA: ARCHIVOS Y CARPETAS (Home, Mi PC, Trabajo) ---
  return (
    <div className="flex h-full bg-white text-black" style={{ fontFamily: 'Tahoma, "Segoe UI", sans-serif' }}>
      
      {/* SIDEBAR IZQUIERDO */}
      <div className="w-[140px] p-2 bg-gradient-to-b from-[#7BA4E0] to-[#5A8ED6] text-white flex flex-col text-[11px]">
        <div className="font-bold mb-3 px-1 text-[12px]">Tareas</div>
        
        <div className="bg-white/20 rounded p-1 mb-3 space-y-1">
          <button onClick={() => { setView('home'); setPreviewFile(null); }} className={`w-full text-left px-1 py-0.5 hover:bg-white/30 rounded ${view === 'home' ? 'bg-white/40 font-bold' : ''}`}>📁 Mis documentos</button>
          <button onClick={() => { setView('mi-pc'); setPreviewFile(null); }} className={`w-full text-left px-1 py-0.5 hover:bg-white/30 rounded ${view === 'mi-pc' ? 'bg-white/40 font-bold' : ''}`}>🖥️ Mi PC</button>
          <button onClick={() => { setView('favoritos'); setPreviewFile(null); }} className={`w-full text-left px-1 py-0.5 hover:bg-white/30 rounded ${view === 'favoritos' ? 'bg-white/40 font-bold' : ''}`}>🌐 Favoritos</button>
        </div>

        <div className="bg-white/20 rounded p-1 mb-3">
          <div className="font-bold px-1 mb-1">Tareas de archivo</div>
          <div className="text-[10px] px-1 opacity-80 leading-tight">Haz clic en un archivo para abrirlo.</div>
        </div>

        <div className="bg-white/20 rounded p-1 mt-auto border border-white/30">
          <button onClick={() => { setView('procesos'); setPreviewFile(null); }} className={`w-full text-left px-1 py-1 hover:bg-white/30 rounded font-bold flex items-center gap-1 ${view === 'procesos' ? 'bg-white/40' : ''}`}>
            ⚙️ Monitor de Procesos
          </button>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden">
        
        <div className="bg-[#ECE9D8] border-b border-gray-400 px-2 py-1 flex items-center gap-2 text-[11px]">
          <span className="font-bold text-[#003399]">📍 {view === 'home' ? 'Mis documentos' : view === 'trabajo' ? 'Trabajo' : view === 'mi-pc' ? 'Mi PC' : 'Favoritos'}</span>
        </div>

        {/* VISTA PREVIA DE ARCHIVOS (Word, Excel, Imagen) */}
        {previewFile && (
          <div className="flex-1 flex flex-col bg-[#808080] p-3">
            <div className="bg-white flex-1 shadow-lg flex flex-col items-center justify-center overflow-hidden relative">
              <button onClick={() => setPreviewFile(null)} className="absolute top-2 right-2 bg-red-600 text-white rounded px-2 py-0.5 text-[10px] font-bold hover:bg-red-700">✕ Cerrar</button>
              
              {previewFile === 'word' && (
                <div className="w-[80%] h-[90%] border border-gray-300 shadow-sm p-4 bg-white text-left flex flex-col">
                  <h1 className="text-lg font-bold border-b border-black mb-2">Currículum Vitae</h1>
                  <p className="text-[10px] mb-2"><b>Nombre:</b> Diego Barrera Requintista</p>
                  <p className="text-[10px] mb-2"><b>Experiencia:</b> Estudiante de Ingeniería de Sistemas.</p>
                  <p className="text-[10px] text-gray-500 italic mt-auto">Documento simulado. WordPad no está instalado.</p>
                </div>
              )}

              {previewFile === 'excel' && (
                <div className="w-[90%] h-[90%] bg-white overflow-hidden flex flex-col text-[10px]">
                  <div className="bg-gray-200 border-b border-gray-400 p-1 font-bold">Presupuesto Mensual</div>
                  <table className="w-full border-collapse">
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 p-1">Concepto</th>
                      <th className="border border-gray-300 p-1">Ingreso</th>
                      <th className="border border-gray-300 p-1">Egreso</th>
                    </tr>
                    <tr><td className="border border-gray-300 p-1">Salario</td><td className="border border-gray-300 p-1 text-green-600">$500</td><td className="border border-gray-300 p-1"></td></tr>
                    <tr><td className="border border-gray-300 p-1">Comida</td><td className="border border-gray-300 p-1"></td><td className="border border-gray-300 p-1 text-red-600">$150</td></tr>
                    <tr><td className="border border-gray-300 p-1">Internet</td><td className="border border-gray-300 p-1"></td><td className="border border-gray-300 p-1 text-red-600">$50</td></tr>
                    <tr className="bg-gray-100 font-bold"><td className="border border-gray-300 p-1">Total</td><td className="border border-gray-300 p-1">$500</td><td className="border border-gray-300 p-1">$200</td></tr>
                  </table>
                </div>
              )}

              {previewFile === 'image' && (
                <div className="w-[90%] h-[90%] rounded border-4 border-gray-400 overflow-hidden relative">
                  <div className="w-full h-full bg-gradient-to-b from-blue-400 via-green-300 to-green-500 flex flex-col items-center justify-center">
                    <span className="text-5xl">🏖️</span>
                    <span className="text-white font-bold mt-2 drop-shadow-md">Foto vacaciones.jpg</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* LISTA DE ARCHIVOS/CARPETAS */}
        {!previewFile && (
          <div className="flex-1 p-3 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              {currentItems.map((it) => (
                <div 
                  key={it.name} 
                  onClick={() => view === 'mi-pc' ? handlePCClick(it) : handleFileClick(it)}
                  className="flex items-center gap-2 p-1.5 hover:bg-[#316AC5] hover:text-white rounded cursor-pointer group"
                >
                  <span className="text-3xl drop-shadow-sm">{it.icon}</span>
                  <div className="leading-tight">
                    <div className="text-[12px]">{it.name}</div>
                    <div className="text-[10px] opacity-70 group-hover:opacity-90">{it.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            {currentItems.length === 0 && (
              <div className="text-center text-gray-400 mt-10 text-[12px]">Esta carpeta está vacía.</div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

  interface Process {
    pid: number; name: string; state: 'Ejecutando' | 'Listo' | 'Bloqueado' | 'Terminado'; priority: number;
  }
  const [processes, setProcesses] = useState<Process[]>([
    { pid: 1024, name: 'Explorer.exe', state: 'Ejecutando', priority: 1 },
    { pid: 2048, name: 'MediaPlayer.exe', state: 'Listo', priority: 2 },
    { pid: 3072, name: 'Antivirus.exe', state: 'Bloqueado', priority: 3 },
  ]);

  useEffect(() => {
    if (view !== 'procesos') return;
    const interval = setInterval(() => {
      setProcesses(prev => {
        const listos = prev.filter(p => p.state === 'Listo');
        const ejecutando = prev.filter(p => p.state === 'Ejecutando');
        if (ejecutando.length > 0 && listos.length > 0) {
          const current = ejecutando[0];
          const next = listos[0];
          return prev.map(p => {
            if (p.pid === current.pid) return { ...p, state: 'Listo' };
            if (p.pid === next.pid) return { ...p, state: 'Ejecutando' };
            return p;
          });
        }
        return prev;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [view]);

  const itemsHome = [
    { icon: '📄', name: 'Curriculum.doc', desc: 'Documento de Word', type: 'word' },
    { icon: '📊', name: 'Presupuesto.xls', desc: 'Hoja de cálculo', type: 'excel' },
    { icon: '🖼️', name: 'Foto vacaciones.jpg', desc: 'Imagen JPEG', type: 'image' },
    { icon: '🎵', name: 'Playlist.m3u', desc: 'Lista de reproducción', type: 'audio' },
    { icon: '📁', name: 'Trabajo', desc: 'Carpeta', type: 'folder' },
  ];

  const itemsTrabajo = [
    { icon: '📄', name: 'Informe_Final.docx', desc: 'Documento de Word', type: 'word' },
    { icon: '📊', name: 'Gastos_2024.xls', desc: 'Hoja de cálculo', type: 'excel' },
    { icon: '📁', name: '..', desc: 'Volver atrás', type: 'back' },
  ];

  const itemsMiPC = [
    { icon: '💾', name: 'Disco Local (C:)', desc: 'Sistema', type: 'folder' },
    { icon: '💿', name: 'Unidad de DVD (D:)', desc: 'Vacía', type: 'folder' },
    { icon: '🖨️', name: 'Impresora', desc: 'Lista', type: 'folder' },
  ];

  const currentItems = view === 'home' ? itemsHome : view === 'trabajo' ? itemsTrabajo : view === 'mi-pc' ? itemsMiPC : [];

  const handleFileClick = (file: any) => {
    if (file.type === 'folder') {
      if (file.name === 'Trabajo') setView('trabajo');
      return;
    }
    if (file.type === 'back') {
      setView('home');
      return;
    }
    if (file.type === 'audio') {
      openApp('player');
      return;
    }
    setPreviewFile(file.type);
  };

  return (
    <div className="flex h-full bg-white text-black" style={{ fontFamily: 'Tahoma, "Segoe UI", sans-serif' }}>
      
      <div className="w-[140px] p-2 bg-gradient-to-b from-[#7BA4E0] to-[#5A8ED6] text-white flex flex-col text-[11px]">
        <div className="font-bold mb-3 px-1 text-[12px]">Tareas</div>
        
        <div className="bg-white/20 rounded p-1 mb-3 space-y-1">
          <button onClick={() => { setView('home'); setPreviewFile(null); }} className={`w-full text-left px-1 py-0.5 hover:bg-white/30 rounded ${view === 'home' ? 'bg-white/40 font-bold' : ''}`}>📁 Mis documentos</button>
          <button onClick={() => { setView('mi-pc'); setPreviewFile(null); }} className={`w-full text-left px-1 py-0.5 hover:bg-white/30 rounded ${view === 'mi-pc' ? 'bg-white/40 font-bold' : ''}`}>🖥️ Mi PC</button>
          <button onClick={() => { setView('favoritos'); setPreviewFile(null); }} className={`w-full text-left px-1 py-0.5 hover:bg-white/30 rounded ${view === 'favoritos' ? 'bg-white/40 font-bold' : ''}`}>🌐 Favoritos</button>
        </div>

        <div className="bg-white/20 rounded p-1 mb-3">
          <div className="font-bold px-1 mb-1">Tareas de archivo</div>
          <div className="text-[10px] px-1 opacity-80 leading-tight">Haz clic en un archivo para abrirlo.</div>
        </div>

        <div className="bg-white/20 rounded p-1 mt-auto border border-white/30">
          <button onClick={() => { setView('procesos'); setPreviewFile(null); }} className={`w-full text-left px-1 py-1 hover:bg-white/30 rounded font-bold flex items-center gap-1 ${view === 'procesos' ? 'bg-white/40' : ''}`}>
            ⚙️ Monitor de Procesos
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-white overflow-hidden">
        
        <div className="bg-[#ECE9D8] border-b border-gray-400 px-2 py-1 flex items-center gap-2 text-[11px]">
          <span className="font-bold text-[#003399]">📍 {view === 'home' ? 'Mis documentos' : view === 'trabajo' ? 'Trabajo' : view === 'mi-pc' ? 'Mi PC' : view === 'procesos' ? 'Administrador de Tareas' : 'Favoritos'}</span>
        </div>

        {view === 'procesos' && (
          <div className="p-2 flex-1 flex flex-col bg-[#F0F0F0]">
            <div className="text-[11px] font-bold text-blue-900 mb-2 border-b border-gray-400 pb-1">Administrador de Tareas (Simulación Round Robin)</div>
            <div className="bg-white border border-gray-400 flex-1 overflow-y-auto">
              <table className="w-full text-[10px] text-left border-collapse">
                <thead className="bg-[#ECE9D8] border-b border-gray-400 sticky top-0">
                  <tr>
                    <th className="p-1 border-r border-gray-300">Nombre de imagen</th>
                    <th className="p-1 border-r border-gray-300">PID</th>
                    <th className="p-1 border-r border-gray-300">Estado</th>
                    <th className="p-1">Prioridad</th>
                  </tr>
                </thead>
                <tbody>
                  {processes.map(p => (
                    <tr key={p.pid} className="border-b border-gray-200 hover:bg-blue-50">
                      <td className="p-1 border-r border-gray-200 flex items-center gap-1">
                        <span>{p.state === 'Ejecutando' ? '⚙️' : '📄'}</span> {p.name}
                      </td>
                      <td className="p-1 border-r border-gray-200 text-gray-500">{p.pid}</td>
                      <td className="p-1 border-r border-gray-200">
                        <span className={`px-1 rounded text-white font-bold text-[9px] ${p.state === 'Ejecutando' ? 'bg-green-600' : p.state === 'Listo' ? 'bg-blue-600' : 'bg-red-600'}`}>
                          {p.state}
                        </span>
                      </td>
                      <td className="p-1">{p.priority}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-[9px] text-gray-500 mt-1 italic">* El planificador cambia la CPU de proceso cada 3s (Cambio de Contexto).</div>
          </div>
        )}

        {previewFile && (
          <div className="flex-1 flex flex-col bg-[#808080] p-3">
            <div className="bg-white flex-1 shadow-lg flex flex-col items-center justify-center overflow-hidden relative">
              <button onClick={() => setPreviewFile(null)} className="absolute top-2 right-2 bg-red-600 text-white rounded px-2 py-0.5 text-[10px] font-bold hover:bg-red-700">✕ Cerrar</button>
              
              {previewFile === 'word' && (
                <div className="w-[80%] h-[90%] border border-gray-300 shadow-sm p-4 bg-white text-left flex flex-col">
                  <h1 className="text-lg font-bold border-b border-black mb-2">Currículum Vitae</h1>
                  <p className="text-[10px] mb-2"><b>Nombre:</b> Diego Barrera Requintista</p>
                  <p className="text-[10px] mb-2"><b>Experiencia:</b> Estudiante de Ingeniería de Sistemas.</p>
                  <p className="text-[10px] text-gray-500 italic mt-auto">Documento simulado. WordPad no está instalado.</p>
                </div>
              )}

              {previewFile === 'excel' && (
                <div className="w-[90%] h-[90%] bg-white overflow-hidden flex flex-col text-[10px]">
                  <div className="bg-gray-200 border-b border-gray-400 p-1 font-bold">Presupuesto Mensual</div>
                  <table className="w-full border-collapse">
                    <tr className="bg-gray-100">
                      <th className="border border-gray-300 p-1">Concepto</th>
                      <th className="border border-gray-300 p-1">Ingreso</th>
                      <th className="border border-gray-300 p-1">Egreso</th>
                    </tr>
                    <tr><td className="border border-gray-300 p-1">Salario</td><td className="border border-gray-300 p-1 text-green-600">$500</td><td className="border border-gray-300 p-1"></td></tr>
                    <tr><td className="border border-gray-300 p-1">Comida</td><td className="border border-gray-300 p-1"></td><td className="border border-gray-300 p-1 text-red-600">$150</td></tr>
                    <tr><td className="border border-gray-300 p-1">Internet</td><td className="border border-gray-300 p-1"></td><td className="border border-gray-300 p-1 text-red-600">$50</td></tr>
                    <tr className="bg-gray-100 font-bold"><td className="border border-gray-300 p-1">Total</td><td className="border border-gray-300 p-1">$500</td><td className="border border-gray-300 p-1">$200</td></tr>
                  </table>
                </div>
              )}

              {previewFile === 'image' && (
                <div className="w-[90%] h-[90%] rounded border-4 border-gray-400 overflow-hidden relative">
                  <div className="w-full h-full bg-gradient-to-b from-blue-400 via-green-300 to-green-500 flex flex-col items-center justify-center">
                    <span className="text-5xl">🏖️</span>
                    <span className="text-white font-bold mt-2 drop-shadow-md">Foto vacaciones.jpg</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {!previewFile && view !== 'procesos' && (
          <div className="flex-1 p-3 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              {currentItems.map((it) => (
                <div 
                  key={it.name} 
                  onClick={() => handleFileClick(it)}
                  className="flex items-center gap-2 p-1.5 hover:bg-[#316AC5] hover:text-white rounded cursor-pointer group"
                >
                  <span className="text-3xl drop-shadow-sm">{it.icon}</span>
                  <div className="leading-tight">
                    <div className="text-[12px]">{it.name}</div>
                    <div className="text-[10px] opacity-70 group-hover:opacity-90">{it.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            {currentItems.length === 0 && (
              <div className="text-center text-gray-400 mt-10 text-[12px]">Esta carpeta está vacía.</div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

function XpStartMenu({ onOpen, onClose, onShutdown }: { onOpen: (a: AppId) => void; onClose: () => void; onShutdown: () => void }) {
  const item = 'flex items-center gap-2 px-3 py-1.5 text-[12px] text-black hover:bg-[#3D6FE0] hover:text-white cursor-pointer w-full';
  return (
    <div
      className="absolute bottom-[34px] left-0 w-[230px] z-[9000] rounded-br-lg overflow-hidden"
      style={{
        background: '#ECE9D8',
        border: '1px solid #0A246A',
        boxShadow: '2px 2px 8px rgba(0,0,0,0.3)',
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="flex items-center px-3 py-1 text-white text-[11px] font-bold" style={{ background: 'linear-gradient(to bottom, #1058D0, #0058E6)' }}>
        <span className="w-6 h-6 rounded-full bg-white text-blue-700 flex items-center justify-center text-sm font-bold mr-2">U</span>
        Usuario
      </div>
      <div className="py-1">
        <button className={item} onClick={() => { onOpen('browser'); onClose(); }}><span>🌐</span> Internet Explorer</button>
        <button className={item} onClick={() => { onOpen('player'); onClose(); }}><span>🎵</span> Reproductor de música</button>
        <button className={item} onClick={() => { onOpen('documents'); onClose(); }}><span>📁</span> Mis documentos</button>
        <div className="border-t border-gray-400 my-1" />
        <button className={item}><span>⚙️</span> Panel de control</button>
        <button className={item}><span>🔎</span> Buscar</button>
        <div className="border-t border-gray-400 my-1" />
        <button className={item} onClick={onShutdown}><span>⏻</span> Apagar equipo</button>
      </div>
    </div>
  );
}

function XpTaskbar({
  windows,
  startOpen,
  onStart,
  onTaskClick,
}: {
  windows: WinState[];
  startOpen: boolean;
  onStart: () => void;
  onTaskClick: (id: string) => void;
}) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 h-[34px] flex items-center px-1 gap-1 z-[8000]"
      style={{
        background: 'linear-gradient(to bottom, #2E8B57 0%, #247049 50%, #3D9C68 100%)',
        borderTop: '2px solid #5BC285',
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        onClick={onStart}
        className="flex items-center gap-1 px-3 py-1 text-[14px] font-bold text-white rounded-r-lg"
        style={{
          background: 'linear-gradient(to bottom, #5BC285, #2E8B57)',
          border: startOpen ? '1px inset #1A5C3A' : '1px outset #5BC285',
        }}
      >
        <span>⊞</span> <span style={{ fontStyle: 'italic' }}>Inicio</span>
      </button>

      <div className="flex-1 flex items-center gap-1 overflow-x-auto">
        {windows.map((w) => (
          <button
            key={w.id}
            onClick={() => onTaskClick(w.id)}
            className="flex items-center gap-1 px-2 py-1 text-[11px] text-white min-w-[90px] max-w-[170px] truncate rounded"
            style={{
              background: w.minimized ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.35)',
              border: '1px solid rgba(255,255,255,0.2)',
            }}
          >
            <span>{iconFor(w.appId)}</span>
            <span className="truncate">{w.title.split(' - ')[0]}</span>
          </button>
        ))}
      </div>

      <div className="px-2 text-[11px] text-white border-l border-white/30 h-full flex items-center">
        9:41
      </div>
    </div>
  );
}

function iconFor(app: AppId): string {
  switch (app) {
    case 'browser': return '🌐';
    case 'player': return '🎵';
    case 'documents': return '📁';
  }
}