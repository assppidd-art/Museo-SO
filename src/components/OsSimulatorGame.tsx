import { useState, useEffect } from 'react';
import { Cpu, Play, RefreshCw, Trophy, CheckCircle2, XCircle, Clock, BarChart3, ArrowRight } from 'lucide-react';

type Algo = 'FCFS' | 'SJF' | 'PRIORITY';

interface Process {
  id: string;
  name: string;
  emoji: string;
  arrival: number;
  burst: number;
  priority: number;
  color: string;
  state: 'Nuevo' | 'Listo' | 'Ejecutando' | 'Terminado';
  waitingTime: number;
  turnaroundTime: number;
}

const LEVELS = [
  {
    id: 1,
    algo: 'FCFS' as Algo,
    rule: 'FCFS (First-Come, First-Served)',
    desc: 'Se ejecuta el proceso que llegó primero. ¡Cuidado con el efecto convoy!',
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
    desc: 'Se ejecuta el proceso con la ráfaga más corta. Minimiza la espera promedio.',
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
    rule: 'Prioridades',
    desc: 'Se ejecuta el proceso con el número más bajo. Mayor prioridad primero.',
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
  const [currentTime, setCurrentTime] = useState(0); // Reloj del sistema
  
  // Feedback educativo
  const [feedback, setFeedback] = useState<{ text: string; isGood: boolean } | null>(null);

  const currentLevel = LEVELS[levelIndex];

  const playSound = (sound: string) => {
    try { new Audio(`/${sound}.mp3`).play().catch(() => {}); } catch (e) {}
  };

  useEffect(() => {
    if (lives <= 0 && gameState === 'playing') {
      setGameState('gameover');
      playSound('bsod_crash');
    }
  }, [lives, gameState]);

  const startLevel = (index: number) => {
    setLevelIndex(index);
    const rawProcs = LEVELS[index].processes.map(p => ({
      ...p,
      state: 'Listo' as const,
      waitingTime: 0,
      turnaroundTime: 0
    }));
    setQueue(rawProcs.sort(() => Math.random() - 0.5));
    setCpuProcess(null);
    setLives(3);
    setScore(0);
    setIsAnimating(false);
    setErrorId(null);
    setCurrentTime(0);
    setFeedback(null);
    setGameState('playing');
    playSound('select');
  };

  const handleProcessClick = (proc: Process) => {
    if (isAnimating || gameState !== 'playing') return;

    let minValue = Infinity;
    let correctProc = proc;

    queue.forEach(p => {
      const val = p[currentLevel.dataKey] as number;
      if (val < minValue) {
        minValue = val;
        correctProc = p;
      }
    });

    const isCorrect = proc[currentLevel.dataKey] === minValue;

    if (isCorrect) {
      setIsAnimating(true);
      setQueue(prev => prev.filter(p => p.id !== proc.id));
      setCpuProcess(proc);
      setScore(s => s + 10);
      playSound('place');

      // Cálculo de métricas
      const newWait = currentTime - proc.arrival;
      const newTurnaround = newWait + proc.burst;
      const newTime = currentTime + proc.burst;
      setCurrentTime(newTime);

      // Feedback educativo
      let reason = '';
      if (currentLevel.algo === 'FCFS') reason = `llegó primero (t=0)`;
      if (currentLevel.algo === 'SJF') reason = `tiene la ráfaga más corta (${proc.burst}s)`;
      if (currentLevel.algo === 'PRIORITY') reason = `tiene la prioridad más alta (${proc.priority})`;
      
      setFeedback({ text: `¡Correcto! ${proc.name} ${reason}.`, isGood: true });

      setTimeout(() => {
        setCpuProcess(null);
        setIsAnimating(false);
        setFeedback(null);
        
        if (queue.length === 1) {
          if (levelIndex < LEVELS.length - 1) {
            startLevel(levelIndex + 1);
          } else {
            setGameState('won');
            playSound('victory');
          }
        }
      }, 2000); 
    } else {
      setIsAnimating(true);
      setErrorId(proc.id);
      setLives(l => l - 1);
      setCurrentTime(t => t + 2); // Penalización de cambio de contexto
      playSound('error');
      
      setFeedback({ 
        text: `Incorrecto. El algoritmo era ${currentLevel.algo}. Revisa los datos en cian.`, 
        isGood: false 
      });

      setTimeout(() => {
        setErrorId(null);
        setIsAnimating(false);
        setFeedback(null);
      }, 1500);
    }
  };

  // Procesos terminados para mostrar métricas
  const completedProcesses = currentLevel.processes.filter(
    p => !queue.find(q => q.id === p.id) && p.id !== cpuProcess?.id
  );

  return (
    <section className="relative py-16 bg-[#05060a] border-t border-white/5 min-h-[600px] flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `radial-gradient(#22d3ee 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />

      <div className="relative z-10 w-full max-w-5xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex justify-between items-center mb-6 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
              <Cpu className="text-cyan-400" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">OS Kernel Challenge</h2>
              <p className="text-slate-400 text-xs">Estados, Algoritmos y Métricas</p>
            </div>
          </div>
          {gameState === 'playing' && (
            <div className="flex gap-4 items-center">
              <div className="text-sm font-mono text-cyan-300 flex items-center gap-1"><Clock size={14}/> t={currentTime}s</div>
              <div className="flex gap-1">
                {[0,1,2].map(i => (
                  <div key={i} className={`w-3 h-3 rounded-full ${i < lives ? 'bg-red-500' : 'bg-slate-800'}`} />
                ))}
              </div>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <div className="w-full flex flex-col items-center gap-4 animate-fadeIn">
            
            {/* INSTRUCCIÓN */}
            <div className="text-center bg-cyan-950/30 border border-cyan-500/30 px-6 py-2 rounded-2xl w-full max-w-2xl relative">
              <div className="text-cyan-400 font-bold text-sm mb-1">{currentLevel.rule}</div>
              <div className="text-slate-300 text-xs">{currentLevel.desc}</div>
              
              {/* FEEDBACK FLOTANTE */}
              {feedback && (
                <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 px-4 py-2 rounded-lg text-sm font-bold shadow-lg z-50 animate-fadeIn whitespace-nowrap ${feedback.isGood ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                  {feedback.text}
                </div>
              )}
            </div>

            {/* PANEL DE ESTADOS (Nuevo, Listo, Ejecutando) */}
            <div className="w-full flex flex-col md:flex-row items-stretch gap-4">
              
              {/* COLA DE LISTOS */}
              <div className="flex-1 bg-[#0f172a] border border-slate-700 rounded-xl p-3">
                <div className="text-[10px] font-mono text-slate-400 mb-3 flex justify-between">
                  <span>COLA DE LISTOS (READY)</span>
                  <span>{queue.length} procesos</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {queue.map(proc => (
                    <button
                      key={proc.id}
                      onClick={() => handleProcessClick(proc)}
                      className={`group relative flex flex-col items-center justify-center w-24 h-32 rounded-xl border-2 transition-all duration-200 ${
                        errorId === proc.id ? 'bg-red-900 border-red-500 animate-shake' : `${proc.color} border-white/20 hover:-translate-y-2 hover:shadow-xl`
                      }`}
                    >
                      <span className="text-4xl mb-1">{proc.emoji}</span>
                      <span className="text-white font-bold text-xs">{proc.name}</span>
                      
                      <div className="w-full px-1 mt-2 flex flex-col gap-0.5">
                        <div className={`flex justify-between text-[9px] font-mono px-1 py-0.5 rounded ${currentLevel.algo === 'FCFS' ? 'bg-black/50 text-cyan-300 font-bold' : 'text-white/60'}`}>
                          <span>Llegada:</span> <span>{proc.arrival}</span>
                        </div>
                        <div className={`flex justify-between text-[9px] font-mono px-1 py-0.5 rounded ${currentLevel.algo === 'SJF' ? 'bg-black/50 text-cyan-300 font-bold' : 'text-white/60'}`}>
                          <span>Ráfaga:</span> <span>{proc.burst}</span>
                        </div>
                        <div className={`flex justify-between text-[9px] font-mono px-1 py-0.5 rounded ${currentLevel.algo === 'PRIORITY' ? 'bg-black/50 text-cyan-300 font-bold' : 'text-white/60'}`}>
                          <span>Prioridad:</span> <span>{proc.priority}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* CPU */}
              <div className="flex flex-col items-center justify-center gap-2 bg-[#0f172a] border border-slate-700 rounded-xl p-3 w-full md:w-48 shrink-0">
                <div className="text-[10px] font-mono text-slate-400">CPU (EJECUTANDO)</div>
                <div className={`w-24 h-24 rounded-xl border-4 flex flex-col items-center justify-center transition-all duration-500 ${
                  cpuProcess 
                    ? `${cpuProcess.color} border-white shadow-[0_0_30px_rgba(255,255,255,0.2)] scale-105` 
                    : 'bg-slate-900 border-dashed border-slate-700'
                }`}>
                  {cpuProcess ? (
                    <>
                      <span className="text-4xl mb-1 animate-bounce">{cpuProcess.emoji}</span>
                      <span className="text-white font-bold text-xs">{cpuProcess.name}</span>
                    </>
                  ) : (
                    <>
                      <Cpu size={32} className="text-slate-600 mb-1" />
                      <span className="text-slate-500 text-[9px] font-bold">LIBRE</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* MÉTRICAS (Tabla de Terminados) */}
            <div className="w-full bg-[#0f172a] border border-slate-700 rounded-xl p-3">
              <div className="text-[10px] font-mono text-slate-400 mb-2 flex items-center gap-2">
                <BarChart3 size={12} /> MÉTRICAS DEL SISTEMA (Procesos Terminados)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="text-[10px] text-slate-500 uppercase">
                    <tr>
                      <th className="pb-1">Proceso</th>
                      <th className="pb-1">T. Llegada</th>
                      <th className="pb-1">T. Ráfaga</th>
                      <th className="pb-1">T. Espera</th>
                      <th className="pb-1">T. Retorno</th>
                    </tr>
                  </thead>
                  <tbody>
                    {completedProcesses.map(p => (
                      <tr key={p.id} className="border-t border-slate-800">
                        <td className="py-1 flex items-center gap-1"><span>{p.emoji}</span> {p.name}</td>
                        <td className="py-1">{p.arrival}s</td>
                        <td className="py-1">{p.burst}s</td>
                        <td className="py-1 text-yellow-400">{p.waitingTime}s</td>
                        <td className="py-1 text-cyan-400">{p.turnaroundTime}s</td>
                      </tr>
                    ))}
                    {completedProcesses.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-4 text-slate-600 italic">Aún no hay procesos terminados</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-2xl p-10 max-w-lg w-full text-center shadow-2xl">
            <Trophy size={64} className="mx-auto text-cyan-400 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-4">CPU Scheduler Challenge</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              Selecciona el proceso correcto según el algoritmo indicado. Aprenderás cómo afecta el tiempo de espera y el tiempo de retorno.
            </p>
            <button onClick={() => startLevel(0)} className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <Play size={20} /> Comenzar Desafío
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-2xl p-10 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_50px_rgba(34,197,94,0.2)]">
            <CheckCircle2 size={64} className="mx-auto text-green-400 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-2">¡Felicidades, Kernel Master!</h3>
            <p className="text-slate-300 mb-8">Has completado los niveles y entendido las métricas de planificación.</p>
            <button onClick={() => setGameState('idle')} className="w-full py-4 bg-green-500 hover:bg-green-400 text-black font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <RefreshCw size={20} /> Jugar de Nuevo
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="bg-[#0f172a] border-2 border-red-500 rounded-2xl p-10 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_50px_rgba(239,68,68,0.2)]">
            <XCircle size={64} className="mx-auto text-red-500 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-2">Sistema Colapsado</h3>
            <p className="text-slate-300 mb-8">Demasiados errores de planificación. La CPU se ha bloqueado.</p>
            <button onClick={() => startLevel(levelIndex)} className="w-full py-4 bg-red-500 hover:bg-red-400 text-white font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <RefreshCw size={20} /> Reintentar Nivel
            </button>
          </div>
        )}

      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
        .animate-shake { animation: shake 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
      `}</style>
    </section>
  );
}