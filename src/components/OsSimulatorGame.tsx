import { useState, useEffect, useRef } from 'react';
import { Cpu, Play, RefreshCw, CheckCircle2, MemoryStick, Layers, Activity, Lock, Unlock } from 'lucide-react';

type Algo = 'FCFS' | 'SJF' | 'RR' | 'PRIORITY' | 'MLQ';
type ProcessState = 'Nuevo' | 'Listo' | 'Ejecutando' | 'Bloqueado' | 'Terminado';

interface Process {
  id: string;
  name: string;
  emoji: string;
  size: number; // Memoria en MB
  burst: number; // Tiempo total
  remaining: number; // Tiempo restante
  priority: number; // 1 (Alta) a 4 (Baja)
  state: ProcessState;
  pc: string;
  registers: string;
  ioRequested: boolean;
  needsMutex: boolean;
  color: string;
}

const PROCESS_POOL = [
  { name: 'Editor', emoji: '📝', size: 4, burst: 6, priority: 2, color: 'bg-blue-900 border-blue-500' },
  { name: 'Música', emoji: '🎵', size: 2, burst: 3, priority: 1, color: 'bg-purple-900 border-purple-500' },
  { name: 'Descarga', emoji: '⬇️', size: 8, burst: 10, priority: 3, color: 'bg-slate-800 border-slate-500' },
  { name: 'Sistema', emoji: '🚨', size: 2, burst: 2, priority: 1, color: 'bg-red-900 border-red-500' },
  { name: 'Juego', emoji: '🎮', size: 6, burst: 8, priority: 4, color: 'bg-green-900 border-green-500' },
];

const RAM_SIZE = 12; // Memoria RAM

