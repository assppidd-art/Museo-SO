import { useState, useEffect } from 'react';
import { Cpu, Play, RefreshCw, Trophy, CheckCircle2, XCircle } from 'lucide-react';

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

const LEVELS = [
  {
    id: 1,
    algo: 'FCFS' as Algo,
    rule: 'FCFS (First-Come, First-Served)',
    desc: 'Haz clic en el proceso con el número de LLEGADA (Arrival) más bajo.',
    dataKey: 'arrival' as keyof Process,
    processes: [
      { id: 'p1', name: 'Chrome', emoji: '🌐', arrival: 3, burst: 5, priority: 2, color: 'bg-blue-600 border-blue-400' },
      { id: 'p2', name: 'Editor', emoji: '📝', arrival: 1, burst: 2, priority: 3, color: 'bg-green-600 border-green-400' },
      { id: 'p3', name: 'Juego', emoji: '🎮', arrival: 5, burst: 8, priority: 1, color: 'bg-red-600 border-red-400' },
    ]
  },
  {
    id: 2,
    algo: 'SJF' as Algo,
    rule: 'SJF (Shortest Job First)',
    desc: 'Haz clic en el proceso con el tiempo de RÁFAGA (Burst) más corto.',
    dataKey: 'burst' as keyof Process,
    processes: [
      { id: 'p4', name: 'Música', emoji: '🎵', arrival: 2, burst: 3, priority: 4, color: 'bg-purple-600 border-purple-400' },
      { id: 'p5', name: 'Descarga', emoji: '⬇️', arrival: 1, burst: 9, priority: 2, color: 'bg-slate-600 border-slate-400' },
      { id: 'p6', name: 'Sistema', emoji: '🚨', arrival: 4, burst: 1, priority: 1, color: 'bg-orange-600 border-orange-400' },
    ]
  },
  {
    id: 3,
    algo: 'PRIORITY' as Algo,
    rule: 'Prioridades (Prioridad)',
    desc: 'Haz clic en el proceso con el número de PRIORIDAD más bajo (Mayor prioridad).',
    dataKey: 'priority' as keyof Process,
    processes: [
      { id: 'p7', name: 'Chat', emoji: '💬', arrival: 1, burst: 4, priority: 3, color: 'bg-pink-600 border-pink-400' },
      { id: 'p8', name: 'Antivirus', emoji: '🛡️', arrival: 2, burst: 6, priority: 1, color: 'bg-yellow-600 border-yellow-400' },
      { id: 'p9', name: 'Video', emoji: '🎬', arrival: 3, burst: 5, priority: 4, color: 'bg-cyan-600 border-cyan-400' },
    ]
  }
];

