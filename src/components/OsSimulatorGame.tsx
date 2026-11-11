import { useState, useEffect, useRef } from 'react';
import { Cpu, Play, RefreshCw, CheckCircle2, Layers, ShieldAlert, ListOrdered, Activity, Lock, Unlock } from 'lucide-react';

/**
 * DOCUMENTACIÓN DE SISTEMAS OPERATIVOS
 * 
 * Simulador de Transiciones de Estado, PCB y Algoritmos de Planificación.
 * - Estados: Nuevo -> Listo -> Ejecutando -> Bloqueado -> Terminado.
 * - Algoritmos: FCFS, SJF, Round Robin (quantum 2), Prioridades, Multinivel.
 * - Sincronización: Uso de Mutex para el recurso de "Impresora".
 */

type Algo = 'FCFS' | 'SJF' | 'RR' | 'PRIORITY' | 'MLQ';
type ProcessState = 'Nuevo' | 'Listo' | 'Ejecutando' | 'Bloqueado' | 'Terminado';

interface Process {
  id: string;
  name: string;
  emoji: string;
  size: number; // MB
  burst: number; // Tiempo total de ráfaga
  remaining: number; // Tiempo restante
  priority: number; // 1 a 4
  state: ProcessState;
  pc: string;
  registers: string;
  queueLevel: number; // Para Multinivel (1, 2, 3)
  ioRequested: boolean;
  needsMutex: boolean;
}

const PROCESS_POOL = [
  { name: 'Editor', emoji: '📝', size: 4, burst: 6, priority: 2, color: 'bg-blue-900 border-blue-500' },
  { name: 'Música', emoji: '🎵', size: 2, burst: 3, priority: 1, color: 'bg-purple-900 border-purple-500' },
  { name: 'Descarga', emoji: '⬇️', size: 8, burst: 10, priority: 3, color: 'bg-slate-800 border-slate-500' },
  { name: 'Sistema', emoji: '🚨', size: 2, burst: 2, priority: 1, color: 'bg-red-900 border-red-500' },
  { name: 'Juego', emoji: '🎮', size: 6, burst: 8, priority: 4, color: 'bg-green-900 border-green-500' },
];

