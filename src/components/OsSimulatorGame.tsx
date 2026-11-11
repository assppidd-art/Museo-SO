import { useState, useEffect, useRef } from 'react';
import { Cpu, Play, RefreshCw, CheckCircle2, MemoryStick, Layers, Activity, Lock, Unlock } from 'lucide-react';

type Algo = 'FCFS' | 'SJF' | 'PRIORITY';
type ProcessState = 'Nuevo' | 'Listo' | 'Ejecutando' | 'Bloqueado' | 'Terminado';

interface Process {
  id: string;
  name: string;
  emoji: string;
  size: number;
  burst: number;
  priority: number;
  state: ProcessState;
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

const RAM_SIZE = 12;
const TOTAL_PROCESSES = 6;

export default function OsSimulatorGame() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won'>('idle');
  const [algo, setAlgo] = useState<Algo>('FCFS');
  const [mutexLocked, setMutexLocked] = useState(false);
  
  // Colas y estados
  const [incoming, setIncoming] = useState<Process[]>([]);
  const [ram, setRam] = useState<(string | null)[]>(Array(RAM_SIZE).fill(null));
  const [ready, setReady] = useState<Process[]>([]);
  const [cpu, setCpu] = useState<Process | null>(null);
  const [blocked, setBlocked] = useState<Process[]>([]);
  const [completed, setCompleted] = useState<Process[]>([]);
  
  // Interacción
  const [selectedIncoming, setSelectedIncoming] = useState<Process | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  
  const nextId = useRef(0);
  const spawnedCount = useRef(0);
  const isCpuBusy = useRef(false);
  const spawnTimeout = useRef<NodeJS.Timeout | null>(null);
  const cpuTimeout = useRef<NodeJS.Timeout | null>(null);

  const playSound = (sound: string) => {
    try { new Audio(`/${sound}.mp3`).play().catch(() => {}); } catch (e) {}
  };

  const startGame = () => {
    if (spawnTimeout.current) clearTimeout(spawnTimeout.current);
    if (cpuTimeout.current) clearTimeout(cpuTimeout.current);
    
    setIncoming([]);
    setRam(Array(RAM_SIZE).fill(null));
    setReady([]);
    setCpu(null);
    setBlocked([]);
    setCompleted([]);
    setSelectedIncoming(null);
    setSelectedId(null);
    setAlgo('FCFS');
    setMutexLocked(false);
    setGameState('playing');
    
    nextId.current = 0;
    spawnedCount.current = 0;
    isCpuBusy.current = false;
    playSound('select');
  };

  // Generador de procesos (Llegan 1 a 1)
  useEffect(() => {
    if (gameState !== 'playing') return;

    const spawn = () => {
      if (spawnedCount.current >= TOTAL_PROCESSES) return;

      const template = PROCESS_POOL[Math.floor(Math.random() * PROCESS_POOL.length)];
      const newProc: Process = {
        ...template,
        id: `${template.name}-${nextId.current++}`,
        state: 'Nuevo',
        needsMutex: Math.random() > 0.6, // 40% de probabilidad de pedir impresora
      };
      
      spawnedCount.current += 1;
      setIncoming(prev => [...prev, newProc]);
      playSound('select');

      spawnTimeout.current = setTimeout(spawn, 3000);
    };

    spawnTimeout.current = setTimeout(spawn, 1000);
    return () => { if (spawnTimeout.current) clearTimeout(spawnTimeout.current); };
  }, [gameState]);

  // Verificar victoria
  useEffect(() => {
    if (gameState === 'playing' && completed.length === TOTAL_PROCESSES) {
      setGameState('won');
      playSound('victory');
    }
  }, [completed, gameState]);

  const handleRamClick = (index: number) => {
    if (!selectedIncoming || gameState !== 'playing') return;
    
    let canFit = true;
    for (let i = 0; i < selectedIncoming.size; i++) {
      if (index + i >= ram.length || ram[index + i] !== null) { canFit = false; break; }
    }

    if (canFit) {
      const newRam = [...ram];
      for (let i = 0; i < selectedIncoming.size; i++) newRam[index + i] = selectedIncoming.id;
      
      setRam(newRam);
      setIncoming(prev => prev.filter(p => p.id !== selectedIncoming.id));
      setReady(prev => [...prev, { ...selectedIncoming, state: 'Listo' }]);
      setSelectedIncoming(null);
      setHoverIndex(null);
      playSound('place');
    } else {
      playSound('error');
    }
  };

