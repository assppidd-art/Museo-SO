import { useRef, useState, useCallback, useEffect } from 'react';
import { Plus, Trash2, ArrowLeft, RefreshCw, CloudOff, X, Phone, Mail, Compass, Map as MapIcon, Calendar as CalendarIcon, Camera, Settings, ShoppingBag, Search, Wifi, Bluetooth, Sun, Zap, PhoneCall, PhoneOff } from 'lucide-react';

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
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Wrapper responsive: escala el iPhone si la pantalla es menor a 320px */}
      <div className="w-full flex justify-center overflow-hidden">
        <div className="origin-top scale-[0.85] sm:scale-100 -mb-10 sm:mb-0">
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
            {screen === 'weather' && <WeatherApp />}
            {screen === 'photos' && <PhotosApp />}
            
            {screen === 'phone' && <PhoneApp />}
            {screen === 'mail' && <MailApp />}
            {screen === 'safari' && <SafariApp />}
            {screen === 'maps' && <MapsApp />}
            {screen === 'calendar' && <CalendarApp />}
            {screen === 'camera' && <CameraApp />}
            {screen === 'settings' && <SettingsApp />}
            {screen === 'appstore' && <AppStoreApp />}
          </PhoneFrame>
        </div>
      </div>
      <p className="text-[11px] text-slate-400 text-center px-2">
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

