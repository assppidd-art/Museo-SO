import { useState, useEffect, useRef } from 'react';
import { Shield, Play, RotateCcw, Cpu, Heart, Zap, Crosshair, Server, Terminal } from 'lucide-react';

// --- TIPOS ---
interface Enemy {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  color: string;
  emoji: string;
}

interface Tower {
  id: number;
  type: 'FCFS' | 'SJF' | 'PRIORITY' | 'RR';
  x: number;
  y: number;
  cooldown: number;
}

interface Projectile {
  id: number;
  x: number;
  y: number;
  targetId: number;
  color: string;
}

interface LogEntry {
  id: number;
  time: string;
  text: string;
  color: string;
}

// --- CONSTANTES ---
const BOARD_SIZE = 500;
const CENTER = BOARD_SIZE / 2;
const KERNEL_RADIUS = 40;

const TOWER_COSTS = { FCFS: 50, SJF: 80, PRIORITY: 100, RR: 120 };
const TOWER_COLORS = { FCFS: '#3b82f6', SJF: '#22c55e', PRIORITY: '#f59e0b', RR: '#a855f7' };
const TOWER_ICONS = { FCFS: '🚶', SJF: '⚡', PRIORITY: '⭐', RR: '🔄' };

// --- CONFIGURACIÓN DE OLEADAS (MODO CAMPAÑA) ---
const WAVES = [
  { id: 1, name: '1969 · MODO TEXTO', enemyCount: 8, enemySpeed: 40, enemyHp: 20, boss: false },
  { id: 2, name: '1984 · NACEN LAS GUI', enemyCount: 12, enemySpeed: 55, enemyHp: 40, boss: false },
  { id: 3, name: '1995 · WINDOWS 95', enemyCount: 15, enemySpeed: 70, enemyHp: 60, boss: false },
];