  const handleReadyClick = (proc: Process) => {
    if (isCpuBusy.current || gameState !== 'playing') return;

    // 1. Validar Algoritmo
    let isCorrect = false;
    if (algo === 'FCFS') isCorrect = ready[0].id === proc.id;
    else if (algo === 'SJF') isCorrect = proc.burst === Math.min(...ready.map(p => p.burst));
    else if (algo === 'PRIORITY') isCorrect = proc.priority === Math.min(...ready.map(p => p.priority));

    if (!isCorrect) {
      playSound('error');
      return;
    }

    // 2. Validar Mutex (Impresora)
    if (proc.needsMutex && mutexLocked) {
      setReady(prev => prev.filter(p => p.id !== proc.id));
      setBlocked(prev => [...prev, { ...proc, state: 'Bloqueado' }]);
      playSound('error');
      return;
    }

    // 3. Entra a la CPU
    isCpuBusy.current = true;
    setReady(prev => prev.filter(p => p.id !== proc.id));
    setCpu({ ...proc, state: 'Ejecutando' });
    playSound('select');

    // Simular ejecución
    cpuTimeout.current = setTimeout(() => {
      setCpu(null);
      setRam(prev => prev.map(block => block === proc.id ? null : block));
      setCompleted(prev => [...prev, { ...proc, state: 'Terminado' }]);
      isCpuBusy.current = false;
      playSound('place');
    }, 2000);
  };

  const handleUnblock = (proc: Process) => {
    setBlocked(prev => prev.filter(p => p.id !== proc.id));
    setReady(prev => [...prev, { ...proc, state: 'Listo', needsMutex: false }]);
    playSound('place');
  };

  const selectedProc = 
    incoming.find(p => p.id === selectedId) || ready.find(p => p.id === selectedId) || 
    blocked.find(p => p.id === selectedId) || (cpu?.id === selectedId ? cpu : null) ||
    completed.find(p => p.id === selectedId);

  const getBlockClass = (index: number) => {
    const blockId = ram[index];
    const proc = blockId ? PROCESS_POOL.find(p => blockId.startsWith(p.name)) : null;
    if (proc) return `${proc.color} border-2 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]`;
    if (selectedIncoming && hoverIndex !== null) {
      let fits = true;
      for (let i = 0; i < selectedIncoming.size; i++) {
        if (hoverIndex + i >= ram.length || ram[hoverIndex + i] !== null) { fits = false; break; }
      }
      if (index >= hoverIndex && index < hoverIndex + selectedIncoming.size) {
        return fits ? 'bg-green-500/40 border-green-400 border-dashed' : 'bg-red-500/40 border-red-400 border-dashed';
      }
    }
    return 'bg-slate-800 border-slate-600';
  };

