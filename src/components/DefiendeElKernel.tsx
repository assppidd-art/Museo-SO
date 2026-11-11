import { useState, useEffect, useRef, useCallback } from 'react';
import { Shield, Play, RotateCcw, Cpu, Heart, Zap, Crosshair, Server } from 'lucide-react';

// --- TIPOS ---
interface Enemy {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  priority: number; // 1 = más peligroso
  color: string;
  emoji: string;
}

interface Tower {
  id: string;
  type: 'FCFS' | 'SJF' | 'PRIORITY' | 'RR';
  x: number;
  y: number;
  cooldown: number;
}

interface Projectile {
  id: string;
  x: number;
  y: number;
  targetId: string;
  color: string;
}

const BOARD_SIZE = 600;
const CENTER = BOARD_SIZE / 2;
const KERNEL_RADIUS = 40;

const TOWER_COSTS = { FCFS: 50, SJF: 80, PRIORITY: 100, RR: 120 };
const TOWER_COLORS = { FCFS: '#3b82f6', SJF: '#22c55e', PRIORITY: '#f59e0b', RR: '#a855f7' };
const TOWER_ICONS = { FCFS: '🚶', SJF: '⚡', PRIORITY: '⭐', RR: '🔄' };

export default function DefiendeElKernel() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover' | 'won'>('idle');
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [towers, setTowers] = useState<Tower[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  
  const [kernelHp, setKernelHp] = useState(100);
  const [currency, setCurrency] = useState(150);
  const [wave, setWave] = useState(1);
  const [selectedTower, setSelectedTower] = useState<'FCFS' | 'SJF' | 'PRIORITY' | 'RR' | null>(null);
  const [message, setMessage] = useState('Selecciona una torre y colócala en el mapa.');

  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const spawnTimerRef = useRef<number>(0);
  const nextId = useRef(0);

  // --- LÓGICA DEL JUEGO (LOOP) ---
  const gameLoop = useCallback((time: number) => {
    if (gameState !== 'playing') return;

    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = (time - lastTimeRef.current) / 1000;
    lastTimeRef.current = time;

    // 1. GENERADOR DE ENEMIGOS
    spawnTimerRef.current -= deltaTime;
    if (spawnTimerRef.current <= 0) {
      spawnTimerRef.current = 2 - (wave * 0.1); // Se aceleran con las olas
      const edge = Math.floor(Math.random() * 4);
      let x = 0, y = 0;
      if (edge === 0) { x = Math.random() * BOARD_SIZE; y = -50; }
      else if (edge === 1) { x = BOARD_SIZE + 50; y = Math.random() * BOARD_SIZE; }
      else if (edge === 2) { x = Math.random() * BOARD_SIZE; y = BOARD_SIZE + 50; }
      else { x = -50; y = Math.random() * BOARD_SIZE; }

      const isBoss = Math.random() > 0.85;
      setEnemies(prev => [...prev, {
        id: `e-${nextId.current++}`,
        x, y,
        hp: isBoss ? 150 : 30 + wave * 10,
        maxHp: isBoss ? 150 : 30 + wave * 10,
        speed: isBoss ? 30 : 40 + wave * 5,
        priority: isBoss ? 1 : 2,
        color: isBoss ? '#ef4444' : '#f97316',
        emoji: isBoss ? '👾' : '🦠'
      }]);
    }

    // 2. MOVIMIENTO DE ENEMIGOS
    setEnemies(prev => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i--) {
        const e = next[i];
        const dx = CENTER - e.x;
        const dy = CENTER - e.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < KERNEL_RADIUS) {
          // Llegó al Kernel
          setKernelHp(hp => Math.max(0, hp - 10));
          next.splice(i, 1);
        } else {
          e.x += (dx / dist) * e.speed * deltaTime;
          e.y += (dy / dist) * e.speed * deltaTime;
        }
      }
      return next;
    });

    // 3. LÓGICA DE LAS TORRES (Algoritmos)
    setTowers(prevTowers => {
      const updatedTowers = prevTowers.map(t => ({ ...t, cooldown: t.cooldown - deltaTime }));
      
      updatedTowers.forEach(tower => {
        if (tower.cooldown > 0) return;

        // Encontrar enemigos en rango
        const inRange = enemies.filter(e => {
          const dist = Math.sqrt((e.x - tower.x) ** 2 + (e.y - tower.y) ** 2);
          return dist < 150;
        });

        if (inRange.length === 0) return;

        let target: Enemy | undefined;
        
        // SELECCIÓN SEGÚN EL ALGORITMO
        if (tower.type === 'FCFS') {
          // El primero que llegó (menor id asumiendo que se crean en orden)
          target = inRange.sort((a, b) => a.id.localeCompare(b.id))[0];
        } else if (tower.type === 'SJF') {
          // El que tiene menos vida (ráfaga más corta)
          target = inRange.sort((a, b) => a.hp - b.hp)[0];
        } else if (tower.type === 'PRIORITY') {
          // El más peligroso (prioridad más alta, o el más cercano al kernel)
          target = inRange.sort((a, b) => {
            const distA = Math.sqrt((a.x - CENTER) ** 2 + (a.y - CENTER) ** 2);
            const distB = Math.sqrt((b.x - CENTER) ** 2 + (b.y - CENTER) ** 2);
            return distA - distB;
          })[0];
        } else if (tower.type === 'RR') {
          // Ataca a todos en rango (simularemos disparar a 3)
          target = inRange[0];
          // En un caso real atacaría a varios, aquí simplificamos al primero pero le bajamos el cooldown
        }

        if (target) {
          tower.cooldown = tower.type === 'RR' ? 0.3 : 1.0; // RR dispara más rápido
          setProjectiles(prev => [...prev, {
            id: `p-${nextId.current++}`,
            x: tower.x,
            y: tower.y,
            targetId: target.id,
            color: TOWER_COLORS[tower.type]
          }]);
        }
      });
      return updatedTowers;
    });

    // 4. MOVIMIENTO DE PROYECTILES
    setProjectiles(prev => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i--) {
        const p = next[i];
        const target = enemies.find(e => e.id === p.targetId);
        
        if (!target) {
          next.splice(i, 1); // El enemigo murió
          continue;
        }

        const dx = target.x - p.x;
        const dy = target.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 15) {
          // Impacto
          target.hp -= 15;
          if (target.hp <= 0) {
            setCurrency(c => c + 20);
            setEnemies(e => e.filter(en => en.id !== target.id));
          }
          next.splice(i, 1);
        } else {
          p.x += (dx / dist) * 400 * deltaTime;
          p.y += (dy / dist) * 400 * deltaTime;
        }
      }
      return next;
    });

    // 5. VERIFICAR ESTADO DE JUEGO
    if (kernelHp <= 0) {
      setGameState('gameover');
    } else if (wave > 3 && enemies.length === 0) {
      setGameState('won');
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, enemies, wave, kernelHp]);

  useEffect(() => {
    if (gameState === 'playing') {
      requestRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, gameLoop]);

  // --- ACCIONES DEL JUGADOR ---
  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedTower || gameState !== 'playing') return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // No permitir colocar sobre el Kernel
    if (Math.sqrt((x - CENTER) ** 2 + (y - CENTER) ** 2) < KERNEL_RADIUS + 30) return;
    
    // No permitir colocar muy cerca de otra torre
    if (towers.some(t => Math.sqrt((x - t.x) ** 2 + (y - t.y) ** 2) < 50)) return;

    const cost = TOWER_COSTS[selectedTower];
    if (currency >= cost) {
      setCurrency(c => c - cost);
      setTowers(prev => [...prev, {
        id: `t-${nextId.current++}`,
        type: selectedTower,
        x, y,
        cooldown: 0
      }]);
      setSelectedTower(null);
      setMessage('Torre desplegada. ¡Selecciona otra o inicia la oleada!');
    } else {
      setMessage('Fondos insuficientes (MHz).');
    }
  };

  const startGame = () => {
    setEnemies([]);
    setTowers([]);
    setProjectiles([]);
    setKernelHp(100);
    setCurrency(150);
    setWave(1);
    setSelectedTower(null);
    setGameState('playing');
    setMessage('¡Oleada 1! Defiende el Kernel.');
    spawnTimerRef.current = 0;
    lastTimeRef.current = 0;
  };

  return (
    <section className="relative py-12 bg-[#05060a] border-t border-white/5 min-h-[700px] flex flex-col items-center justify-center font-sans overflow-hidden">
      
      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col items-center">
        
        {/* HEADER HUD */}
        <div className="w-full flex justify-between items-end mb-6 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-3xl font-black text-white flex items-center gap-3">
              <Shield className="text-cyan-400" size={32} /> Defiende el Kernel
            </h2>
            <p className="text-slate-400 text-sm mt-1">Despliega algoritmos para detener los procesos maliciosos.</p>
          </div>
          
          {gameState === 'playing' && (
            <div className="flex gap-6 items-center">
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">Integridad Kernel</span>
                <div className="flex items-center gap-2 text-red-400 font-bold text-xl">
                  <Heart size={20} /> {kernelHp}%
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">Recursos (MHz)</span>
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xl">
                  <Zap size={20} /> {currency}
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">Oleada</span>
                <div className="text-white font-bold text-xl">{wave} / 3</div>
              </div>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <div className="w-full flex flex-col lg:flex-row gap-6">
            
            {/* ÁREA DE JUEGO (TABLERO) */}
            <div className="relative rounded-2xl border-2 border-cyan-500/30 overflow-hidden bg-[#0a0f1c]" style={{ width: BOARD_SIZE, height: BOARD_SIZE }}>
              {/* Grid de fondo */}
              <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ 
                backgroundImage: `linear-gradient(#22d3ee 1px, transparent 1px), linear-gradient(90deg, #22d3ee 1px, transparent 1px)`, 
                backgroundSize: '40px 40px'
              }} />

              {/* El Kernel (Centro) */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-24 h-24 bg-cyan-900/50 border-2 border-cyan-400 rounded-full shadow-[0_0_40px_rgba(34,211,238,0.4)] z-10">
                <Server size={32} className="text-cyan-300 mb-1" />
                <span className="text-[10px] text-cyan-200 font-bold uppercase tracking-widest">Kernel</span>
              </div>

              {/* Torres */}
              {towers.map(t => (
                <div key={t.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-12 h-12 rounded-lg border-2 border-white/20 shadow-lg z-10" 
                     style={{ left: t.x, top: t.y, backgroundColor: `${TOWER_COLORS[t.type]}44` }}>
                  <span className="text-xl">{TOWER_ICONS[t.type]}</span>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full border border-white/10 rounded-full animate-ping opacity-20 pointer-events-none" />
                </div>
              ))}

              {/* Proyectiles */}
              {projectiles.map(p => (
                <div key={p.id} className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 z-20"
                     style={{ left: p.x, top: p.y, backgroundColor: p.color, boxShadow: `0 0 10px ${p.color}` }} />
              ))}

              {/* Enemigos */}
              {enemies.map(e => (
                <div key={e.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 transition-all duration-75"
                     style={{ left: e.x, top: e.y }}>
                  <div className="relative flex items-center justify-center w-10 h-10 rounded-full border-2 border-red-500 bg-red-900/50 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                    <span className="text-xl">{e.emoji}</span>
                    {/* Barra de vida */}
                    <div className="absolute -bottom-2 w-10 h-1.5 bg-black rounded overflow-hidden">
                      <div className="h-full bg-red-500" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}

              {/* Zona clicable para colocar torres */}
              <div className="absolute inset-0 z-0 cursor-crosshair" onClick={handleBoardClick} />
              
              {/* Mensaje flotante */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 text-cyan-300 text-xs px-4 py-2 rounded-full border border-cyan-500/30 pointer-events-none">
                {message}
              </div>
            </div>

            {/* TIENDA DE TORRES */}
            <div className="flex-1 flex flex-col gap-4">
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Crosshair size={18} className="text-cyan-400"/> Torres de Planificación</h3>
                
                <div className="grid grid-cols-1 gap-3">
                  {(['FCFS', 'SJF', 'PRIORITY', 'RR'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => { setSelectedTower(type); setMessage(`Coloca la torre ${type} en el mapa.`); }}
                      className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all text-left ${
                        selectedTower === type 
                          ? 'border-cyan-400 bg-cyan-900/30 ring-2 ring-cyan-400/50 scale-105' 
                          : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                      } ${currency < TOWER_COSTS[type] ? 'opacity-50 cursor-not-allowed' : ''}`}
                      disabled={currency < TOWER_COSTS[type]}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{TOWER_ICONS[type]}</span>
                        <div>
                          <div className="text-white font-bold">{type}</div>
                          <div className="text-[10px] text-slate-400">
                            {type === 'FCFS' && 'Ataca al primero que llegó.'}
                            {type === 'SJF' && 'Ataca al de menor vida.'}
                            {type === 'PRIORITY' && 'Ataca al más cercano al Kernel.'}
                            {type === 'RR' && 'Dispara muy rápido a todos.'}
                          </div>
                        </div>
                      </div>
                      <div className="text-cyan-400 font-bold text-sm bg-black/40 px-2 py-1 rounded">
                        {TOWER_COSTS[type]} MHz
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {enemies.length === 0 && wave < 3 && (
                <button 
                  onClick={() => setWave(w => w + 1)}
                  className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-all"
                >
                  INICIAR OLEADA {wave + 1}
                </button>
              )}
            </div>

          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-3xl p-12 max-w-lg w-full text-center shadow-[0_0_50px_rgba(34,211,238,0.2)]">
            <Shield size={80} className="mx-auto text-cyan-400 mb-6 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-3">Defiende el Kernel</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              Usa tus recursos para desplegar torres de planificación. Cada torre representa un algoritmo de Sistemas Operativos y ataca de forma diferente. Evita que los virus destruyan el Kernel.
            </p>
            <button onClick={startGame} className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105 shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              <Play size={24} /> INICIAR DEFENSA
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-3xl p-12 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_80px_rgba(34,197,94,0.3)]">
            <Cpu size={80} className="mx-auto text-green-400 mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-2">¡SISTEMA SEGURO!</h3>
            <p className="text-slate-300 mb-8 font-medium">Has defendido el Kernel con éxito. Los algoritmos funcionaron a la perfección.</p>
            <button onClick={() => setGameState('idle')} className="w-full py-4 bg-green-500 hover:bg-green-400 text-black font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105">
              <RotateCcw size={20} /> VOLVER A JUGAR
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="bg-[#0f172a] border-2 border-red-500 rounded-3xl p-12 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_80px_rgba(239,68,68,0.3)]">
            <Heart size={80} className="mx-auto text-red-500 mb-6 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-2">KERNEL COMPROMETIDO</h3>
            <p className="text-slate-300 mb-8">Los virus han superado las defensas del sistema.</p>
            <button onClick={startGame} className="w-full py-4 bg-red-500 hover:bg-red-400 text-white font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105">
              <RotateCcw size={20} /> REINTENTAR
            </button>
          </div>
        )}

      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
      `}</style>
    </section>
  );
}