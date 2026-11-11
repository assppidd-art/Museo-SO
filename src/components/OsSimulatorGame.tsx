import { useState, useEffect, useRef } from 'react';
import { Cpu, Play, RefreshCw, CheckCircle2, MemoryStick, Layers } from 'lucide-react';

/**
 * DOCUMENTACIÓN DE SISTEMAS OPERATIVOS
 * 
 * Este simulador implementa conceptos reales de la teoría de Sistemas Operativos:
 * 1. Gestión de Memoria Contigua: Los procesos ocupan bloques de 1MB.
 * 2. Fragmentación Externa: Quedan huecos inutilizables si no se asigna bien.
 * 3. Compactación (Desfragmentación): Consolida el espacio libre moviendo bloques.
 * 4. Algoritmos de Planificación de CPU:
 *    - FCFS: El primero en llegar a la cola de listos es el primero en ejecutarse.
 *    - SJF: Se ejecuta el proceso con el menor tiempo de ráfaga (Burst).
 *    - Prioridades: Se ejecuta el proceso con el número de prioridad más bajo (mayor prioridad).
 */

interface Process {
  id: string;
  name: string;
  emoji: string;
  size: number; // Memoria en MB
  burst: number; // Tiempo de ráfaga de CPU
  priority: number; // 1 (Alta) a 4 (Baja)
  color: string;
}

interface GameLevel {
  id: number;
  algorithm: 'FCFS' | 'SJF' | 'PRIORITY';
  ramSize: number;
  spawnRate: number; // ms
  totalProcesses: number;
  instruction: string;
  processPool: Process[];
}

const PROCESS_POOL: Record<string, Process> = {
  kernel: { id: 'kernel', name: 'Sistema', emoji: '🚨', size: 2, burst: 3, priority: 1, color: 'bg-red-900 border-red-500' },
  anti: { id: 'anti', name: 'Antivirus', emoji: '🛡️', size: 3, burst: 5, priority: 2, color: 'bg-orange-900 border-orange-500' },
  nav: { id: 'nav', name: 'Navegador', emoji: '🌐', size: 2, burst: 4, priority: 3, color: 'bg-blue-900 border-blue-500' },
  game: { id: 'game', name: 'Juego', emoji: '🎮', size: 4, burst: 8, priority: 4, color: 'bg-slate-800 border-slate-500' },
  music: { id: 'music', name: 'Música', emoji: '🎵', size: 2, burst: 2, priority: 4, color: 'bg-purple-900 border-purple-500' },
};

const LEVELS: GameLevel[] = [
  {
    id: 1,
    algorithm: 'FCFS',
    ramSize: 8,
    spawnRate: 4000,
    totalProcesses: 4,
    instruction: 'FCFS (No Apropiativo): Envía a la CPU el proceso que entró primero a la RAM (busca el #1).',
    processPool: [PROCESS_POOL.nav, PROCESS_POOL.music]
  },
  {
    id: 2,
    algorithm: 'SJF',
    ramSize: 10,
    spawnRate: 3500,
    totalProcesses: 6,
    instruction: 'SJF (Shortest Job First): Envía a la CPU el proceso con el tiempo de ráfaga (Burst) más corto.',
    processPool: [PROCESS_POOL.anti, PROCESS_POOL.nav, PROCESS_POOL.game]
  },
  {
    id: 3,
    algorithm: 'PRIORITY',
    ramSize: 12,
    spawnRate: 3000,
    totalProcesses: 8,
    instruction: 'Prioridades: Envía a la CPU el proceso con mayor prioridad (número más bajo).',
    processPool: [PROCESS_POOL.kernel, PROCESS_POOL.anti, PROCESS_POOL.game, PROCESS_POOL.music]
  }
];