  return (
    <section className="relative py-12 bg-[#05060a] border-t border-white/5 min-h-[700px] flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `radial-gradient(#22d3ee 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />

      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-center mb-4 border-b border-white/10 pb-4 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Layers className="text-cyan-400" size={24} /> OS State Simulator
            </h2>
            <p className="text-slate-400 text-xs mt-1">Estados, PCB, Algoritmos y Mutex</p>
          </div>
          
          {gameState === 'playing' && (
            <div className="flex flex-wrap items-center gap-2 bg-slate-900 border border-slate-700 p-2 rounded-lg">
              <span className="text-xs text-slate-400 font-bold mr-1">Algoritmo:</span>
              {['FCFS', 'SJF', 'PRIORITY'].map(a => (
                <button key={a} onClick={() => setAlgo(a as Algo)} className={`px-2 py-1 text-xs font-bold rounded ${algo === a ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-300'}`}>
                  {a}
                </button>
              ))}
              <div className="w-px h-6 bg-slate-700 mx-1"></div>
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
            
            {/* PANEL CENTRAL: ESTADOS Y RAM */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              
              {/* CPU */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3 flex items-center gap-4">
                <div className="w-16 h-16 bg-cyan-900 rounded-lg flex flex-col items-center justify-center border border-cyan-400 shrink-0">
                  <Cpu size={24} className="text-cyan-400 mb-1" />
                  <span className="text-[9px] text-cyan-400 font-bold">CPU</span>
                </div>
                <div className="flex-1 flex gap-2">
                  {cpu ? (
                    <div onClick={() => setSelectedId(cpu.id)} className={`p-2 rounded-lg border-2 ${cpu.color} w-32 cursor-pointer ring-2 ring-cyan-400`}>
                      <div className="flex justify-between items-center"><span className="text-xl">{cpu.emoji}</span><span className="text-[10px] text-white">Ejecutando</span></div>
                      <div className="text-xs text-white font-bold truncate">{cpu.name}</div>
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-500 text-xs italic border border-dashed border-slate-700 rounded-lg">CPU Libre</div>
                  )}
                </div>
              </div>

              {/* RAM */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3">
                <div className="text-[10px] font-mono text-slate-400 mb-1">RAM ({RAM_SIZE} MB)</div>
                <div className="flex gap-0.5 h-10 mb-2">
                  {ram.map((blockId, index) => {
                    const proc = blockId ? PROCESS_POOL.find(p => blockId.startsWith(p.name)) : null;
                    return (
                      <div key={index} onMouseEnter={() => setHoverIndex(index)} onMouseLeave={() => setHoverIndex(null)} onClick={() => handleRamClick(index)}
                        className={`flex-1 rounded-sm border transition-all cursor-crosshair flex items-center justify-center ${getBlockClass(index)}`}
                      >
                        {proc && <span className="text-sm pointer-events-none">{proc.emoji}</span>}
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between items-center mb-2">
                  <button onClick={() => { const occ = ram.filter(b => b !== null); setRam([...occ, ...Array(ram.length - occ.length).fill(null)]); }} disabled={!!selectedIncoming} className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2 py-1 rounded disabled:opacity-50">Desfragmentar</button>
                </div>
              </div>

              {/* COLAS DE ESTADO (Listos y Bloqueados) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-2">
                  <div className="text-[10px] text-cyan-400 font-mono mb-1">LISTOS (READY)</div>
                  <div className="flex gap-2 min-h-[50px] overflow-x-auto">
                    {ready.map(p => (
                      <button key={p.id} onClick={() => handleReadyClick(p)} className={`p-1.5 rounded border-2 ${p.color} w-16 flex flex-col items-center hover:ring-2 ring-white`}>
                        <span className="text-lg">{p.emoji}</span>
                        <span className="text-[8px] text-white">Prio:{p.priority}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-[#0f172a] border border-yellow-700/50 rounded-xl p-2">
                  <div className="text-[10px] text-yellow-500 font-mono mb-1">BLOQUEADOS</div>
                  <div className="flex gap-2 min-h-[50px] overflow-x-auto">
                    {blocked.map(p => (
                      <div key={p.id} className="relative group">
                        <button onClick={() => setSelectedId(p.id)} className="p-1.5 rounded border border-yellow-600 bg-yellow-900/20 w-16 flex flex-col items-center">
                          <span className="text-lg">{p.emoji}</span>
                          <span className="text-[8px] text-yellow-200">Mutex</span>
                        </button>
                        {!mutexLocked && (
                          <button onClick={() => handleUnblock(p)} className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full w-5 h-5 text-[10px] flex items-center justify-center animate-bounce">✓</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* NUEVOS Y TERMINADOS */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-2">
                  <div className="text-[10px] text-slate-400 font-mono mb-1">NUEVOS (INCOMING)</div>
                  <div className="flex gap-2 min-h-[50px] overflow-x-auto">
                    {incoming.map(proc => (
                      <button key={proc.id} onClick={() => setSelectedIncoming(proc)} className={`flex flex-col items-center min-w-[60px] h-14 rounded-lg border-2 ${selectedIncoming?.id === proc.id ? 'border-cyan-400 bg-cyan-900/30 -translate-y-1' : 'border-slate-600 bg-slate-800'}`}>
                        <span className="text-lg">{proc.emoji}</span>
                        <span className="text-[8px] text-white">{proc.size}MB</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-2">
                  <div className="text-[10px] text-green-500 font-mono mb-1">TERMINADOS ({completed.length})</div>
                  <div className="flex gap-2 min-h-[50px] overflow-x-auto opacity-50">
                    {completed.map(p => (
                      <div key={p.id} className="p-1.5 rounded border border-slate-600 bg-slate-800 w-12 flex flex-col items-center">
                        <span className="text-lg">{p.emoji}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>

            {/* PANEL DERECHO: PCB */}
            <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4">
              <div className="text-sm font-bold text-white mb-4 border-b border-slate-700 pb-2 flex gap-2"><Activity size={16} className="text-cyan-400"/> PCB</div>
              {selectedProc ? (
                <div className="font-mono text-xs space-y-2">
                  <div className="flex justify-between"><span className="text-slate-400">Proceso:</span><span className="text-white">{selectedProc.name}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">PID:</span><span className="text-cyan-300">{selectedProc.id}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Estado:</span><span className="text-blue-400">{selectedProc.state}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Prioridad:</span><span className="text-orange-300">{selectedProc.priority}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Ráfaga:</span><span className="text-purple-300">{selectedProc.burst}s</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Memoria:</span><span className="text-white">{selectedProc.size} MB</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Mutex:</span><span>{selectedProc.needsMutex ? 'Sí' : 'No'}</span></div>
                </div>
              ) : (
                <div className="text-slate-500 text-xs text-center italic mt-10">Selecciona un proceso</div>
              )}
            </div>

          </div>
        )}

        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-2xl p-8 max-w-md text-center">
            <MemoryStick size={48} className="mx-auto text-cyan-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Simulador de Kernel</h3>
            <p className="text-slate-400 text-xs mb-6">Asigna procesos a la RAM. Si un proceso necesita el Mutex y está bloqueado, pasará a la cola de Bloqueados.</p>
            <button onClick={startGame} className="w-full py-3 bg-cyan-500 text-black font-bold rounded-xl flex items-center justify-center gap-2"><Play size={16}/> Iniciar Simulación</button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-2xl p-8 max-w-md text-center">
            <CheckCircle2 size={48} className="mx-auto text-green-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">¡Sistema Completado!</h3>
            <button onClick={() => setGameState('idle')} className="w-full py-3 bg-green-500 text-black font-bold rounded-xl mt-4">Volver a Jugar</button>
          </div>
        )}

      </div>
    </section>
  );
}