export default function DefiendeElKernel() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'won' | 'gameover'>('idle');
  const [selectedTower, setSelectedTower] = useState<'FCFS' | 'SJF' | 'PRIORITY' | 'RR' | null>(null);
  const [tick, setTick] = useState(0); 
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const engine = useRef({
    enemies: [] as Enemy[],
    towers: [] as Tower[],
    projectiles: [] as Projectile[],
    kernelHp: 100,
    currency: 150,
    waveIndex: 0,
    enemiesToSpawn: 0,
    spawnTimer: 0,
    nextId: 0,
    lastTime: 0,
    isPlaying: false,
  });

  const requestRef = useRef<number>();

  const addLog = (text: string, color: string) => {
    setLogs(prev => {
      const newLog = {
        id: Date.now() + Math.random(),
        time: new Date().toLocaleTimeString('es', { minute: '2-digit', second: '2-digit' }),
        text,
        color
      };
      return [newLog, ...prev].slice(0, 6); // Solo mostrar los últimos 6
    });
  };

  const startWave = (index: number) => {
    const waveData = WAVES[index];
    engine.current.enemiesToSpawn = waveData.enemyCount;
    engine.current.spawnTimer = 0;
    addLog(`Iniciando ${waveData.name}`, '#22d3ee');
  };

  const startGame = () => {
    engine.current = {
      enemies: [], towers: [], projectiles: [],
      kernelHp: 100, currency: 150, waveIndex: 0,
      enemiesToSpawn: WAVES[0].enemyCount, spawnTimer: 0, nextId: 0, lastTime: 0, isPlaying: true,
    };
    setSelectedTower(null);
    setLogs([]);
    setGameState('playing');
    addLog('Sistema iniciado. Despliega defensas.', '#22d3ee');
  };

  // --- BUCLE DEL JUEGO ---
  useEffect(() => {
    if (gameState !== 'playing') return;

    const loop = (time: number) => {
      const e = engine.current;
      if (!e.isPlaying) return;

      if (!e.lastTime) e.lastTime = time;
      const dt = Math.min((time - e.lastTime) / 1000, 0.1);
      e.lastTime = time;

      // 1. Generar Enemigos
      if (e.enemiesToSpawn > 0) {
        e.spawnTimer -= dt;
        if (e.spawnTimer <= 0) {
          e.spawnTimer = 1.0; 
          const waveData = WAVES[e.waveIndex];
          
          const edge = Math.floor(Math.random() * 4);
          let x = 0, y = 0;
          if (edge === 0) { x = Math.random() * BOARD_SIZE; y = -30; }
          else if (edge === 1) { x = BOARD_SIZE + 30; y = Math.random() * BOARD_SIZE; }
          else if (edge === 2) { x = Math.random() * BOARD_SIZE; y = BOARD_SIZE + 30; }
          else { x = -30; y = Math.random() * BOARD_SIZE; }

          e.enemies.push({
            id: e.nextId++, x, y,
            hp: waveData.enemyHp, maxHp: waveData.enemyHp,
            speed: waveData.enemySpeed,
            color: '#f97316', emoji: '🦠'
          });
          e.enemiesToSpawn--;
        }
      }

      // 2. Mover Enemigos
      for (let i = e.enemies.length - 1; i >= 0; i--) {
        const enemy = e.enemies[i];
        const dx = CENTER - enemy.x;
        const dy = CENTER - enemy.y;
        const dist = Math.hypot(dx, dy);

        if (dist < KERNEL_RADIUS) {
          e.kernelHp -= 15;
          e.enemies.splice(i, 1);
          addLog(`¡ALERTA! Virus llegó al Kernel (-15%)`, '#ef4444');
          
          if (e.kernelHp <= 0) {
            e.kernelHp = 0; e.isPlaying = false;
            setGameState('gameover'); return;
          }
        } else {
          enemy.x += (dx / dist) * enemy.speed * dt;
          enemy.y += (dy / dist) * enemy.speed * dt;
        }
      }

      // 3. Torres disparan
      e.towers.forEach(tower => {
        tower.cooldown -= dt;
        if (tower.cooldown <= 0) {
          const inRange = e.enemies.filter(en => Math.hypot(en.x - tower.x, en.y - tower.y) < 140);
          
          if (inRange.length > 0) {
            let target = inRange[0];
            let reason = '';

            if (tower.type === 'FCFS') {
              target = inRange.reduce((min, en) => en.id < min.id ? en : min, inRange[0]);
              reason = 'llegó primero';
            } else if (tower.type === 'SJF') {
              target = inRange.reduce((min, en) => en.hp < min.hp ? en : min, inRange[0]);
              reason = `menor HP (${target.hp})`;
            } else if (tower.type === 'PRIORITY') {
              target = inRange.reduce((min, en) => {
                const d1 = Math.hypot(min.x - CENTER, min.y - CENTER);
                const d2 = Math.hypot(en.x - CENTER, en.y - CENTER);
                return d2 < d1 ? en : min;
              }, inRange[0]);
              reason = 'más cercano al Kernel';
            } else if (tower.type === 'RR') {
              target = inRange[Math.floor(Math.random() * inRange.length)];
              reason = 'turno Round Robin';
            }

            tower.cooldown = tower.type === 'RR' ? 0.3 : 0.9;
            e.projectiles.push({ id: e.nextId++, x: tower.x, y: tower.y, targetId: target.id, color: TOWER_COLORS[tower.type] });
            
            addLog(`${TOWER_ICONS[tower.type]} ${tower.type} → ataca porque ${reason}`, TOWER_COLORS[tower.type]);
          }
        }
      });

      // 4. Mover Proyectiles
      for (let i = e.projectiles.length - 1; i >= 0; i--) {
        const p = e.projectiles[i];
        const target = e.enemies.find(en => en.id === p.targetId);
        if (!target) { e.projectiles.splice(i, 1); continue; }
        
        const dx = target.x - p.x; const dy = target.y - p.y;
        const dist = Math.hypot(dx, dy);
        
        if (dist < 15) {
          target.hp -= 20;
          if (target.hp <= 0) {
            e.currency += 20;
            e.enemies = e.enemies.filter(en => en.id !== target.id);
          }
          e.projectiles.splice(i, 1);
        } else {
          p.x += (dx / dist) * 500 * dt;
          p.y += (dy / dist) * 500 * dt;
        }
      }

      // 5. Verificar fin de oleada
      if (e.enemiesToSpawn === 0 && e.enemies.length === 0) {
        if (e.waveIndex < WAVES.length - 1) {
          e.waveIndex++;
          addLog(`¡Oleada superada! Siguiente: ${WAVES[e.waveIndex].name}`, '#22c55e');
          e.currency += 100; // Bonus
          startWave(e.waveIndex);
        } else {
          e.isPlaying = false;
          setGameState('won');
          return;
        }
      }

      setTick(t => t + 1);
      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState]);

  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedTower || gameState !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left; const y = e.clientY - rect.top;
    
    if (Math.hypot(x - CENTER, y - CENTER) < KERNEL_RADIUS + 30) return;
    if (engine.current.towers.some(t => Math.hypot(x - t.x, y - t.y) < 50)) return;
    
    const cost = TOWER_COSTS[selectedTower];
    if (engine.current.currency >= cost) {
      engine.current.currency -= cost;
      engine.current.towers.push({ id: engine.current.nextId++, type: selectedTower, x, y, cooldown: 0 });
      setSelectedTower(null);
      addLog(`Torre ${selectedTower} desplegada.`, TOWER_COLORS[selectedTower]);
      setTick(t => t + 1);
    }
  };

  const { enemies, towers, projectiles, kernelHp, currency, waveIndex } = engine.current;
  const currentWave = WAVES[waveIndex];

  return (
    <section className="relative py-12 bg-[#05060a] border-t border-white/5 min-h-[700px] flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex justify-between items-end mb-6 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-3xl font-black text-white flex items-center gap-3">
              <Shield className="text-cyan-400" size={32} /> Defiende el Kernel
            </h2>
            <p className="text-slate-400 text-sm mt-1">Campaña: {currentWave ? currentWave.name : 'Iniciando...'}</p>
          </div>
          
          {gameState === 'playing' && (
            <div className="flex gap-6 items-center">
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">Kernel</span>
                <div className="flex items-center gap-2 text-red-400 font-bold text-xl"><Heart size={20} /> {kernelHp}%</div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">MHz</span>
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xl"><Zap size={20} /> {currency}</div>
              </div>
            </div>
          )}
        </div>

        {gameState === 'playing' && (
          <div className="w-full flex flex-col lg:flex-row gap-6 items-start justify-center">
            
            {/* TABLERO */}
            <div className="relative rounded-2xl border-2 border-cyan-500/30 overflow-hidden bg-[#0a0f1c] shadow-[0_0_50px_rgba(34,211,238,0.1)]" 
                 style={{ width: BOARD_SIZE, height: BOARD_SIZE }}>
              
              <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ 
                backgroundImage: `linear-gradient(#22d3ee 1px, transparent 1px), linear-gradient(90deg, #22d3ee 1px, transparent 1px)`, 
                backgroundSize: '50px 50px'
              }} />

              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-24 h-24 bg-cyan-900/50 border-2 border-cyan-400 rounded-full shadow-[0_0_40px_rgba(34,211,238,0.4)] z-10">
                <Server size={32} className="text-cyan-300 mb-1" />
                <span className="text-[10px] text-cyan-200 font-bold uppercase tracking-widest">Kernel</span>
              </div>

              {towers.map(t => (
                <div key={t.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-12 h-12 rounded-lg border-2 border-white/20 shadow-lg z-10" 
                     style={{ left: t.x, top: t.y, backgroundColor: `${TOWER_COLORS[t.type]}44` }}>
                  <span className="text-xl">{TOWER_ICONS[t.type]}</span>
                </div>
              ))}

              {projectiles.map(p => (
                <div key={p.id} className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 z-20"
                     style={{ left: p.x, top: p.y, backgroundColor: p.color, boxShadow: `0 0 10px ${p.color}` }} />
              ))}

              {enemies.map(e => (
                <div key={e.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10" style={{ left: e.x, top: e.y }}>
                  <div className="relative flex items-center justify-center w-10 h-10 rounded-full border-2 border-red-500 bg-red-900/50 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                    <span className="text-xl">{e.emoji}</span>
                    <div className="absolute -bottom-2 w-10 h-1.5 bg-black rounded overflow-hidden">
                      <div className="h-full bg-red-500" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
                    </div>
                  </div>
                </div>
              ))}

              <div className="absolute inset-0 z-0 cursor-crosshair" onClick={handleBoardClick} />
            </div>

            {/* TIENDA Y LOG */}
            <div className="flex flex-col gap-4 w-full lg:w-80">
              
              {/* TIENDA */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2"><Crosshair size={18} className="text-cyan-400"/> Algoritmos</h3>
                <div className="grid grid-cols-1 gap-2">
                  {(['FCFS', 'SJF', 'PRIORITY', 'RR'] as const).map(type => (
                    <button key={type} onClick={() => setSelectedTower(type)} disabled={currency < TOWER_COSTS[type]}
                      className={`flex items-center justify-between p-2 rounded-lg border text-left text-xs transition-all ${selectedTower === type ? 'border-cyan-400 bg-cyan-900/30 ring-1 ring-cyan-400' : 'border-slate-700 bg-slate-800'} ${currency < TOWER_COSTS[type] ? 'opacity-50' : ''}`}>
                      <div className="flex items-center gap-2"><span className="text-lg">{TOWER_ICONS[type]}</span><span className="text-white font-bold">{type}</span></div>
                      <div className="text-cyan-400 font-bold">{TOWER_COSTS[type]}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* LOG DE DECISIONES */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4 flex-1">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2 text-sm"><Terminal size={16} className="text-green-400"/> Planificador (Log)</h3>
                <div className="flex flex-col gap-2 max-h-[200px] overflow-hidden">
                  {logs.map(log => (
                    <div key={log.id} className="text-[10px] font-mono border-l-2 pl-2 animate-fadeIn" style={{ borderColor: log.color }}>
                      <span className="text-slate-500">[{log.time}]</span> <span style={{ color: log.color }}>{log.text}</span>
                    </div>
                  ))}
                  {logs.length === 0 && <div className="text-xs text-slate-600 italic text-center">Esperando acciones...</div>}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-3xl p-12 max-w-lg w-full text-center shadow-[0_0_50px_rgba(34,211,238,0.2)]">
            <Shield size={80} className="mx-auto text-cyan-400 mb-6 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-3">Fase 1: Modo Campaña</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              Viaja por las eras de los Sistemas Operativos. Despliega torres y observa en el Log cómo el planificador toma decisiones en tiempo real.
            </p>
            <button onClick={startGame} className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105 shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              <Play size={24} /> INICIAR CAMPAÑA
            </button>
          </div>
        )}

        {gameState === 'won' && (
          <div className="bg-[#0f172a] border-2 border-green-500 rounded-3xl p-12 max-w-lg w-full text-center animate-fadeIn">
            <Cpu size={80} className="mx-auto text-green-400 mb-6" />
            <h3 className="text-3xl font-black text-white mb-2">¡CAMPAÑA COMPLETADA!</h3>
            <p className="text-slate-300 mb-8">Has sobrevivido a todas las eras del museo.</p>
            <button onClick={() => setGameState('idle')} className="w-full py-4 bg-green-500 hover:bg-green-400 text-black font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <RotateCcw size={20} /> VOLVER A JUGAR
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="bg-[#0f172a] border-2 border-red-500 rounded-3xl p-12 max-w-lg w-full text-center animate-fadeIn">
            <Heart size={80} className="mx-auto text-red-500 mb-6" />
            <h3 className="text-3xl font-black text-white mb-2">KERNEL COMPROMETIDO</h3>
            <p className="text-slate-300 mb-8">Los virus han llegado al centro del sistema.</p>
            <button onClick={startGame} className="w-full py-4 bg-red-500 hover:bg-red-400 text-white font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2">
              <RotateCcw size={20} /> REINTENTAR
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