export default function OsSimulatorGame() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won'>('idle');
  const [algo, setAlgo] = useState<Algo>('FCFS');
  const [quantum, setQuantum] = useState(0);
  const [mutexLocked, setMutexLocked] = useState(false);
  
  // Estados del juego
  const [incomingQueue, setIncomingQueue] = useState<Process[]>([]); // Nuevos
  const [ram, setRam] = useState<(string | null)[]>(Array(RAM_SIZE).fill(null)); // Bloques de RAM
  const [readyQueue, setReadyQueue] = useState<Process[]>([]); // Listos
  const [cpuProcess, setCpuProcess] = useState<Process | null>(null); // Ejecutando
  const [blockedQueue, setBlockedQueue] = useState<Process[]>([]); // Bloqueados
  const [completedCount, setCompletedCount] = useState(0); // Terminados
  
  const [selectedIncoming, setSelectedIncoming] = useState<Process | null>(null);
  const [selectedProcId, setSelectedProcId] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  
  // Temporizadores y control
  const nextId = useRef(0);
  const spawnedCount = useRef(0);
  const isCpuBusy = useRef(false);
  const tickInterval = useRef<NodeJS.Timeout | null>(null);
  const spawnTimeout = useRef<NodeJS.Timeout | null>(null);
  const incomingQueueRef = useRef<Process[]>([]);

  useEffect(() => {
    incomingQueueRef.current = incomingQueue;
  }, [incomingQueue]);

  const playSound = (sound: string) => {
    try {
      const audio = new Audio(`/${sound}.mp3`);
      audio.volume = 0.3;
      audio.play().catch(() => {}); 
    } catch (e) {}
  };

  const startGame = () => {
    if (tickInterval.current) clearInterval(tickInterval.current);
    if (spawnTimeout.current) clearTimeout(spawnTimeout.current);
    
    setIncomingQueue([]);
    setRam(Array(RAM_SIZE).fill(null));
    setReadyQueue([]);
    setCpuProcess(null);
    setBlockedQueue([]);
    setCompletedCount(0);
    setSelectedIncoming(null);
    setSelectedProcId(null);
    setAlgo('FCFS');
    setMutexLocked(false);
    setGameState('playing');
    
    nextId.current = 0;
    spawnedCount.current = 0;
    isCpuBusy.current = false;
    incomingQueueRef.current = [];
    playSound('select');
  };

  // --- GENERADOR DE PROCESOS ---
  useEffect(() => {
    if (gameState !== 'playing') return;

    const spawnProcess = () => {
      if (spawnedCount.current >= 6 || incomingQueueRef.current.length >= 3) {
        spawnTimeout.current = setTimeout(spawnProcess, 2000);
        return;
      }

      const template = PROCESS_POOL[Math.floor(Math.random() * PROCESS_POOL.length)];
      const newProc: Process = {
        ...template,
        id: `${template.name}-${nextId.current++}`,
        remaining: template.burst,
        state: 'Nuevo',
        pc: `0x${Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0')}`,
        registers: '[AX, BX, CX, DX]',
        ioRequested: false,
        needsMutex: Math.random() > 0.7,
      };
      
      spawnedCount.current += 1;
      setIncomingQueue(prev => [...prev, newProc]);
      playSound('select');

      spawnTimeout.current = setTimeout(spawnProcess, 4000);
    };

    spawnTimeout.current = setTimeout(spawnProcess, 1000);

    return () => {
      if (spawnTimeout.current) clearTimeout(spawnTimeout.current);
    };
  }, [gameState]);

  // --- TICK DEL RELOJ (1 SEGUNDO) ---
  useEffect(() => {
    if (gameState !== 'playing') return;

    const tick = setInterval(() => {
      // 1. Lógica de CPU y Planificador
      setCpuProcess(currentCpu => {
        let nextCpu = currentCpu;

        if (nextCpu) {
          // Lógica de quantum para RR
          if (algo === 'RR' && quantum >= 2) {
            setReadyQueue(prev => [...prev, { ...nextCpu!, state: 'Listo' }]);
            nextCpu = null;
            setQuantum(0);
          } 
          // Pide E/S
          else if (nextCpu.remaining <= 3 && !nextCpu.ioRequested && Math.random() > 0.5) {
            setBlockedQueue(prev => [...prev, { ...nextCpu!, state: 'Bloqueado', ioRequested: true }]);
            nextCpu = null;
            playSound('error');
          }
          // Termina
          else if (nextCpu.remaining <= 1) {
            setRam(prev => prev.map(block => block === nextCpu!.id ? null : block));
            setCompletedCount(c => c + 1);
            nextCpu = null;
            playSound('victory');
          } 
          // Sigue ejecutando
          else {
            nextCpu = { ...nextCpu, remaining: nextCpu.remaining - 1 };
            setQuantum(q => q + 1);
          }
        }

        // Planificador: Si la CPU está libre, elegir de ReadyQueue
        if (!nextCpu) {
          setReadyQueue(currentReady => {
            if (currentReady.length === 0) return currentReady;

            let selected: Process | undefined;
            if (algo === 'FCFS') selected = currentReady[0];
            else if (algo === 'SJF') selected = currentReady.reduce((min, p) => p.burst < min.burst ? p : min, currentReady[0]);
            else if (algo === 'PRIORITY' || algo === 'MLQ') selected = currentReady.reduce((min, p) => p.priority < min.priority ? p : min, currentReady[0]);
            else if (algo === 'RR') { selected = currentReady[0]; setQuantum(0); }

            if (selected) {
              nextCpu = { ...selected, state: 'Ejecutando' };
              isCpuBusy.current = true;
              return currentReady.filter(p => p.id !== selected!.id);
            }
            return currentReady;
          });
        }

        return nextCpu;
      });

      // 2. Desbloquear procesos de la cola de Bloqueados (simular fin de E/S o Mutex)
      setBlockedQueue(prev => {
        const next = [...prev];
        const stillBlocked: Process[] = [];
        
        next.forEach(p => {
          if (p.needsMutex && !mutexLocked) {
            setReadyQueue(r => [...r, { ...p, state: 'Listo', needsMutex: false }]);
            playSound('place');
          } else if (p.ioRequested && Math.random() > 0.6) {
            setReadyQueue(r => [...r, { ...p, state: 'Listo', ioRequested: false }]);
            playSound('place');
          } else {
            stillBlocked.push(p);
          }
        });
        return stillBlocked;
      });
    }, 1000);

    return () => clearInterval(tick);
  }, [gameState, algo, mutexLocked, quantum]);

  // --- ASIGNACIÓN DE MEMORIA RAM ---
  const handleRamClick = (index: number) => {
    if (!selectedIncoming || gameState !== 'playing') return;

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
      setReadyQueue([...readyQueue, { ...selectedIncoming, state: 'Listo' }]);
      setSelectedIncoming(null);
      setHoverIndex(null);
      playSound('place');
    } else {
      playSound('error');
    }
  };

  // --- DESFRAGMENTAR ---
  const handleDefragment = () => {
    if (gameState !== 'playing' || selectedIncoming) return;
    const occupied = ram.filter(b => b !== null);
    const newRam = [...occupied, ...Array(ram.length - occupied.length).fill(null)];
    setRam(newRam);
    playSound('place');
  };

  const getBlockClass = (index: number) => {
    const blockId = ram[index];
    const proc = blockId ? PROCESS_POOL.find(p => blockId.startsWith(p.name)) : null;
    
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

  const selectedProc = 
    incomingQueue.find(p => p.id === selectedProcId) ||
    readyQueue.find(p => p.id === selectedProcId) ||
    blockedQueue.find(p => p.id === selectedProcId) ||
    (cpuProcess?.id === selectedProcId ? cpuProcess : null);

  return (
    <section className="relative py-12 bg-[#05060a] border-t border-white/5 min-h-[600px] flex flex-col items-center justify-center font-sans overflow-hidden">
      
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `radial-gradient(#22d3ee 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />

      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col items-center">
        
        {/* HEADER Y CONTROLES */}
        <div className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-center mb-4 border-b border-white/10 pb-4 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Layers className="text-cyan-400" size={24} /> OS State & Scheduler Simulator
            </h2>
            <p className="text-slate-400 text-xs mt-1">Gestión de Memoria + Estados + PCB</p>
          </div>
          
          {gameState === 'playing' && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-900 border border-slate-700 p-2 rounded-lg">
              <span className="text-xs text-slate-400 font-bold mr-1">Algoritmo:</span>
              {['FCFS', 'SJF', 'RR', 'PRIORITY', 'MLQ'].map(a => (
                <button
                  key={a}
                  onClick={() => setAlgo(a as Algo)}
                  className={`px-2 py-1 text-xs font-bold rounded ${algo === a ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                >
                  {a}
                </button>
              ))}
              
              <div className="w-px h-6 bg-slate-700 mx-2"></div>
              
              <button 
                onClick={() => setMutexLocked(!mutexLocked)}
                className={`flex items-center gap-1 px-2 py-1 text-xs font-bold rounded ${mutexLocked ? 'bg-red-500/20 text-red-400 border border-red-500' : 'bg-green-500/20 text-green-400 border border-green-500'}`}
              >
                {mutexLocked ? <Lock size={12}/> : <Unlock size={12}/>} Mutex
              </button>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* COLUMNA IZQUIERDA: RAM, CPU, COLAS */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              
              {/* CPU */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3 flex items-center gap-4 shadow-lg">
                <div className="w-16 h-16 bg-cyan-900 rounded-lg flex flex-col items-center justify-center border border-cyan-400 shrink-0">
                  <Cpu size={24} className="text-cyan-400 mb-1" />
                  <span className="text-[9px] text-cyan-400 font-bold">CPU</span>
                </div>
                <div className="flex-1 flex gap-2 overflow-x-auto">
                  {cpuProcess ? (
                    <div onClick={() => setSelectedProcId(cpuProcess.id)} className={`p-2 rounded-lg border-2 ${cpuProcess.color} w-32 cursor-pointer hover:ring-2 ring-white`}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xl">{cpuProcess.emoji}</span>
                        <span className="text-[10px] bg-black/40 px-1 rounded text-white">{cpuProcess.remaining}s</span>
                      </div>
                      <div className="text-xs text-white font-bold truncate">{cpuProcess.name}</div>
                      <div className="w-full bg-black/50 h-1.5 rounded mt-1 overflow-hidden">
                        <div className="bg-cyan-400 h-full" style={{ width: `${(1 - cpuProcess.remaining / cpuProcess.burst) * 100}%` }}></div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-500 text-xs italic border border-dashed border-slate-700 rounded-lg">CPU Libre</div>
                  )}
                </div>
              </div>

              {/* RAM */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3 shadow-xl">
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                  <span>RAM ({RAM_SIZE} MB)</span>
                </div>

                <div className="flex gap-0.5 h-10 mb-2">
                  {ram.map((blockId, index) => {
                    const proc = blockId ? PROCESS_POOL.find(p => blockId.startsWith(p.name)) : null;
                    return (
                      <div key={index} 
                        onMouseEnter={() => setHoverIndex(index)}
                        onMouseLeave={() => setHoverIndex(null)}
                        onClick={() => handleRamClick(index)}
                        className={`flex-1 rounded-sm border transition-all duration-150 cursor-crosshair flex items-center justify-center ${getBlockClass(index)}`}
                      >
                        {proc && <span className="text-sm pointer-events-none">{proc.emoji}</span>}
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center mb-2">
                  <button onClick={handleDefragment} disabled={!!selectedIncoming} className="text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded border border-slate-600 flex items-center gap-1 disabled:opacity-50">
                    <RefreshCw size={10} /> Desfragmentar
                  </button>
                </div>

                {/* READY QUEUE */}
                <div className="flex gap-1.5 min-h-[48px] bg-black/40 p-1.5 rounded-lg border border-slate-700/50">
                  <span className="text-[8px] text-slate-500 self-center rotate-180 font-bold" style={{ writingMode: 'vertical-rl' }}>READY</span>
                  {readyQueue.length === 0 && <span className="text-[10px] text-slate-600 self-center italic">No hay procesos.</span>}
                  {readyQueue.map((proc, idx) => (
                    <button key={proc.id} onClick={() => setSelectedProcId(proc.id)}
                      className={`flex flex-col items-center justify-center w-12 h-12 rounded border-2 ${proc.color} hover:ring-2 hover:ring-white transition-all relative`}
                    >
                      <span className="absolute top-0 left-0.5 text-[8px] text-white/50 bg-black/40 px-1 rounded-br">#{idx + 1}</span>
                      <span className="text-lg">{proc.emoji}</span>
                      <span className="text-[7px] text-white font-bold">B:{proc.burst} P:{proc.priority}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* BLOQUEADOS */}
              <div className="bg-[#0f172a] border border-yellow-700/50 rounded-xl p-3">
                <div className="text-[10px] font-mono text-yellow-500 mb-1">BLOQUEADOS (I/O / Mutex)</div>
                <div className="flex gap-2 min-h-[40px] overflow-x-auto">
                  {blockedQueue.length === 0 && <span className="text-[10px] text-slate-600 self-center italic">Ninguno</span>}
                  {blockedQueue.map(p => (
                    <div key={p.id} onClick={() => setSelectedProcId(p.id)} className="p-1.5 rounded border border-yellow-600 bg-yellow-900/20 w-16 flex flex-col items-center cursor-pointer">
                      <span className="text-lg">{p.emoji}</span>
                      <span className="text-[8px] text-yellow-200 text-center leading-tight mt-1">{p.needsMutex ? 'Mutex' : 'I/O'}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* INCOMING QUEUE */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3">
                <div className="text-[10px] font-mono text-slate-400 mb-1">ENTRADA (Nuevos)</div>
                <div className="flex gap-2 min-h-[60px] overflow-x-auto">
                  {incomingQueue.length === 0 && <span className="text-[10px] text-slate-600 self-center italic">Esperando...</span>}
                  {incomingQueue.map(proc => (
                    <button key={proc.id} onClick={() => setSelectedIncoming(proc)}
                      className={`flex flex-col items-center justify-center min-w-[60px] h-14 rounded-lg border-2 transition-all ${
                        selectedIncoming?.id === proc.id ? 'border-cyan-400 bg-cyan-900/30 -translate-y-1' : 'border-slate-600 bg-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-lg mb-0.5">{proc.emoji}</span>
                      <span className="text-[8px] text-white font-bold">{proc.name}</span>
                      <span className="text-[8px] text-cyan-300">{proc.size}MB</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: PCB */}
            <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4 shadow-xl">
              <div className="flex items-center gap-2 text-sm font-bold text-white mb-4 border-b border-slate-700 pb-2">
                <Activity size={16} className="text-cyan-400"/> PCB (Process Control Block)
              </div>
              
              {selectedProc ? (
                <div className="font-mono text-xs space-y-3">
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Proceso:</span>
                    <span className="text-white font-bold">{selectedProc.name} {selectedProc.emoji}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">PID:</span>
                    <span className="text-cyan-300">{selectedProc.id}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Estado:</span>
                    <span className={`px-1.5 rounded font-bold ${
                      selectedProc.state === 'Ejecutando' ? 'bg-green-500/20 text-green-400' :
                      selectedProc.state === 'Listo' ? 'bg-blue-500/20 text-blue-400' :
                      selectedProc.state === 'Bloqueado' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-slate-800 text-slate-400'
                    }`}>{selectedProc.state}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">PC:</span>
                    <span className="text-purple-300">{selectedProc.pc}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Prioridad:</span>
                    <span className="text-orange-300">{selectedProc.priority}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Registros:</span>
                    <span className="text-slate-300">{selectedProc.registers}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-1">
                    <span className="text-slate-400">Memoria:</span>
                    <span className="text-white">{selectedProc.size} MB</span>
                  </div>
                  
                  <div className="pt-2">
                    <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                      <span>Uso de Memoria</span>
                      <span>{(selectedProc.size / RAM_SIZE) * 100}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded">
                      <div className="bg-cyan-500 h-full rounded" style={{ width: `${(selectedProc.size / RAM_SIZE) * 100}%` }}></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center text-slate-500 text-xs text-center border-2 border-dashed border-slate-800 rounded-lg">
                  Selecciona un proceso para ver su PCB
                </div>
              )}
            </div>

          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-2xl p-8 max-w-md w-full text-center shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <MemoryStick size={48} className="mx-auto text-cyan-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Simulador Completo de SO</h3>
            <p className="text-slate-400 mb-6 text-xs leading-relaxed">
              Asigna memoria manualmente, observa los estados y revisa el PCB. Prueba los 5 algoritmos.
            </p>
            <button onClick={startGame} className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2">
              <Play size={16} /> Iniciar Simulación
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-2xl p-8 max-w-md w-full text-center animate-fadeIn">
            <CheckCircle2 size={48} className="mx-auto text-green-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">¡Simulación Completada!</h3>
            <p className="text-slate-300 mb-6 text-xs">Has procesado todos los procesos.</p>
            <button onClick={() => setGameState('idle')} className="w-full py-3 bg-green-500 hover:bg-green-400 text-black font-bold text-sm rounded-xl transition-all">
              Volver a Jugar
            </button>
          </div>
        )}

      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
      `}</style>
    </section>
  );
}