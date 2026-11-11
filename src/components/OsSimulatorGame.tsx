import { useState, useEffect, useRef } from 'react';
import { Cpu, Play, RefreshCw, Trophy, CheckCircle2, XCircle, Clock, Zap } from 'lucide-react';

type Algo = 'FCFS' | 'SJF' | 'PRIORITY';

interface Process {
  id: string;
  name: string;
  emoji: string;
  arrival: number;
  burst: number;
  priority: number;
  color: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

const LEVELS = [
  {
    id: 1,
    algo: 'FCFS' as Algo,
    rule: 'FCFS',
    desc: 'Haz clic en el proceso con la LLEGADA más baja.',
    dataKey: 'arrival' as keyof Process,
    processes: [
      { id: 'p1', name: 'Chrome', emoji: '🌐', arrival: 3, burst: 5, priority: 2, color: 'from-blue-600 to-blue-900 border-blue-400' },
      { id: 'p2', name: 'Editor', emoji: '📝', arrival: 1, burst: 2, priority: 3, color: 'from-green-600 to-green-900 border-green-400' },
      { id: 'p3', name: 'Juego', emoji: '🎮', arrival: 5, burst: 8, priority: 1, color: 'from-red-600 to-red-900 border-red-400' },
    ]
  },
  {
    id: 2,
    algo: 'SJF' as Algo,
    rule: 'SJF',
    desc: 'Haz clic en el proceso con la RÁFAGA más corta.',
    dataKey: 'burst' as keyof Process,
    processes: [
      { id: 'p4', name: 'Música', emoji: '🎵', arrival: 2, burst: 3, priority: 4, color: 'from-purple-600 to-purple-900 border-purple-400' },
      { id: 'p5', name: 'Descarga', emoji: '⬇️', arrival: 1, burst: 9, priority: 2, color: 'from-slate-600 to-slate-900 border-slate-400' },
      { id: 'p6', name: 'Sistema', emoji: '🚨', arrival: 4, burst: 1, priority: 1, color: 'from-orange-600 to-orange-900 border-orange-400' },
    ]
  },
  {
    id: 3,
    algo: 'PRIORITY' as Algo,
    rule: 'Prioridades',
    desc: 'Haz clic en el proceso con la PRIORIDAD más alta (número menor).',
    dataKey: 'priority' as keyof Process,
    processes: [
      { id: 'p7', name: 'Chat', emoji: '💬', arrival: 1, burst: 4, priority: 3, color: 'from-pink-600 to-pink-900 border-pink-400' },
      { id: 'p8', name: 'Antivirus', emoji: '🛡️', arrival: 2, burst: 6, priority: 1, color: 'from-yellow-600 to-yellow-900 border-yellow-400' },
      { id: 'p9', name: 'Video', emoji: '🎬', arrival: 3, burst: 5, priority: 4, color: 'from-cyan-600 to-cyan-900 border-cyan-400' },
    ]
  }
];

const LEVEL_TIME = 15; // Segundos por nivel

export default function OsSimulatorGame() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won' | 'gameover'>('idle');
  const [levelIndex, setLevelIndex] = useState(0);
  const [queue, setQueue] = useState<Process[]>([]);
  const [cpuProcess, setCpuProcess] = useState<Process | null>(null);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(LEVEL_TIME);
  const [flyingId, setFlyingId] = useState<string | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [screenFlash, setScreenFlash] = useState(false);
  const [errorShake, setErrorShake] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentLevel = LEVELS[levelIndex];

  const playSound = (sound: string) => {
    try { new Audio(`/${sound}.mp3`).play().catch(() => {}); } catch (e) {}
  };