export default function OsSimulatorGame() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover' | 'won'>('idle');
  const [levelIndex, setLevelIndex] = useState(0);
  
  const [incomingQueue, setIncomingQueue] = useState<Process[]>([]);
  const [ram, setRam] = useState<(string | null)[]>([]);
  const [readyQueue, setReadyQueue] = useState<Process[]>([]);
  const [cpuProcess, setCpuProcess] = useState<Process | null>(null);
  
  const [selectedIncoming, setSelectedIncoming] = useState<Process | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  
  const [lives, setLives] = useState(3);
  const [errorShake, setErrorShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // NUEVO: Estado para el contador de completados (para que actualice la UI)
  const [completedCount, setCompletedCount] = useState(0);

  const currentLevel = LEVELS[levelIndex];
  
  const nextId = useRef(0);
  const spawnedCount = useRef(0);
  const isCpuBusy = useRef(false);
  const isGameOver = useRef(false);
  const cpuTimeout = useRef<NodeJS.Timeout | null>(null);
  const spawnTimeout = useRef<NodeJS.Timeout | null>(null);
  const incomingQueueRef = useRef<Process[]>([]);

  // Mantener la ref actualizada para el generador
  useEffect(() => {
    incomingQueueRef.current = incomingQueue;
  }, [incomingQueue]);

  const playSound = (sound: string) => {
    try {
      const audio = new Audio(`/${sound}.mp3`);
      audio.volume = 0.4;
      audio.play().catch(() => {}); 
    } catch (e) {}
  };

  const startLevel = (index: number) => {
    if (cpuTimeout.current) clearTimeout(cpuTimeout.current);
    if (spawnTimeout.current) clearTimeout(spawnTimeout.current);
    
    setLevelIndex(index);
    setRam(Array(LEVELS[index].ramSize).fill(null));
    setIncomingQueue([]);
    setReadyQueue([]);
    setCpuProcess(null);
    setSelectedIncoming(null);
    setLives(3);
    setErrorMsg(null);
    setCompletedCount(0); // Reiniciar contador
    setGameState('playing');
    
    nextId.current = 0;
    spawnedCount.current = 0;
    isCpuBusy.current = false;
    isGameOver.current = false;
    incomingQueueRef.current = [];
  };

  const triggerError = (msg: string) => {
    if (isGameOver.current) return;
    
    setErrorMsg(msg);
    setErrorShake(true);
    playSound('error');
    setTimeout(() => setErrorShake(false), 500);
    setTimeout(() => setErrorMsg(null), 3000);
    
    setLives(prev => {
      const newLives = prev - 1;
      if (newLives <= 0) {
        isGameOver.current = true;
        setGameState('gameover');
        playSound('bsod_crash');
      }
      return newLives;
    });
  };

  // --- GENERADOR DE PROCESOS (SISTEMA DE LLEGADA) ---
  useEffect(() => {
    if (gameState !== 'playing') return;

    const spawnProcess = () => {
      if (isGameOver.current || spawnedCount.current >= currentLevel.totalProcesses) return;

      // Si la cola está llena, el sistema espera (no penaliza al usuario)
      if (incomingQueueRef.current.length >= 4) {
        spawnTimeout.current = setTimeout(spawnProcess, 1000);
        return;
      }

      const random = currentLevel.processPool[Math.floor(Math.random() * currentLevel.processPool.length)];
      const newProc = { ...random, id: `${random.id}-${nextId.current}` };
      nextId.current += 1;
      spawnedCount.current += 1;
      
      setIncomingQueue(prev => [...prev, newProc]);
      playSound('select');

      spawnTimeout.current = setTimeout(spawnProcess, currentLevel.spawnRate);
    };

    spawnTimeout.current = setTimeout(spawnProcess, currentLevel.spawnRate);

    return () => {
      if (spawnTimeout.current) clearTimeout(spawnTimeout.current);
    };
  }, [gameState, currentLevel]);

  // --- ASIGNACIÓN DE MEMORIA RAM ---
  const handleRamClick = (index: number) => {
    if (!selectedIncoming || gameState !== 'playing' || isGameOver.current) return;

    let canFit = true;
    for (let i = 0; i < selectedIncoming.size; i++) {
      if (index + i >= ram.length || ram[index + i] !== null) {
        canFit = false; break;
      }
    }

    if (canFit) {
      const newRam = [...ram];
      for (let i = 0; i < selectedIncoming.size; i++) newRam[index + i] = selectedIncoming.id;
      
      setRam(newRam);
      setIncomingQueue(incomingQueue.filter(p => p.id !== selectedIncoming.id));
      setReadyQueue([...readyQueue, selectedIncoming]);
      setSelectedIncoming(null);
      setHoverIndex(null);
      playSound('place');
    } else {
      triggerError("Espacio insuficiente o fragmentado en la RAM. Considera desfragmentar.");
    }
  };

  // --- EJECUCIÓN EN CPU (ALGORITMOS) ---
  const handleReadyProcessClick = (proc: Process) => {
    if (isCpuBusy.current || gameState !== 'playing' || isGameOver.current) return;

    let isCorrect = false;
    if (currentLevel.algorithm === 'FCFS') {
      isCorrect = readyQueue[0].id === proc.id;
    } else if (currentLevel.algorithm === 'SJF') {
      const minBurst = Math.min(...readyQueue.map(p => p.burst));
      isCorrect = proc.burst === minBurst;
    } else if (currentLevel.algorithm === 'PRIORITY') {
      const minPriority = Math.min(...readyQueue.map(p => p.priority));
      isCorrect = proc.priority === minPriority;
    }

    if (isCorrect) {
      isCpuBusy.current = true;
      setCpuProcess(proc);
      setReadyQueue(readyQueue.filter(p => p.id !== proc.id));
      playSound('select');

      cpuTimeout.current = setTimeout(() => {
        if (isGameOver.current) return;
        
        setCpuProcess(null);
        setRam(prev => prev.map(block => block === proc.id ? null : block));
        playSound('place');
        
        setCompletedCount(prev => {
          const newCount = prev + 1;
          // VALIDAR VICTORIA INMEDIATAMENTE
          if (newCount >= currentLevel.totalProcesses) {
            setGameState('won');
            playSound('victory');
          }
          return newCount;
        });
        
        isCpuBusy.current = false;
      }, 2000);
    } else {
      triggerError(`Incorrecto. El algoritmo es ${currentLevel.algorithm}. Revisa las reglas.`);
    }
  };

  // --- DESFRAGMENTACIÓN (COMPACTACIÓN) ---
  const handleDefragment = () => {
    if (gameState !== 'playing' || isGameOver.current || selectedIncoming) return;
    
    const occupied = ram.filter(b => b !== null);
    const newRam = [...occupied, ...Array(ram.length - occupied.length).fill(null)];
    setRam(newRam);
    playSound('place');
  };

  const getBlockClass = (index: number) => {
    const blockId = ram[index];
    const proc = blockId ? Object.values(PROCESS_POOL).find(p => blockId.startsWith(p.id)) : null;
    
    if (proc) return `${proc.color} border-2 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]`;

    if (selectedIncoming && hoverIndex !== null) {
      let fits = true;
      for (let i = 0; i < selectedIncoming.size; i++) {
        if (hoverIndex + i >= ram.length || ram[hoverIndex + i] !== null) {
          fits = false; break;
        }
      }
      
      if (index >= hoverIndex && index < hoverIndex + selectedIncoming.size) {
        return fits ? 'bg-green-500/40 border-green-400 border-dashed' : 'bg-red-500/40 border-red-400 border-dashed';
      }
    }
    return 'bg-slate-800 border-slate-600';
  };

  return (
    <section className={`relative py-24 bg-[#05060a] border-t border-white/5 min-h-[700px] flex flex-col items-center justify-center font-sans overflow-hidden ${errorShake ? 'animate-shake' : ''}`}>
      
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `radial-gradient(#22d3ee 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />

      <div className="relative z-10 w-full max-w-5xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 border-b border-white/10 pb-4 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
              <Layers className="text-cyan-400" size={32} /> Kernel Unified Simulator
            </h2>
            <p className="text-slate-400 text-sm mt-1">Memoria + Planificación de CPU</p>
          </div>
          <div className="text-left sm:text-right w-full sm:w-auto flex justify-between sm:block">
            <div>
              <span className="text-cyan-400 font-bold font-mono text-lg">{currentLevel.algorithm}</span>
              <p className="text-xs text-slate-400">Algoritmo Activo</p>
            </div>
            {gameState === 'playing' && (
              <div className="flex gap-1 mt-1 justify-end">
                {[0,1,2].map(i => (
                  <div key={i} className={`w-4 h-4 rounded-full border-2 ${i < lives ? 'bg-red-500 border-red-400 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-slate-800 border-slate-600'}`} />
                ))}
              </div>
            )}
          </div>
        </div>

        {gameState === 'playing' && (
          <div className="w-full flex flex-col gap-4 animate-fadeIn relative">
            
            {errorMsg && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-red-600 text-white font-bold px-6 py-3 rounded-lg shadow-2xl animate-fadeIn border-2 border-white text-center w-max max-w-md">
                {errorMsg}
              </div>
            )}

            <div className="bg-cyan-950/30 border border-cyan-500/30 p-2 rounded-lg text-center text-cyan-300 text-sm font-medium">
              {currentLevel.instruction}
            </div>

            {/* CPU */}
            <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4 flex items-center justify-center gap-6 shadow-lg relative">
              <div className="absolute top-2 right-2 text-xs font-mono text-slate-500">
                Completados: {completedCount} / {currentLevel.totalProcesses}
              </div>
              <div className={`w-28 h-28 rounded-lg border-2 flex flex-col items-center justify-center transition-all duration-300 ${cpuProcess ? 'bg-cyan-900 border-cyan-400 shadow-[0_0_30px_rgba(34,211,238,0.4)] scale-105' : 'bg-slate-800 border-dashed border-slate-600'}`}>
                {cpuProcess ? (
                  <>
                    <span className="text-4xl mb-1 animate-bounce">{cpuProcess.emoji}</span>
                    <span className="text-xs text-white font-bold">{cpuProcess.name}</span>
                    <span className="text-[9px] text-cyan-300 animate-pulse mt-1">Ejecutando...</span>
                  </>
                ) : (
                  <>
                    <Cpu size={32} className="text-slate-500 mb-1" />
                    <span className="text-[10px] text-slate-500 font-bold">CPU LIBRE</span>
                  </>
                )}
              </div>
            </div>

            {/* RAM */}
            <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4 shadow-xl">
              <div className="flex justify-between text-xs font-mono text-slate-400 mb-2">
                <span>MEMORIA RAM ({currentLevel.ramSize} MB)</span>
              </div>

              <div className="flex gap-1 h-16 mb-4">
                {ram.map((blockId, index) => {
                  const proc = blockId ? Object.values(PROCESS_POOL).find(p => blockId.startsWith(p.id)) : null;
                  return (
                    <div key={index} 
                      onMouseEnter={() => setHoverIndex(index)}
                      onMouseLeave={() => setHoverIndex(null)}
                      onClick={() => handleRamClick(index)}
                      className={`flex-1 rounded border transition-all duration-150 cursor-crosshair flex items-center justify-center ${getBlockClass(index)}`}
                    >
                      {proc && <span className="text-xl pointer-events-none">{proc.emoji}</span>}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center mb-2">
                 <button onClick={handleDefragment} disabled={!!selectedIncoming} className="text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg border border-slate-600 flex items-center gap-2 disabled:opacity-50">
                   <RefreshCw size={14} /> Desfragmentar RAM
                 </button>
                 <span className="text-xs text-slate-500 italic">La compactación mueve bloques para unificar espacio libre.</span>
              </div>

              <div className="flex gap-2 min-h-[64px] bg-black/40 p-2 rounded-lg border border-slate-700/50">
                <span className="text-[10px] text-slate-500 self-center rotate-180 font-bold" style={{ writingMode: 'vertical-rl' }}>READY QUEUE</span>
                {readyQueue.length === 0 && <span className="text-xs text-slate-600 self-center italic">No hay procesos esperando CPU.</span>}
                {readyQueue.map((proc, idx) => (
                  <button key={proc.id} onClick={() => handleReadyProcessClick(proc)}
                    className={`flex flex-col items-center justify-center w-16 h-16 rounded border-2 ${proc.color} hover:ring-2 hover:ring-white transition-all active:scale-95 relative`}
                  >
                    <span className="absolute top-0.5 left-1 text-[9px] text-white/50 bg-black/40 px-1 rounded">#{idx + 1}</span>
                    <span className="text-2xl">{proc.emoji}</span>
                    <span className="text-[9px] text-white font-bold">B: {proc.burst} | P: {proc.priority}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* INCOMING QUEUE */}
            <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4">
              <div className="text-xs font-mono text-slate-400 mb-2 flex justify-between">
                <span>INCOMING QUEUE (Selecciona uno y haz clic en RAM)</span>
                <span className={incomingQueue.length >= 4 ? 'text-red-400 font-bold' : ''}>Capacidad: {incomingQueue.length}/4</span>
              </div>
              <div className="flex gap-2 min-h-[80px] overflow-x-auto">
                {incomingQueue.length === 0 && <span className="text-xs text-slate-600 self-center italic">Esperando nuevos procesos...</span>}
                {incomingQueue.map(proc => (
                  <button key={proc.id} onClick={() => setSelectedIncoming(proc)}
                    className={`flex flex-col items-center justify-center min-w-[80px] h-20 rounded-lg border-2 transition-all ${
                      selectedIncoming?.id === proc.id ? 'border-cyan-400 bg-cyan-900/30 -translate-y-1 ring-2 ring-cyan-400/50' : 'border-slate-600 bg-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <span className="text-2xl mb-1">{proc.emoji}</span>
                    <span className="text-[10px] text-white font-bold">{proc.name}</span>
                    <span className="text-[9px] text-cyan-300">{proc.size} MB</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-2xl p-10 max-w-lg w-full text-center shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <MemoryStick size={64} className="mx-auto text-cyan-400 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-4">El Desafío del Kernel</h3>
            <p className="text-slate-400 mb-8 text-sm leading-relaxed">
              Asigna memoria en la RAM y envía el proceso correcto a la CPU según el algoritmo indicado.
              <br/><br/>
              <span className="text-red-400 font-bold">Tienes 3 vidas.</span> Cuidado con la fragmentación.
            </p>
            <button onClick={() => startLevel(0)} className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <Play size={20} /> Iniciar Simulación
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-2xl p-10 max-w-lg w-full text-center animate-fadeIn">
            <CheckCircle2 size={64} className="mx-auto text-green-400 mb-6" />
            <h3 className="text-2xl font-bold text-white mb-2">¡Kernel Master!</h3>
            <p className="text-slate-300 mb-8">Has procesado los {currentLevel.totalProcesses} procesos y dominado el planificador.</p>
            <button onClick={() => levelIndex < LEVELS.length - 1 ? startLevel(levelIndex + 1) : setGameState('idle')} className="w-full py-4 bg-green-500 hover:bg-green-400 text-black font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              {levelIndex < LEVELS.length - 1 ? 'Siguiente Nivel' : <><RefreshCw size={20} /> Jugar de Nuevo</>}
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="absolute inset-0 z-50 bg-[#0000AA] text-white font-mono p-8 flex flex-col items-center justify-center animate-fadeIn">
            <div className="max-w-2xl w-full">
              <h1 className="text-4xl font-bold mb-6 bg-gray-300 text-[#0000AA] inline-block px-2">Windows</h1>
              <p className="text-lg mb-4">Se ha detectado un problema y Windows se ha apagado para evitar daños en el equipo.</p>
              <p className="mb-4 font-bold text-yellow-300">KERNEL_DATA_INPAGE_ERROR</p>
              <p className="mb-8">El planificador falló repetidamente o la memoria se fragmentó demasiado.</p>
              <button onClick={() => startLevel(levelIndex)} className="px-6 py-2 bg-gray-300 text-[#0000AA] font-bold border-2 border-white hover:bg-white transition-colors">
                Reintentar Nivel
              </button>
            </div>
          </div>
        )}

      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .animate-shake { animation: shake 0.4s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
      `}</style>
    </section>
  );
}