// ✅ LOCKSCREEN CORREGIDO PARA MÓVIL TÁCTIL
function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pos, setPos] = useState(0);
  const startX = useRef<number | null>(null);
  const maxSlide = 180;

  useEffect(() => {
    const handleMove = (clientX: number) => {
      if (startX.current === null) return;
      const delta = clientX - startX.current;
      setPos(Math.max(0, Math.min(maxSlide, delta)));
    };

    const handleUp = () => {
      if (startX.current === null) return;
      setPos((currentPos) => {
        if (currentPos > maxSlide * 0.6) {
          onUnlock();
        }
        return 0;
      });
      startX.current = null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startX.current === null) return;
      e.preventDefault();
      handleMove(e.touches[0].clientX);
    };

    const onTouchEnd = () => handleUp();
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const onMouseUp = () => handleUp();

    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [onUnlock]);

  const onStart = (clientX: number) => {
    startX.current = clientX;
  };

  const time = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
  const date = new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-between py-12"
      style={{
        background: 'linear-gradient(to bottom, #1a3a5c 0%, #2d5a8e 30%, #4a8bc2 60%, #7bb8e0 100%)',
        touchAction: 'none',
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
            style={{
              left: `${pos}px`,
              transition: startX.current === null ? 'left 0.3s ease' : 'none',
            }}
          >
            <div
              onPointerDown={(e) => {
                e.stopPropagation();
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
                onStart(e.clientX);
              }}
              onMouseDown={(e) => { e.stopPropagation(); onStart(e.clientX); }}
              onTouchStart={(e) => { e.stopPropagation(); onStart(e.touches[0].clientX); }}
              className="w-[44px] h-[44px] rounded-full ml-[2px] flex items-center justify-center cursor-grab active:cursor-grabbing"
              style={{
                background: 'linear-gradient(to bottom, #f5f5f5, #c0c0c0)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.8)',
                touchAction: 'none',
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

function WeatherApp() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  const fetchWeather = () => {
    setStatus('loading');
    setTimeout(() => {
      if (Math.random() > 0.2) setStatus('success');
      else setStatus('error');
    }, 1500);
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center pt-[50px] px-5 pb-[50px]" style={{ background: 'linear-gradient(to bottom, #4facfe 0%, #00f2fe 100%)' }}>
      <div className="text-white text-[18px] font-semibold mb-1">Caracas, Venezuela</div>
      <div className="text-white/80 text-[12px] mb-8">Actualizado hace un momento</div>

      {status === 'loading' && (
        <div className="flex flex-col items-center justify-center mt-10">
          <RefreshCw size={40} className="text-white animate-spin mb-4" />
          <div className="text-white text-[14px]">Buscando el clima...</div>
        </div>
      )}

      {status === 'error' && (
        <div className="flex flex-col items-center justify-center mt-10 bg-red-500/20 p-4 rounded-xl border border-red-500/30">
          <CloudOff size={40} className="text-white mb-3" />
          <div className="text-white text-[14px] font-bold mb-1">Error de conexión</div>
          <div className="text-white/80 text-[11px] text-center mb-3">No se pudo conectar al satélite meteorológico.</div>
          <button onClick={fetchWeather} className="bg-white text-blue-600 px-4 py-1.5 rounded-full text-[12px] font-bold active:scale-95 transition">
            Reintentar
          </button>
        </div>
      )}

      {status === 'success' && (
        <div className="flex flex-col items-center w-full">
          <div className="text-white text-[70px] font-light leading-none mb-2">28°</div>
          <div className="text-white text-[18px] font-medium mb-8">Parcialmente nublado</div>
          
          <div className="w-full bg-white/20 rounded-xl p-3 flex justify-between text-white border border-white/20">
            <div className="flex flex-col items-center"><span className="text-[10px]">Lun</span><span className="text-[14px]">29°</span></div>
            <div className="flex flex-col items-center"><span className="text-[10px]">Mar</span><span className="text-[14px]">30°</span></div>
            <div className="flex flex-col items-center"><span className="text-[10px]">Mié</span><span className="text-[14px]">28°</span></div>
            <div className="flex flex-col items-center"><span className="text-[10px]">Jue</span><span className="text-[14px]">27°</span></div>
            <div className="flex flex-col items-center"><span className="text-[10px]">Vie</span><span className="text-[14px]">31°</span></div>
          </div>
          
          <button onClick={fetchWeather} className="mt-8 flex items-center gap-2 text-white/80 text-[12px]">
            <RefreshCw size={12} /> Actualizar
          </button>
        </div>
      )}
    </div>
  );
}

interface Note {
  id: string;
  text: string;
  date: string;
}

function NotesApp() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('iphone_notes');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('iphone_notes', JSON.stringify(notes));
  }, [notes]);

  const createNote = () => {
    const newNote: Note = { 
      id: Date.now().toString(), 
      text: '', 
      date: new Date().toLocaleDateString('es') 
    };
    setNotes([newNote, ...notes]);
    setActiveId(newNote.id);
  };

  const updateNote = (text: string) => {
    setNotes(notes.map(n => n.id === activeId ? { ...n, text } : n));
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
    if (activeId === id) setActiveId(null);
  };

  if (activeId) {
    const note = notes.find(n => n.id === activeId);
    return (
      <div className="absolute inset-0 flex flex-col bg-[#fff9e6] pt-[30px] px-3 pb-[40px]">
        <div className="flex justify-between items-center mb-2 px-1">
          <button onClick={() => setActiveId(null)} className="text-[#ff9500] flex items-center gap-1 text-[14px]">
            <ArrowLeft size={16} /> Notas
          </button>
          <button onClick={() => deleteNote(activeId)} className="text-red-500 p-1">
            <Trash2 size={16} />
          </button>
        </div>
        <div className="text-center text-[11px] text-gray-400 mb-2">{note?.date}</div>
        <textarea
          value={note?.text || ''}
          onChange={(e) => updateNote(e.target.value)}
          placeholder="Escribe algo..."
          className="flex-1 w-full bg-transparent text-[15px] text-[#333] outline-none resize-none leading-relaxed"
          style={{ fontFamily: 'Helvetica, Arial, sans-serif' }}
          spellCheck={false}
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col bg-[#fff9e6] pt-[30px] px-3 pb-[40px]">
      <div className="flex justify-between items-center mb-3 px-1">
        <h2 className="text-[20px] font-bold text-[#333]">Notas</h2>
        <button onClick={createNote} className="text-[#ff9500] p-1">
          <Plus size={20} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-2">
        {notes.length === 0 ? (
          <div className="text-center text-gray-400 mt-10 text-[13px]">No hay notas. Pulsa + para crear una.</div>
        ) : (
          notes.map(n => (
            <div 
              key={n.id} 
              onClick={() => setActiveId(n.id)}
              className="bg-white p-3 rounded-lg shadow-sm border border-gray-100 cursor-pointer"
            >
              <div className="text-[13px] font-bold text-[#333] truncate">{n.text.split('\n')[0] || 'Nueva Nota'}</div>
              <div className="text-[11px] text-gray-400 mt-1">{n.date}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ✅ PHOTOSAPP CORREGIDO: recarga las fotos del localStorage cada vez que se abre
function PhotosApp() {
  const [selected, setSelected] = useState<number | null>(null);
  const [userPhotos, setUserPhotos] = useState<string[]>([]);

  // ✅ FIX: leer las fotos del localStorage CADA VEZ que se monta la app
  useEffect(() => {
    try {
      const saved = localStorage.getItem('iphone_user_photos');
      setUserPhotos(saved ? JSON.parse(saved) : []);
    } catch {
      setUserPhotos([]);
    }
  }, []);

  const photos = [
    { bg: 'linear-gradient(135deg, #f6d365, #fda085)', icon: '🏖️' },
    { bg: 'linear-gradient(135deg, #a1c4fd, #c2e9fb)', icon: '🏔️' },
    { bg: 'linear-gradient(135deg, #84fab0, #8fd3f4)', icon: '🌲' },
    { bg: 'linear-gradient(135deg, #ff9a9e, #fecfef)', icon: '🌅' },
    { bg: 'linear-gradient(135deg, #a18cd1, #fbc2eb)', icon: '🌃' },
    { bg: 'linear-gradient(135deg, #fccb90, #d57eeb)', icon: '🍔' },
    { bg: 'linear-gradient(135deg, #e0c3fc, #8ec5fc)', icon: '🐶' },
    { bg: 'linear-gradient(135deg, #43e97b, #38f9d7)', icon: '⚽' },
    { bg: 'linear-gradient(135deg, #fa709a, #fee140)', icon: '🎸' },
  ];

  return (
    <div className="absolute inset-0 bg-[#1a1a1a] pt-[30px] flex flex-col">
      {selected === null ? (
        <>
          <div className="px-4 py-2 border-b border-white/10 text-white text-[16px] font-semibold mb-2 flex justify-between items-center">
            <span>Álbumes Recientes</span>
            {userPhotos.length > 0 && (
              <span className="text-[11px] text-white/50">{userPhotos.length} foto(s)</span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto px-1 pb-[50px]">
            {/* 📸 Fotos tomadas por el usuario */}
            {userPhotos.length > 0 && (
              <>
                <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1">
                  📸 Mis fotos
                </div>
                <div className="grid grid-cols-3 gap-1 mb-3">
                  {userPhotos.map((url, i) => (
                    <div 
                      key={`user-${i}`}
                      className="aspect-square rounded-sm overflow-hidden cursor-pointer active:opacity-70 transition bg-gray-800 border border-emerald-500/30"
                      onClick={() => {
                        const w = window.open();
                        if (w) {
                          w.document.write(`<img src="${url}" style="max-width:100%;max-height:100vh;margin:auto;display:block;" />`);
                        }
                      }}
                    >
                      <img 
                        src={url} 
                        alt={`Foto ${i + 1}`} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Fotos de ejemplo */}
            <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-white/50 font-semibold">
              Álbumes de ejemplo
            </div>
            <div className="grid grid-cols-3 gap-1">
              {photos.map((p, i) => (
                <div 
                  key={i} 
                  onClick={() => setSelected(i)}
                  className="aspect-square rounded-sm flex items-center justify-center text-3xl cursor-pointer active:opacity-70 transition"
                  style={{ background: p.bg }}
                >
                  {p.icon}
                </div>
              ))}
            </div>

            {userPhotos.length === 0 && (
              <div className="text-center text-gray-500 text-[11px] mt-6 px-4">
                Aún no has tomado fotos. Abre la app Cámara 📸 y toca el botón blanco.
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="absolute inset-0 z-50 flex flex-col" style={{ background: photos[selected].bg }}>
          <div className="flex justify-between items-center p-4 pt-[40px] bg-gradient-to-b from-black/50 to-transparent text-white">
            <button onClick={() => setSelected(null)} className="p-2">
              <X size={24} />
            </button>
            <span className="font-semibold">Foto {selected + 1} de {photos.length}</span>
            <div className="w-8"></div>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <div className="text-[100px] drop-shadow-2xl">{photos[selected].icon}</div>
          </div>
          <div className="p-6 pb-[50px] bg-gradient-to-t from-black/50 to-transparent flex justify-around text-white">
            <button onClick={() => setSelected(Math.max(0, selected - 1))} disabled={selected === 0} className="text-[14px] disabled:opacity-30">◀ Anterior</button>
            <button onClick={() => setSelected(Math.min(photos.length - 1, selected + 1))} disabled={selected === photos.length - 1} className="text-[14px] disabled:opacity-30">Siguiente ▶</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// GENERADOR DE TONOS DTMF (Marcado telefónico real)
// ============================================================
const DTMF_FREQUENCIES: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477],
};

function playDTMF(key: string) {
  try {
    const freqs = DTMF_FREQUENCIES[key];
    if (!freqs) return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const duration = 0.12;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.15, now);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    masterGain.connect(ctx.destination);
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(masterGain);
      osc.start(now);
      osc.stop(now + duration);
    });
    setTimeout(() => ctx.close(), (duration + 0.1) * 1000);
  } catch (e) {}
}

// ---------- TELÉFONO ----------
function PhoneApp() {
  const [number, setNumber] = useState('');
  const [calling, setCalling] = useState(false);
  
  const ringAudioRef = useRef<HTMLAudioElement | null>(null);
  const ringIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const startRing = () => {
    try {
      stopRing();
      const audio = new Audio('/tono.mp3');
      audio.volume = 0.2;
      ringAudioRef.current = audio;

      const playRing = () => {
        if (!ringAudioRef.current) return;
        ringAudioRef.current.currentTime = 0;
        ringAudioRef.current.play().catch(() => {});
      };

      playRing();
      ringIntervalRef.current = setInterval(playRing, 2500);
    } catch (e) {}
  };

  const stopRing = () => {
    if (ringIntervalRef.current) {
      clearInterval(ringIntervalRef.current);
      ringIntervalRef.current = null;
    }
    if (ringAudioRef.current) {
      ringAudioRef.current.pause();
      ringAudioRef.current.currentTime = 0;
      ringAudioRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopRing();
  }, []);

  const startCall = () => {
    if (!number) return;
    setCalling(true);
    startRing();
  };

  const endCall = () => {
    stopRing();
    try {
      new Audio('/trancar.mp3').play().catch(() => {});
    } catch {}
    setCalling(false);
    setNumber('');
  };

  const handleDial = (num: string) => {
    if (number.length < 12) {
      setNumber(number + num);
      playDTMF(num);
    }
  };

  if (calling) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-between bg-black pt-[80px] pb-[60px] text-white">
        <div className="text-center">
          <div className="text-[24px] font-light mb-2">{number}</div>
          <div className="text-[14px] text-gray-400 animate-pulse">Llamando...</div>
        </div>
        <button 
          onClick={endCall}
          className="w-[60px] h-[60px] rounded-full bg-red-600 flex items-center justify-center shadow-lg"
        >
          <PhoneOff size={28} />
        </button>
      </div>
    );
  }

  const keys = ['1','2','3','4','5','6','7','8','9','*','0','#'];
  
  return (
    <div className="absolute inset-0 flex flex-col bg-[#1a1a1a] pt-[40px] px-6 pb-[40px]">
      <div className="flex-1 flex items-center justify-center mb-4">
        <span className="text-white text-[32px] font-light tracking-wider truncate w-full text-center">
          {number || ' '}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-6">
        {keys.map(k => (
          <button 
            key={k} 
            onClick={() => handleDial(k)} 
            className="aspect-square rounded-full bg-[#333] text-white text-[24px] flex items-center justify-center active:bg-[#555] transition"
          >
            {k}
          </button>
        ))}
      </div>
      <div className="flex justify-center items-center gap-6">
        <button 
          onClick={startCall} 
          className="w-[60px] h-[60px] rounded-full bg-green-600 flex items-center justify-center text-white shadow-lg active:scale-95 transition"
        >
          <PhoneCall size={28} />
        </button>
      </div>
    </div>
  );
}

// ---------- CORREO ----------
function MailApp() {
  const emails = [
    { sender: 'Apple', subject: 'Bienvenido a tu nuevo iPhone', snippet: 'Tu dispositivo está listo para usarse...', date: '9:41', unread: true },
    { sender: 'Soporte Museo', subject: 'Evaluación N°2 aprobada', snippet: 'Felicidades, has pasado la rúbrica con éxito...', date: 'Ayer', unread: true },
    { sender: 'GitHub', subject: 'Nuevo pull request', snippet: 'Se ha solicitado una revisión en el repositorio...', date: 'Ayer', unread: false },
    { sender: 'LinkedIn', subject: 'Tienes 5 nuevas visitas', snippet: 'Alguien vio tu perfil de desarrollador...', date: 'Lun', unread: false },
  ];

  return (
    <div className="absolute inset-0 bg-[#f2f2f7] pt-[30px] flex flex-col">
      <div className="bg-white/90 backdrop-blur border-b border-gray-300 px-4 py-3 flex justify-between items-center sticky top-0 z-10">
        <span className="text-blue-500 text-[15px]">Buzones</span>
        <span className="font-bold text-[17px]">Bandeja de entrada</span>
        <span className="text-blue-500 text-[15px]">Editar</span>
      </div>
      <div className="flex-1 overflow-y-auto pb-[50px]">
        {emails.map((e, i) => (
          <div key={i} className="flex gap-3 bg-white border-b border-gray-200 p-3 active:bg-gray-100 cursor-pointer">
            <div className={`w-2 h-2 mt-2 rounded-full shrink-0 ${e.unread ? 'bg-blue-500' : 'bg-transparent'}`} />
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-0.5">
                <span className="font-semibold text-[14px] text-black truncate">{e.sender}</span>
                <span className="text-[12px] text-gray-500">{e.date}</span>
              </div>
              <div className="text-[13px] text-black font-medium truncate">{e.subject}</div>
              <div className="text-[12px] text-gray-500 truncate">{e.snippet}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SafariApp() {
  const [url, setUrl] = useState('www.museo-so.com');
  const [loading, setLoading] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

  return (
    <div className="absolute inset-0 bg-white pt-[30px] flex flex-col">
      <div className="px-3 py-2 bg-[#f2f2f7] border-b border-gray-300">
        <form onSubmit={handleSearch} className="flex items-center bg-white rounded-lg px-3 py-1.5 shadow-sm border border-gray-300">
          <Search size={14} className="text-gray-400 mr-2" />
          <input value={url} onChange={e => setUrl(e.target.value)} className="flex-1 text-[14px] outline-none text-black" />
        </form>
      </div>
      
      <div className="flex-1 bg-[#f2f2f7] p-4 pb-[50px] overflow-y-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center mt-20 text-gray-500">
            <RefreshCw size={24} className="animate-spin mb-2" /> Cargando...
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {['Google', 'YouTube', 'Wikipedia', 'GitHub', 'Twitter', 'Instagram', 'Apple', 'Museo'].map((site, i) => (
              <div key={i} className="flex flex-col items-center gap-1 cursor-pointer">
                <div className="w-[60px] h-[60px] rounded-xl bg-white shadow flex items-center justify-center text-2xl">
                  {['🔍','📺','📖','💻','🐦','📸','🍎','🏛️'][i]}
                </div>
                <span className="text-[11px] text-gray-700">{site}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MapsApp() {
  return (
    <div className="absolute inset-0 bg-[#e5e3df] flex flex-col">
      <div className="absolute top-[40px] left-0 right-0 z-10 px-4 flex justify-center">
        <div className="bg-white rounded-lg shadow-md px-4 py-2 flex items-center gap-2 w-full max-w-[250px]">
          <Search size={14} className="text-gray-400" />
          <span className="text-gray-500 text-[14px]">Buscar</span>
        </div>
      </div>
      
      <div className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'linear-gradient(#9ecbff 2px, transparent 2px), linear-gradient(90deg, #9ecbff 2px, transparent 2px)',
          backgroundSize: '40px 40px',
          backgroundPosition: '-2px -2px'
        }}></div>
        
        <div className="absolute top-1/2 left-0 right-0 h-4 bg-white transform -rotate-12 shadow-sm"></div>
        <div className="absolute top-0 bottom-0 left-1/3 w-4 bg-white transform rotate-12 shadow-sm"></div>
        <div className="absolute top-1/4 left-0 right-0 h-2 bg-yellow-200 shadow-sm"></div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg mb-1">Tú</div>
          <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-md animate-pulse"></div>
        </div>
      </div>
      
      <div className="bg-white h-[50px] border-t border-gray-300 flex justify-around items-center text-blue-500 pb-2">
        <span className="text-[12px] font-medium flex flex-col items-center"><MapIcon size={20}/>Mapa</span>
        <span className="text-[12px] font-medium flex flex-col items-center text-gray-400"><Compass size={20}/>Explorar</span>
      </div>
    </div>
  );
}

function CalendarApp() {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  const monthName = today.toLocaleDateString('es', { month: 'long', year: 'numeric' });

  const days = Array.from({ length: firstDay === 0 ? 6 : firstDay - 1 }).map(() => null).concat(Array.from({ length: daysInMonth }).map((_, i) => i + 1));

  return (
    <div className="absolute inset-0 bg-white pt-[40px] flex flex-col px-2">
      <div className="flex justify-between items-center px-2 mb-4">
        <span className="text-blue-500 text-[15px]">Año</span>
        <h2 className="text-[18px] font-bold capitalize text-black">{monthName}</h2>
        <span className="text-blue-500 text-[15px]">Mes</span>
      </div>
      
      <div className="grid grid-cols-7 gap-y-2 text-center mb-2">
        {['L','M','M','J','V','S','D'].map(d => <span key={d} className="text-[11px] text-gray-400 font-semibold">{d}</span>)}
      </div>
      
      <div className="grid grid-cols-7 gap-y-2 text-center flex-1">
        {days.map((d, i) => (
          <div key={i} className="flex items-center justify-center">
            {d && (
              <span className={`w-7 h-7 flex items-center justify-center rounded-full text-[14px] ${
                d === today.getDate() ? 'bg-red-500 text-white font-bold' : 'text-black'
              }`}>
                {d}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="h-[50px] border-t border-gray-200"></div>
    </div>
  );
}

// ============================================================
// ✅ CÁMARA HÍBRIDA: REAL + FALLBACK SIMULADO + COMPRESIÓN
// ============================================================
function CameraApp() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [flash, setFlash] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Fallback: si la cámara real falla, simulamos la foto
  const simularFoto = () => {
    setFlash(true);
    setTimeout(() => {
      setFlash(false);
      setCaptured(true);
      setStatusMsg('📸 Foto simulada');
      setTimeout(() => {
        setCaptured(false);
        setStatusMsg(null);
      }, 1500);
    }, 200);
  };

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Mostrar preview de la foto real
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);

    // ✅ COMPRESIÓN: redimensionar a máx 800px y calidad 0.7 antes de guardar
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxW = 800;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.7);

        // Guardar en localStorage (solo últimas 10 fotos)
        const existing = JSON.parse(localStorage.getItem('iphone_user_photos') || '[]');
        existing.push(compressed);
        const limited = existing.slice(-10);
        try {
          localStorage.setItem('iphone_user_photos', JSON.stringify(limited));
        } catch {
          // Si localStorage está lleno, dejar solo 5
          localStorage.setItem('iphone_user_photos', JSON.stringify(existing.slice(-5)));
        }
      } catch (err) {
        console.error('Error comprimiendo imagen:', err);
      }
    };
    img.src = url;

    // Intentar guardar en galería real usando navigator.share
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Foto del simulador',
        });
        setCaptured(true);
        setStatusMsg('📸 Foto guardada en galería');
        setTimeout(() => {
          setCaptured(false);
          setStatusMsg(null);
        }, 1500);
      } else {
        // Fallback: descargar (en iOS va a Archivos, no a galería)
        const a = document.createElement('a');
        a.href = url;
        a.download = `foto-${Date.now()}.jpg`;
        a.click();
        setCaptured(true);
        setStatusMsg('📸 Foto descargada');
        setTimeout(() => {
          setCaptured(false);
          setStatusMsg(null);
        }, 1500);
      }
    } catch (err) {
      // El usuario canceló el panel de compartir — no hacer nada
    }

    // Limpiar el input para permitir tomar otra foto
    e.target.value = '';
  };

  const takePhoto = () => {
    if (inputRef.current) {
      try {
        inputRef.current.click();
      } catch {
        simularFoto();
      }
    } else {
      simularFoto();
    }
  };

  return (
    <div className="absolute inset-0 bg-black pt-[30px] flex flex-col">
      {flash && <div className="absolute inset-0 bg-white z-50 pointer-events-none" />}

      {/* Input oculto para activar cámara nativa del celular */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCapture}
        style={{ display: 'none' }}
      />

      {/* Viewfinder / Preview */}
      <div className="flex-1 m-4 rounded-lg overflow-hidden relative border border-gray-800 bg-[#1a1a1a]">
        {photoUrl ? (
          <img src={photoUrl} alt="Foto capturada" className="w-full h-full object-cover" />
        ) : (
          <>
            <div className="absolute inset-0 flex items-center justify-center text-gray-700">
              <Camera size={80} />
            </div>
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30 pointer-events-none">
              {Array.from({ length: 9 }).map((_, i) => <div key={i} className="border border-white/50" />)}
            </div>
          </>
        )}

        {captured && (
          <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center z-40">
            <span className="text-white font-bold text-xl drop-shadow-md">¡Foto guardada!</span>
          </div>
        )}

        {statusMsg && (
          <div className="absolute bottom-3 left-3 right-3 bg-black/70 text-white text-[11px] text-center py-1.5 rounded-md z-40">
            {statusMsg}
          </div>
        )}
      </div>

      {/* Controles */}
      <div className="h-[120px] bg-black flex items-center justify-around px-6 pb-8">
        <div className="w-10 h-10 rounded bg-gradient-to-br from-gray-700 to-gray-900 border border-gray-600" />
        <button 
          onClick={takePhoto} 
          className="w-[70px] h-[70px] rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition"
        >
          <div className="w-[56px] h-[56px] rounded-full bg-white" />
        </button>
        <button
          onClick={() => {
            setPhotoUrl(null);
            setStatusMsg(null);
          }}
          className="w-10 h-10 rounded-full bg-gray-800 border border-gray-600 flex items-center justify-center text-white text-[10px] active:scale-90 transition"
          title="Limpiar vista"
        >
          <RefreshCw size={16} />
        </button>
      </div>
    </div>
  );
}

function SettingsApp() {
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(false);
  const [airplane, setAirplane] = useState(false);

  const Toggle = ({ value, onChange }: { value: boolean, onChange: () => void }) => (
    <button 
      onClick={onChange}
      className={`w-[44px] h-[26px] rounded-full transition-colors relative ${value ? 'bg-green-500' : 'bg-gray-300'}`}
    >
      <div className={`absolute top-[2px] w-[22px] h-[22px] rounded-full bg-white shadow transition-all ${value ? 'left-[20px]' : 'left-[2px]'}`} />
    </button>
  );

  return (
    <div className="absolute inset-0 bg-[#f2f2f7] pt-[30px] flex flex-col">
      <div className="px-4 py-2 border-b border-gray-300 bg-white/90 sticky top-0 z-10">
        <h2 className="text-[20px] font-bold text-black">Ajustes</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-[50px]">
        <div className="bg-white mt-4 border-y border-gray-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-blue-500 flex items-center justify-center text-white"><Wifi size={16}/></div>
              <span className="text-[15px] text-black">Wi-Fi</span>
            </div>
            <Toggle value={wifi} onChange={() => setWifi(!wifi)} />
          </div>
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-blue-600 flex items-center justify-center text-white"><Bluetooth size={16}/></div>
              <span className="text-[15px] text-black">Bluetooth</span>
            </div>
            <Toggle value={bluetooth} onChange={() => setBluetooth(!bluetooth)} />
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-orange-500 flex items-center justify-center text-white"><Sun size={16}/></div>
              <span className="text-[15px] text-black">Modo Avión</span>
            </div>
            <Toggle value={airplane} onChange={() => setAirplane(!airplane)} />
          </div>
        </div>

        <div className="bg-white mt-6 border-y border-gray-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 cursor-pointer active:bg-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-gray-500 flex items-center justify-center text-white"><Settings size={16}/></div>
              <span className="text-[15px] text-black">General</span>
            </div>
            <span className="text-gray-400 text-[14px]">›</span>
          </div>
          <div className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-green-500 flex items-center justify-center text-white"><Zap size={16}/></div>
              <span className="text-[15px] text-black">Batería</span>
            </div>
            <span className="text-gray-400 text-[14px]">›</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function AppStoreApp() {
  const apps = [
    { name: 'WhatsApp', icon: '💬', cat: 'Redes sociales', color: 'bg-green-500' },
    { name: 'Instagram', icon: '📸', cat: 'Fotografía', color: 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600' },
    { name: 'TikTok', icon: '🎵', cat: 'Entretenimiento', color: 'bg-black' },
    { name: 'Netflix', icon: '🎬', cat: 'Entretenimiento', color: 'bg-red-600' },
    { name: 'Spotify', icon: '🎧', cat: 'Música', color: 'bg-green-600' },
  ];

  return (
    <div className="absolute inset-0 bg-white pt-[30px] flex flex-col">
      <div className="px-4 py-2 border-b border-gray-200 bg-white/90 sticky top-0 z-10">
        <h2 className="text-[20px] font-bold text-black">Hoy</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 pb-[50px] space-y-4">
        <div className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 p-5 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <div className="text-[10px] uppercase font-bold tracking-wider opacity-80 mb-1">App del Día</div>
            <div className="text-[22px] font-bold leading-tight mb-2">Aprende Sistemas Operativos</div>
            <div className="text-[12px] opacity-90">Descubre el museo interactivo</div>
          </div>
          <div className="absolute right-[-10px] bottom-[-20px] text-7xl opacity-30">🖥️</div>
        </div>

        <div className="text-[18px] font-bold text-black pt-2">Aplicaciones populares</div>
        
        {apps.map((app, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-3xl shadow-sm ${app.color}`}>
              {app.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-semibold text-black truncate">{app.name}</div>
              <div className="text-[12px] text-gray-500 truncate">{app.cat}</div>
            </div>
            <button className="px-4 py-1 bg-gray-200 text-blue-500 text-[13px] font-bold rounded-full active:bg-gray-300 transition">
              Obtener
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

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
    setDisplay('0'); setAcc(null); setOp(null); setFresh(true); setExpression('');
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
      <div className="flex-1 flex flex-col items-end justify-end pb-4">
        <span className="text-gray-400 text-[16px] h-6 truncate max-w-full">{expression || '\u00A0'}</span>
        <span className="text-white text-[64px] font-light leading-none truncate tracking-tight">{display}</span>
      </div>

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

      <div className="flex justify-center gap-4 mt-2">
        <button onClick={sqrt} className="text-[#FF9F0A] text-[14px] font-medium px-4 py-1 rounded bg-[#1C1C1E]">√x</button>
        <button onClick={inverse} className="text-[#FF9F0A] text-[14px] font-medium px-4 py-1 rounded bg-[#1C1C1E]">1/x</button>
      </div>
    </div>
  );
}

function MusicApp() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [track, setTrack] = useState(0);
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
    return () => { audioRef.current?.pause(); };
  }, [track]);

  useEffect(() => {
    if (!audioRef.current) return;
    if (playing) audioRef.current.play().catch((e) => console.log('Audio bloqueado', e));
    else audioRef.current.pause();
  }, [playing]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) audioRef.current.pause();
    else audioRef.current.play().catch((e) => console.log('Audio bloqueado', e));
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

      <div className="w-[160px] h-[160px] rounded-[10px] mb-5 flex items-center justify-center text-4xl" style={{ background: covers[track % covers.length], boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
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
            <span className="text-gray-500 mr-2">{i + 1}.</span>{t.title}
          </button>
        ))}
      </div>
    </div>
  );
}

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
            <div key={i} className="absolute w-[2px] h-[6px] bg-black" style={{ top: '4px', left: '50%', transformOrigin: '50% 76px', transform: `translateX(-50%) rotate(${i * 30}deg)` }} />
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
          <button key={t} onClick={() => setTab(t)} className="flex-1 py-2 text-[11px] font-medium" style={{ color: tab === t ? '#ff9500' : '#666' }}>
            {t === 'world' ? 'Mundial' : t === 'alarm' ? 'Alarma' : 'Cronómetro'}
          </button>
        ))}
      </div>
    </div>
  );
}