  // --- TEMPORIZADOR DE PRESIÓN ---
  useEffect(() => {
    if (gameState !== 'playing' || isAnimating) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 0.1) {
          setGameState('gameover');
          playSound('bsod_crash');
          return 0;
        }
        return t - 0.1;
      });
    }, 100);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [gameState, isAnimating]);

  const startLevel = (index: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setLevelIndex(index);
    setQueue([...LEVELS[index].processes].sort(() => Math.random() - 0.5));
    setCpuProcess(null);
    setLives(3);
    setScore(0);
    setCombo(0);
    setTimeLeft(LEVEL_TIME);
    setIsAnimating(false);
    setFlyingId(null);
    setScreenFlash(false);
    setGameState('playing');
    playSound('select');
  };

  const spawnParticles = (x: number, y: number, color: string) => {
    const newParticles: Particle[] = [];
    const colors = ['#22d3ee', '#a855f7', '#f59e0b', '#ffffff', color];
    for (let i = 0; i < 15; i++) {
      newParticles.push({
        id: Date.now() + i,
        x,
        y,
        dx: (Math.random() - 0.5) * 300,
        dy: (Math.random() - 0.5) * 300,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => setParticles(prev => prev.filter(p => !newParticles.includes(p))), 1000);
  };

  const handleProcessClick = (proc: Process, e: React.MouseEvent) => {
    if (isAnimating || gameState !== 'playing') return;

    let minValue = Infinity;
    queue.forEach(p => {
      const val = p[currentLevel.dataKey] as number;
      if (val < minValue) minValue = val;
    });

    const isCorrect = proc[currentLevel.dataKey] === minValue;

    if (isCorrect) {
      setIsAnimating(true);
      setFlyingId(proc.id);
      
      // Obtener posición del clic para partículas
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, proc.color.split(' ')[1]);

      setScreenFlash(true);
      setTimeout(() => setScreenFlash(false), 150);
      playSound('place');

      const newCombo = combo + 1;
      const multiplier = Math.min(newCombo, 5);
      setCombo(newCombo);
      setScore(s => s + 10 * multiplier);

      setTimeout(() => {
        setQueue(prev => prev.filter(p => p.id !== proc.id));
        setCpuProcess(proc);
        setFlyingId(null);

        setTimeout(() => {
          setCpuProcess(null);
          setIsAnimating(false);
          
          if (queue.length === 1) {
            if (levelIndex < LEVELS.length - 1) {
              startLevel(levelIndex + 1);
            } else {
              setGameState('won');
              playSound('victory');
            }
          }
        }, 1200);
      }, 400); // Duración de la animación de vuelo
      
    } else {
      setCombo(0);
      setIsAnimating(true);
      setErrorShake(true);
      setLives(l => l - 1);
      setTimeLeft(t => Math.max(0, t - 3)); // Penalización de 3 segundos
      playSound('error');
      
      setTimeout(() => {
        setErrorShake(false);
        setIsAnimating(false);
      }, 600);
    }
  };

  return (
    <section className={`relative py-16 bg-[#05060a] border-t border-white/5 min-h-[700px] flex flex-col items-center justify-center font-sans overflow-hidden ${errorShake ? 'animate-shake' : ''}`}>
      
      {/* FONDO ANIMADO DE GRID */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ 
        backgroundImage: `linear-gradient(#22d3ee 1px, transparent 1px), linear-gradient(90deg, #22d3ee 1px, transparent 1px)`, 
        backgroundSize: '40px 40px',
        animation: 'gridMove 4s linear infinite'
      }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#05060a_100%)] pointer-events-none" />

      {/* EFECTO SCREEN FLASH */}
      {screenFlash && <div className="absolute inset-0 bg-white/20 z-50 pointer-events-none" />}

      {/* PARTÍCULAS */}
      {particles.map(p => (
        <div 
          key={p.id}
          className="fixed w-2 h-2 rounded-full pointer-events-none z-50"
          style={{ 
            left: p.x, top: p.y, 
            backgroundColor: p.color,
            '--dx': `${p.dx}px`, '--dy': `${p.dy}px`,
            animation: 'particleBurst 0.8s ease-out forwards'
          } as React.CSSProperties}
        />
      ))}

      <div className="relative z-10 w-full max-w-5xl px-4 flex flex-col items-center">
        
        {/* HEADER DINÁMICO */}
        <div className="w-full flex justify-between items-center mb-6 pb-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${combo >= 3 ? 'bg-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.5)]' : 'bg-cyan-500/10'}`}>
              <Cpu className={`transition-colors ${combo >= 3 ? 'text-cyan-300' : 'text-cyan-500'}`} size={28} />
            </div>
            <div>
              <h2 className="text-3xl font-black text-white tracking-tight">Kernel Challenge</h2>
              <p className="text-cyan-400 text-xs font-mono">{currentLevel.rule} • Nivel {currentLevel.id}</p>
            </div>
          </div>
          
          {gameState === 'playing' && (
            <div className="flex gap-6 items-center">
              <div className={`text-2xl font-black font-mono transition-all ${combo >= 3 ? 'text-cyan-300 scale-125' : 'text-slate-300'}`}>
                {score}
              </div>
              {combo > 1 && (
                <div className="flex items-center gap-1 bg-cyan-500/20 px-2 py-1 rounded text-cyan-300 text-sm font-bold animate-pulse">
                  <Zap size={14}/> x{Math.min(combo, 5)}
                </div>
              )}
              <div className="flex gap-1">
                {[0,1,2].map(i => (
                  <div key={i} className={`w-4 h-4 rounded-sm transition-all duration-300 ${i < lives ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]' : 'bg-slate-800'}`} />
                ))}
              </div>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <div className="w-full flex flex-col items-center gap-6 animate-fadeIn">
            
            {/* BARRA DE TIEMPO */}
            <div className="w-full max-w-3xl">
              <div className="flex justify-between text-xs font-mono mb-1">
                <span className="text-slate-400 flex items-center gap-1"><Clock size={12}/> TIEMPO DE RESPUESTA</span>
                <span className={`${timeLeft < 5 ? 'text-red-400 animate-pulse' : 'text-cyan-400'}`}>{timeLeft.toFixed(1)}s</span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                <div 
                  className={`h-full transition-all duration-100 ${timeLeft < 5 ? 'bg-red-500' : 'bg-gradient-to-r from-cyan-500 to-blue-500'}`} 
                  style={{ width: `${(timeLeft / LEVEL_TIME) * 100}%` }}
                />
              </div>
            </div>

            {/* INSTRUCCIÓN */}
            <div className="text-center bg-slate-900/80 border border-slate-700 px-6 py-2 rounded-full">
              <span className="text-white font-medium text-sm">{currentLevel.desc}</span>
            </div>

            {/* ZONA DE JUEGO (CPU + COLA) */}
            <div className="w-full flex flex-col md:flex-row items-center justify-center gap-16 relative mt-4">
              
              {/* CPU CON PULSO */}
              <div className="relative flex flex-col items-center">
                {!cpuProcess && (
                  <div className="absolute inset-0 rounded-3xl border-2 border-cyan-500/50" style={{ animation: 'pulseRing 1.5s ease-out infinite' }} />
                )}
                <div className={`relative w-44 h-44 rounded-3xl border-4 flex flex-col items-center justify-center transition-all duration-300 z-10 ${
                  cpuProcess 
                    ? `${cpuProcess.color} border-white shadow-[0_0_60px_rgba(255,255,255,0.4)] scale-110` 
                    : 'bg-[#0f172a] border-cyan-500/30 shadow-[inset_0_0_30px_rgba(34,211,238,0.1)]'
                }`}>
                  {cpuProcess ? (
                    <>
                      <span className="text-7xl mb-2 animate-bounce drop-shadow-2xl">{cpuProcess.emoji}</span>
                      <span className="text-white font-black text-lg">{cpuProcess.name}</span>
                      <span className="text-[10px] text-white/80 font-mono uppercase tracking-widest animate-pulse">Ejecutando</span>
                    </>
                  ) : (
                    <>
                      <Cpu size={56} className="text-cyan-500/50 mb-2" />
                      <span className="text-cyan-500/70 font-mono text-xs font-bold tracking-widest">CPU IDLE</span>
                    </>
                  )}
                </div>
                <div className="mt-4 text-slate-500 text-xs font-mono tracking-widest">PROCESADOR</div>
              </div>

              {/* LÍNEA DE CONEXIÓN ANIMADA */}
              <div className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-30" />

              {/* COLA DE PROCESOS (TARJETAS 3D) */}
              <div className="flex flex-col items-center">
                <div className="text-slate-500 text-xs font-mono mb-4 tracking-widest">COLA DE LISTOS</div>
                <div className="flex gap-6">
                  {queue.map(proc => (
                    <button
                      key={proc.id}
                      onClick={(e) => handleProcessClick(proc, e)}
                      className={`group relative flex flex-col items-center justify-center w-32 h-44 rounded-2xl border-b-4 border-r-4 transition-all duration-200 transform perspective-1000 ${
                        flyingId === proc.id ? 'animate-fly' : ''
                      } bg-gradient-to-br ${proc.color} hover:-translate-y-3 hover:rotate-x-6 hover:shadow-2xl hover:border-white/50 cursor-pointer`}
                    >
                      <span className="text-6xl mb-2 group-hover:scale-110 transition-transform duration-200">{proc.emoji}</span>
                      <span className="text-white font-black text-base tracking-wide">{proc.name}</span>
                      
                      <div className="w-full px-3 mt-3 flex flex-col gap-1.5">
                        <div className={`flex justify-between text-[10px] font-mono px-2 py-1 rounded ${currentLevel.algo === 'FCFS' ? 'bg-black/60 text-cyan-300 font-bold ring-1 ring-cyan-500/50' : 'text-white/50'}`}>
                          <span>Llegada</span> <span>{proc.arrival}</span>
                        </div>
                        <div className={`flex justify-between text-[10px] font-mono px-2 py-1 rounded ${currentLevel.algo === 'SJF' ? 'bg-black/60 text-cyan-300 font-bold ring-1 ring-cyan-500/50' : 'text-white/50'}`}>
                          <span>Ráfaga</span> <span>{proc.burst}</span>
                        </div>
                        <div className={`flex justify-between text-[10px] font-mono px-2 py-1 rounded ${currentLevel.algo === 'PRIORITY' ? 'bg-black/60 text-cyan-300 font-bold ring-1 ring-cyan-500/50' : 'text-white/50'}`}>
                          <span>Prioridad</span> <span>{proc.priority}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-3xl p-12 max-w-lg w-full text-center shadow-[0_0_50px_rgba(34,211,238,0.2)]">
            <Trophy size={72} className="mx-auto text-cyan-400 mb-6 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-3">Kernel Challenge</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              Demuestra tus reflejos. Selecciona el proceso correcto antes de que el tiempo se agote. ¡Haz combos para multiplicar tus puntos!
            </p>
            <button onClick={() => startLevel(0)} className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:scale-105">
              <Play size={24} /> JUGAR
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-3xl p-12 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_80px_rgba(34,197,94,0.3)]">
            <CheckCircle2 size={72} className="mx-auto text-green-400 mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-2">¡SISTEMA OPTIMIZADO!</h3>
            <p className="text-slate-300 mb-8 font-medium">Puntuación final: <span className="text-cyan-400 font-black text-2xl">{score}</span></p>
            <button onClick={() => setGameState('idle')} className="w-full py-4 bg-green-500 hover:bg-green-400 text-black font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105">
              <RefreshCw size={20} /> VOLVER A JUGAR
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="bg-[#0f172a] border-2 border-red-500 rounded-3xl p-12 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_80px_rgba(239,68,68,0.3)]">
            <XCircle size={72} className="mx-auto text-red-500 mb-6 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-2">SISTEMA COLAPSADO</h3>
            <p className="text-slate-300 mb-8">Se agotó el tiempo o perdiste todas las vidas.</p>
            <button onClick={() => startLevel(levelIndex)} className="w-full py-4 bg-red-500 hover:bg-red-400 text-white font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105">
              <RefreshCw size={20} /> REINTENTAR
            </button>
          </div>
        )}

      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .animate-shake { animation: shake 0.4s ease-in-out; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        
        @keyframes gridMove {
          0% { background-position: 0 0; }
          100% { background-position: 40px 40px; }
        }

        @keyframes pulseRing {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.4); opacity: 0; }
        }

        @keyframes particleBurst {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
        }

        @keyframes flyToCpu {
          0% { transform: scale(1); opacity: 1; }
          30% { transform: scale(1.1) translateY(-20px) rotate(5deg); opacity: 1; }
          100% { transform: scale(0.1) translate(-200px, -150px); opacity: 0; }
        }
        .animate-fly { animation: flyToCpu 0.4s ease-in forwards; pointer-events: none; }

        .perspective-1000 { perspective: 1000px; }
        .rotate-x-6:hover { transform: perspective(1000px) rotateX(6deg) translateY(-12px); }
      `}</style>
    </section>
  );
}