export default function OsSimulatorGame() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won' | 'gameover'>('idle');
  const [algo, setAlgo] = useState<Algo>('FCFS');
  const [quantum, setQuantum] = useState(0); // Para Round Robin
  const [mutexLocked, setMutexLocked] = useState(false);
  
  const [processes, setProcesses] = useState<Process[]>([]);
  const [selectedProcId, setSelectedProcId] = useState<string | null>(null);
  
  const [lives, setLives] = useState(3);
  const [errorShake, setErrorShake] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  const nextId = useRef(0);
  const isGameOver = useRef(false);
  const tickTimeout = useRef<NodeJS.Timeout | null>(null);

  const playSound = (sound: string) => {
    try {
      const audio = new Audio(`/${sound}.mp3`);
      audio.volume = 0.3;
      audio.play().catch(() => {}); 
    } catch (e) {}
  };

  const startGame = () => {
    if (tickTimeout.current) clearTimeout(tickTimeout.current);
    setProcesses([]);
    setSelectedProcId(null);
    setLives(3);
    setCompletedCount(0);
    setAlgo('FCFS');
    setMutexLocked(false);
    setGameState('playing');
    nextId.current = 0;
    isGameOver.current = false;
    playSound('select');
  };

  // --- GENERADOR DE PROCESOS ---
  useEffect(() => {
    if (gameState !== 'playing') return;

    const spawner = setInterval(() => {
      setProcesses(prev => {
        const activeCount = prev.filter(p => p.state !== 'Terminado').length;
        if (activeCount >= 6) return prev; // Límite visual

        const template = PROCESS_POOL[Math.floor(Math.random() * PROCESS_POOL.length)];
        const id = `${template.name}-${nextId.current++}`;
        
        const newProc: Process = {
          ...template,
          id,
          remaining: template.burst,
          state: 'Nuevo',
          pc: `0x${Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0')}`,
          registers: '[AX, BX, CX, DX]',
          queueLevel: template.priority <= 2 ? 1 : template.priority === 3 ? 2 : 3,
          ioRequested: false,
          needsMutex: Math.random() > 0.7, // 30% de probabilidad de necesitar impresora
        };
        
        playSound('select');
        return [...prev, newProc];
      });
    }, 4000);

    return () => clearInterval(spawner);
  }, [gameState]);

  // --- EL "TICK" DEL RELOJ DEL SISTEMA (1 SEGUNDO) ---
  useEffect(() => {
    if (gameState !== 'playing') return;

    const tick = setInterval(() => {
      setProcesses(prev => {
        let next = [...prev];
        
        // 1. Mover Nuevos a Listos (Entran a RAM)
        next = next.map(p => p.state === 'Nuevo' ? { ...p, state: 'Listo' } : p);

        // 2. Actualizar proceso en CPU
        const runningIdx = next.findIndex(p => p.state === 'Ejecutando');
        
        if (runningIdx !== -1) {
          const running = next[runningIdx];
          
          // Lógica de Quantum (Round Robin)
          if (algo === 'RR' && quantum >= 2) {
            next[runningIdx] = { ...running, state: 'Listo' };
            setQuantum(0);
          } 
          // El proceso pide E/S (Bloqueado)
          else if (running.remaining <= 3 && !running.ioRequested && Math.random() > 0.5) {
            next[runningIdx] = { ...running, state: 'Bloqueado', ioRequested: true };
            playSound('error');
          }
          // El proceso termina
          else if (running.remaining <= 1) {
            next[runningIdx] = { ...running, state: 'Terminado', remaining: 0 };
            setCompletedCount(c => c + 1);
            playSound('victory');
          }
          // Sigue ejecutando
          else {
            next[runningIdx] = { ...running, remaining: running.remaining - 1 };
            setQuantum(q => q + 1);
          }
        }

        // 3. Lógica de Sincronización (Desbloquear E/S o Mutex)
        next = next.map(p => {
          if (p.state === 'Bloqueado') {
            if (p.ioRequested && Math.random() > 0.7) { // E/S terminada
              return { ...p, state: 'Listo', ioRequested: false };
            }
            if (p.needsMutex && !mutexLocked) { // Mutex libre
              return { ...p, state: 'Listo', needsMutex: false };
            }
          }
          return p;
        });

        // 4. Planificador de CPU (Elegir quién pasa a Ejecutando)
        const isCpuFree = !next.some(p => p.state === 'Ejecutando');
        if (isCpuFree) {
          const readyProcs = next.filter(p => p.state === 'Listo');
          
          if (readyProcs.length > 0) {
            let selected: Process | undefined;

            if (algo === 'FCFS') {
              selected = readyProcs[0];
            } else if (algo === 'SJF') {
              selected = readyProcs.reduce((min, p) => p.burst < min.burst ? p : min, readyProcs[0]);
            } else if (algo === 'PRIORITY' || algo === 'MLQ') {
              selected = readyProcs.reduce((min, p) => p.priority < min.priority ? p : min, readyProcs[0]);
            } else if (algo === 'RR') {
              selected = readyProcs[0];
              setQuantum(0);
            }

            if (selected) {
              const idx = next.findIndex(p => p.id === selected!.id);
              next[idx] = { ...next[idx], state: 'Ejecutando' };
            }
          }
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(tick);
  }, [gameState, algo, mutexLocked, quantum]);

  const handleTerminatedClick = () => {
    setProcesses(prev => prev.filter(p => p.state !== 'Terminado'));
  };

  const selectedProc = processes.find(p => p.id === selectedProcId);

  return (
    <section className={`relative py-12 bg-[#05060a] border-t border-white/5 min-h-[600px] flex flex-col items-center justify-center font-sans overflow-hidden ${errorShake ? 'animate-shake' : ''}`}>
      
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: `radial-gradient(#22d3ee 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />

      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col items-center">
        
        {/* HEADER Y CONTROLES */}
        <div className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-center mb-4 border-b border-white/10 pb-4 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Layers className="text-cyan-400" size={24} /> OS State & Scheduler Simulator
            </h2>
            <p className="text-slate-400 text-xs mt-1">Ciclo de vida del proceso, PCB y planificación</p>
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
                {mutexLocked ? <Lock size={12}/> : <Unlock size={12}/>} Mutex Impresora
              </button>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* COLUMNA IZQUIERDA: COLAS DE ESTADO */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              
              {/* CPU (EJECUTANDO) */}
              <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-xl p-3 flex items-center gap-4 shadow-[0_0_20px_rgba(34,211,238,0.1)]">
                <div className="w-16 h-16 bg-cyan-900 rounded-lg flex flex-col items-center justify-center border border-cyan-400 shrink-0">
                  <Cpu size={24} className="text-cyan-400 mb-1" />
                  <span className="text-[9px] text-cyan-400 font-bold">CPU</span>
                </div>
                
                <div className="flex-1 flex gap-2 overflow-x-auto">
                  {processes.filter(p => p.state === 'Ejecutando').map(p => (
                    <div key={p.id} onClick={() => setSelectedProcId(p.id)} className={`p-2 rounded-lg border-2 ${p.color} w-32 cursor-pointer hover:ring-2 ring-white`}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xl">{p.emoji}</span>
                        <span className="text-[10px] bg-black/40 px-1 rounded text-white">{p.remaining}s</span>
                      </div>
                      <div className="text-xs text-white font-bold truncate">{p.name}</div>
                      <div className="w-full bg-black/50 h-1.5 rounded mt-1 overflow-hidden">
                        <div className="bg-cyan-400 h-full" style={{ width: `${(1 - p.remaining / p.burst) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                  {processes.filter(p => p.state === 'Ejecutando').length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-slate-500 text-xs italic border border-dashed border-slate-700 rounded-lg">CPU Libre</div>
                  )}
                </div>
              </div>

              {/* LISTOS Y NUEVOS */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3">
                <div className="text-xs font-mono text-slate-400 mb-2 flex justify-between">
                  <span>COLA DE LISTOS (READY)</span>
                  <span className="text-cyan-400">{processes.filter(p => p.state === 'Listo').length} procesos</span>
                </div>
                <div className="flex gap-2 min-h-[70px] overflow-x-auto pb-1">
                  {processes.filter(p => p.state === 'Listo').map(p => (
                    <div key={p.id} onClick={() => setSelectedProcId(p.id)} className={`p-2 rounded-lg border-2 ${p.color} w-24 cursor-pointer hover:ring-2 ring-white flex flex-col items-center`}>
                      <span className="text-xl">{p.emoji}</span>
                      <span className="text-[10px] text-white font-bold truncate w-full text-center">{p.name}</span>
                      <span className="text-[9px] text-cyan-300">Prio: {p.priority}</span>
                    </div>
                  ))}
                  {processes.filter(p => p.state === 'Listo').length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-slate-500 text-xs italic">No hay procesos listos</div>
                  )}
                </div>
              </div>

              {/* BLOQUEADOS Y TERMINADOS */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#0f172a] border border-yellow-700/50 rounded-xl p-3">
                  <div className="text-xs font-mono text-yellow-500 mb-2">BLOQUEADOS (I/O / Mutex)</div>
                  <div className="flex gap-2 min-h-[50px] overflow-x-auto">
                    {processes.filter(p => p.state === 'Bloqueado').map(p => (
                      <div key={p.id} onClick={() => setSelectedProcId(p.id)} className="p-1.5 rounded border border-yellow-600 bg-yellow-900/20 w-20 flex flex-col items-center">
                        <span className="text-lg">{p.emoji}</span>
                        <span className="text-[9px] text-yellow-200 text-center leading-tight mt-1">{p.needsMutex ? 'Mutex' : 'I/O'}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3 flex flex-col justify-between">
                  <div className="text-xs font-mono text-slate-500 mb-2">TERMINADOS</div>
                  <div className="flex-1 flex items-center justify-center text-slate-600 text-xs">
                    {processes.filter(p => p.state === 'Terminado').length} completados
                  </div>
                  <button onClick={handleTerminatedClick} className="w-full mt-2 bg-slate-800 text-[10px] text-slate-300 py-1 rounded hover:bg-slate-700">
                    Limpiar Terminados
                  </button>
                </div>
              </div>

            </div>

            {/* COLUMNA DERECHA: PCB DEL PROCESO */}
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
                    <span className="text-slate-400">PC (Prog. Counter):</span>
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
                  
                  {/* Barra de Memoria */}
                  <div className="pt-2">
                    <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                      <span>Uso de Memoria</span>
                      <span>{(selectedProc.size / 10) * 100}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded">
                      <div className="bg-cyan-500 h-full rounded" style={{ width: `${(selectedProc.size / 10) * 100}%` }}></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center text-slate-500 text-xs text-center border-2 border-dashed border-slate-800 rounded-lg">
                  Selecciona un proceso en las colas para ver su PCB
                </div>
              )}
            </div>

          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-2xl p-8 max-w-lg w-full text-center shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <Cpu size={48} className="mx-auto text-cyan-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Simulador Completo de SO</h3>
            <p className="text-slate-400 mb-6 text-xs leading-relaxed">
              Observa el ciclo de vida de los procesos, inspecciona su PCB, gestiona el bloqueo por E/S (entrada/salida) y prueba los 5 algoritmos de planificación.
            </p>
            <button onClick={startGame} className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2">
              <Play size={16} /> Iniciar Simulación
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-2xl p-8 max-w-lg w-full text-center animate-fadeIn">
            <CheckCircle2 size={48} className="mx-auto text-green-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">¡Simulación Completada!</h3>
            <p className="text-slate-300 mb-6 text-xs">Has gestionado correctamente los estados y la sincronización.</p>
            <button onClick={() => setGameState('idle')} className="w-full py-3 bg-green-500 hover:bg-green-400 text-black font-bold text-sm rounded-xl transition-all">
              Volver a Jugar
            </button>
          </div>
        )}

      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .animate-shake { animation: shake 0.4s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
      `}</style>
    </section>
  );
}