export default function OsSimulatorGame() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won' | 'gameover'>('idle');
  const [levelIndex, setLevelIndex] = useState(0);
  const [queue, setQueue] = useState<Process[]>([]);
  const [cpuProcess, setCpuProcess] = useState<Process | null>(null);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [errorId, setErrorId] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const currentLevel = LEVELS[levelIndex];

  const playSound = (sound: string) => {
    try { new Audio(`/${sound}.mp3`).play().catch(() => {}); } catch (e) {}
  };

  // Corrección 1: Evaluar derrota si las vidas llegan a 0
  useEffect(() => {
    if (lives <= 0 && gameState === 'playing') {
      setGameState('gameover');
      playSound('bsod_crash');
    }
  }, [lives, gameState]);

  const startLevel = (index: number) => {
    setLevelIndex(index);
    setQueue([...LEVELS[index].processes].sort(() => Math.random() - 0.5)); 
    setCpuProcess(null);
    setLives(3);
    setScore(0);
    setIsAnimating(false);
    setErrorId(null);
    setGameState('playing');
    playSound('select');
  };

  const handleProcessClick = (proc: Process) => {
    if (isAnimating || gameState !== 'playing') return;

    // Corrección 2: Calcular el valor mínimo basado en la COLA ACTUAL, no en la lista original
    let minValue = Infinity;
    queue.forEach(p => {
      const val = p[currentLevel.dataKey] as number;
      if (val < minValue) minValue = val;
    });

    const isCorrect = proc[currentLevel.dataKey] === minValue;

    if (isCorrect) {
      setIsAnimating(true);
      setQueue(prev => prev.filter(p => p.id !== proc.id));
      setCpuProcess(proc);
      setScore(s => s + 10);
      playSound('place');

      setTimeout(() => {
        setCpuProcess(null);
        setIsAnimating(false);
        
        // Corrección 3: Verificar victoria usando la cola previa al clic
        if (queue.length === 1) {
          if (levelIndex < LEVELS.length - 1) {
            startLevel(levelIndex + 1);
          } else {
            setGameState('won');
            playSound('victory');
          }
        }
      }, 1500); 
    } else {
      // Corrección 4: Bloquear clics rápidos al fallar para no perder todas las vidas de golpe
      setIsAnimating(true);
      setErrorId(proc.id);
      setLives(l => l - 1);
      playSound('error');
      
      setTimeout(() => {
        setErrorId(null);
        setIsAnimating(false);
      }, 500);
    }
  };

  return (
    <section className="relative py-16 bg-[#05060a] border-t border-white/5 min-h-[600px] flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `radial-gradient(#22d3ee 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />

      <div className="relative z-10 w-full max-w-4xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
              <Cpu className="text-cyan-400" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">CPU Scheduler Challenge</h2>
              <p className="text-slate-400 text-xs">Demuestra que entiendes los algoritmos</p>
            </div>
          </div>
          {gameState === 'playing' && (
            <div className="flex gap-4 items-center">
              <div className="text-sm font-mono text-cyan-300">Puntos: {score}</div>
              <div className="flex gap-1">
                {[0,1,2].map(i => (
                  <div key={i} className={`w-3 h-3 rounded-full ${i < lives ? 'bg-red-500' : 'bg-slate-800'}`} />
                ))}
              </div>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <div className="w-full flex flex-col items-center gap-8 animate-fadeIn">
            
            {/* INSTRUCCIÓN */}
            <div className="text-center bg-cyan-950/30 border border-cyan-500/30 px-6 py-3 rounded-2xl w-full max-w-2xl">
              <div className="text-cyan-400 font-bold text-lg mb-1">{currentLevel.rule}</div>
              <div className="text-slate-300 text-sm">{currentLevel.desc}</div>
            </div>

            {/* ZONA DE JUEGO (CPU + Cola) */}
            <div className="w-full flex flex-col md:flex-row items-center justify-center gap-12 relative">
              
              {/* CPU */}
              <div className="relative flex flex-col items-center">
                <div className={`w-40 h-40 rounded-2xl border-4 flex flex-col items-center justify-center transition-all duration-500 ${
                  cpuProcess 
                    ? `${cpuProcess.color} border-white shadow-[0_0_50px_rgba(255,255,255,0.3)] scale-110` 
                    : 'bg-slate-900 border-dashed border-slate-700'
                }`}>
                  {cpuProcess ? (
                    <>
                      <span className="text-6xl mb-2 animate-bounce">{cpuProcess.emoji}</span>
                      <span className="text-white font-bold">{cpuProcess.name}</span>
                      <span className="text-[10px] text-white/70 animate-pulse">Ejecutando...</span>
                    </>
                  ) : (
                    <>
                      <Cpu size={48} className="text-slate-600 mb-2" />
                      <span className="text-slate-500 font-bold">CPU</span>
                    </>
                  )}
                </div>
                <div className="mt-4 text-slate-500 text-xs font-mono">PROCESADOR</div>
              </div>

              {/* LÍNEA DIVISORIA */}
              <div className="hidden md:block w-px h-32 bg-slate-800"></div>

              {/* COLA DE PROCESOS */}
              <div className="flex flex-col items-center">
                <div className="text-slate-400 text-xs font-mono mb-4">COLA DE LISTOS</div>
                <div className="flex gap-4">
                  {queue.map(proc => (
                    <button
                      key={proc.id}
                      onClick={() => handleProcessClick(proc)}
                      className={`group relative flex flex-col items-center justify-center w-28 h-36 rounded-xl border-2 transition-all duration-200 ${
                        errorId === proc.id ? 'bg-red-900 border-red-500 animate-shake' : `${proc.color} border-white/20 hover:-translate-y-2 hover:shadow-xl`
                      }`}
                    >
                      <span className="text-5xl mb-2">{proc.emoji}</span>
                      <span className="text-white font-bold text-sm">{proc.name}</span>
                      
                      {/* DATOS DEL PROCESO */}
                      <div className="w-full px-2 mt-2 flex flex-col gap-1">
                        <div className={`flex justify-between text-[10px] font-mono px-2 py-0.5 rounded ${currentLevel.algo === 'FCFS' ? 'bg-black/40 text-cyan-300 font-bold' : 'text-white/60'}`}>
                          <span>Llegada:</span> <span>{proc.arrival}</span>
                        </div>
                        <div className={`flex justify-between text-[10px] font-mono px-2 py-0.5 rounded ${currentLevel.algo === 'SJF' ? 'bg-black/40 text-cyan-300 font-bold' : 'text-white/60'}`}>
                          <span>Ráfaga:</span> <span>{proc.burst}</span>
                        </div>
                        <div className={`flex justify-between text-[10px] font-mono px-2 py-0.5 rounded ${currentLevel.algo === 'PRIORITY' ? 'bg-black/40 text-cyan-300 font-bold' : 'text-white/60'}`}>
                          <span>Prioridad:</span> <span>{proc.priority}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* PANTALLA DE INICIO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-2xl p-10 max-w-lg w-full text-center shadow-2xl">
            <Trophy size={64} className="mx-auto text-cyan-400 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-4">CPU Scheduler Challenge</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              Pon a prueba tus reflejos y conocimientos. Se te presentarán procesos en la cola y deberás elegir el correcto según el algoritmo indicado.
              <br/><br/>
              Si aciertas, el proceso pasará a la CPU. <span className="text-red-400 font-bold">Tienes 3 vidas por nivel.</span>
            </p>
            <button onClick={() => startLevel(0)} className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <Play size={20} /> Comenzar Desafío
            </button>
          </div>
        )}

        {/* PANTALLA DE VICTORIA */}
        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-2xl p-10 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_50px_rgba(34,197,94,0.2)]">
            <CheckCircle2 size={64} className="mx-auto text-green-400 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-2">¡Felicidades, Kernel Master!</h3>
            <p className="text-slate-300 mb-8">Has completado los 3 niveles y dominado los algoritmos de planificación.</p>
            <button onClick={() => setGameState('idle')} className="w-full py-4 bg-green-500 hover:bg-green-400 text-black font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <RefreshCw size={20} /> Jugar de Nuevo
            </button>
          </div>
        )}

        {/* PANTALLA DE DERROTA (GAME OVER) */}
        {gameState === 'gameover' && (
          <div className="bg-[#0f172a] border-2 border-red-500 rounded-2xl p-10 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_50px_rgba(239,68,68,0.2)]">
            <XCircle size={64} className="mx-auto text-red-500 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-2">Sistema Colapsado</h3>
            <p className="text-slate-300 mb-8">Has cometido demasiados errores en la planificación. La CPU se ha bloqueado.</p>
            <button onClick={() => startLevel(levelIndex)} className="w-full py-4 bg-red-500 hover:bg-red-400 text-white font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <RefreshCw size={20} /> Reintentar Nivel
            </button>
          </div>
        )}

      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
        .animate-shake { animation: shake 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
      `}</style>
    </section>
  );
}