import { useState, useEffect, useRef } from 'react';
import { Shield, Play, RotateCcw, Cpu, Heart, Zap, Crosshair, Server, Activity, Lock, AlertTriangle, Trophy } from 'lucide-react';

interface Enemy { id: number; x: number; y: number; hp: number; maxHp: number; speed: number; color: string; emoji: string; isBoss?: boolean; }
interface Tower { id: number; type: 'FCFS' | 'SJF' | 'PRIORITY' | 'RR'; x: number; y: number; cooldown: number; disabled: number; }
interface Projectile { id: number; x: number; y: number; targetId: number; color: string; }

const BOARD_SIZE = 500;
const CENTER = BOARD_SIZE / 2;
const KERNEL_RADIUS = 40;
const TOWER_COSTS = { FCFS: 50, SJF: 80, PRIORITY: 100, RR: 120 };
const TOWER_COLORS = { FCFS: '#3b82f6', SJF: '#22c55e', PRIORITY: '#f59e0b', RR: '#a855f7' };
const TOWER_ICONS = { FCFS: '🚶', SJF: '⚡', PRIORITY: '⭐', RR: '🔄' };

const CINEMATIC_LINES = [
  '1969. Unix is born. The age of text begins.',
  '1984. The GUI revolution. Windows become reality.',
  '1995. Windows 95 conquers the world.',
  '2007. The mobile era. Everything is touch.',
  '2024. The AI awakens.',
  'AND NOW... THE FINAL BATTLE FOR THE KERNEL.'
];

export default function DefiendeElKernel() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'cinematic' | 'bossBattle' | 'won' | 'gameover'>('idle');
  const [selectedTower, setSelectedTower] = useState<'FCFS' | 'SJF' | 'PRIORITY' | 'RR' | null>(null);
  const [tick, setTick] = useState(0);
  const [cinematicStep, setCinematicStep] = useState(0);
  const [screenShake, setScreenShake] = useState(false);
  
  // ESTADÍSTICAS PARA EL DASHBOARD
  const [stats, setStats] = useState({
    terminated: 0,
    contextSwitches: 0,
    mutexLocks: 0,
    cpuLoad: 0,
    killsByTower: { FCFS: 0, SJF: 0, PRIORITY: 0, RR: 0 }
  });

  const engine = useRef({
    enemies: [] as Enemy[],
    towers: [] as Tower[],
    projectiles: [] as Projectile[],
    kernelHp: 100,
    currency: 150,
    wave: 1,
    enemiesToSpawn: 0,
    spawnTimer: 0,
    nextId: 0,
    lastTime: 0,
    isPlaying: false,
    bossSpawned: false,
    bossLastAttack: 0,
  });

  const requestRef = useRef<number>();

  // --- CINEMÁTICA ---
  useEffect(() => {
    if (gameState !== 'cinematic') return;
    if (cinematicStep < CINEMATIC_LINES.length - 1) {
      const timer = setTimeout(() => setCinematicStep(s => s + 1), 2000);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        // INICIAR BATALLA FINAL
        engine.current.enemies = [];
        engine.current.enemiesToSpawn = 0;
        engine.current.bossSpawned = true;
        // Spawn Boss
        engine.current.enemies.push({
          id: engine.current.nextId++,
          x: CENTER, y: 50,
          hp: 500, maxHp: 500,
          speed: 10,
          color: '#ef4444',
          emoji: '👹',
          isBoss: true
        });
        setGameState('bossBattle');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [gameState, cinematicStep]);

  const startGame = () => {
    engine.current = {
      enemies: [], towers: [], projectiles: [],
      kernelHp: 100, currency: 150, wave: 1, enemiesToSpawn: 10,
      spawnTimer: 0, nextId: 0, lastTime: 0, isPlaying: true,
      bossSpawned: false, bossLastAttack: 0,
    };
    setStats({ terminated: 0, contextSwitches: 0, mutexLocks: 0, cpuLoad: 0, killsByTower: { FCFS: 0, SJF: 0, PRIORITY: 0, RR: 0 } });
    setSelectedTower(null);
    setCinematicStep(0);
    setGameState('playing');
  };

  // --- BUCLE DEL JUEGO ---
  useEffect(() => {
    if (gameState !== 'playing' && gameState !== 'bossBattle') return;

    const loop = (time: number) => {
      const e = engine.current;
      if (!e.isPlaying) return;

      if (!e.lastTime) e.lastTime = time;
      const dt = Math.min((time - e.lastTime) / 1000, 0.1);
      e.lastTime = time;

      // 1. Generar Enemigos Normales
      if (gameState === 'playing' && e.enemiesToSpawn > 0) {
        e.spawnTimer -= dt;
        if (e.spawnTimer <= 0) {
          e.spawnTimer = Math.max(0.4, 1.5 - (e.wave * 0.2));
          const edge = Math.floor(Math.random() * 4);
          let x = 0, y = 0;
          if (edge === 0) { x = Math.random() * BOARD_SIZE; y = -30; }
          else if (edge === 1) { x = BOARD_SIZE + 30; y = Math.random() * BOARD_SIZE; }
          else if (edge === 2) { x = Math.random() * BOARD_SIZE; y = BOARD_SIZE + 30; }
          else { x = -30; y = Math.random() * BOARD_SIZE; }

          e.enemies.push({
            id: e.nextId++, x, y,
            hp: 20 + e.wave * 10, maxHp: 20 + e.wave * 10,
            speed: 40 + e.wave * 5,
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
          e.kernelHp -= enemy.isBoss ? 50 : 10;
          e.enemies.splice(i, 1);
          setScreenShake(true);
          setTimeout(() => setScreenShake(false), 300);
          
          if (e.kernelHp <= 0) {
            e.kernelHp = 0; e.isPlaying = false;
            setGameState('gameover'); return;
          }
        } else {
          enemy.x += (dx / dist) * enemy.speed * dt;
          enemy.y += (dy / dist) * enemy.speed * dt;
        }

        // FASE 2 DEL JEFE: Atacar torres
        if (enemy.isBoss && gameState === 'bossBattle') {
          if (time - e.bossLastAttack > 3000) {
            e.bossLastAttack = time;
            const targetTower = e.towers[Math.floor(Math.random() * e.towers.length)];
            if (targetTower) {
              targetTower.disabled = 3; // Desactivada por 3 segs
            }
          }
        }
      }

      // 3. Torres disparan
      e.towers.forEach(tower => {
        if (tower.disabled > 0) {
          tower.disabled -= dt;
          return;
        }
        tower.cooldown -= dt;
        if (tower.cooldown <= 0) {
          const inRange = e.enemies.filter(en => Math.hypot(en.x - tower.x, en.y - tower.y) < 140);
          if (inRange.length > 0) {
            let target = inRange[0];
            if (tower.type === 'FCFS') target = inRange.reduce((min, en) => en.id < min.id ? en : min, inRange[0]);
            else if (tower.type === 'SJF') target = inRange.reduce((min, en) => en.hp < min.hp ? en : min, inRange[0]);
            else if (tower.type === 'PRIORITY') target = inRange.reduce((min, en) => {
              const d1 = Math.hypot(min.x - CENTER, min.y - CENTER);
              const d2 = Math.hypot(en.x - CENTER, en.y - CENTER);
              return d2 < d1 ? en : min;
            }, inRange[0]);
            else if (tower.type === 'RR') target = inRange[Math.floor(Math.random() * inRange.length)];

            tower.cooldown = tower.type === 'RR' ? 0.25 : 0.8;
            e.projectiles.push({ id: e.nextId++, x: tower.x, y: tower.y, targetId: target.id, color: TOWER_COLORS[tower.type] });
            
            setStats(s => ({ ...s, contextSwitches: s.contextSwitches + 1, cpuLoad: Math.min(100, s.cpuLoad + 2) }));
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
            e.currency += target.isBoss ? 500 : 15;
            e.enemies = e.enemies.filter(en => en.id !== target.id);
            setStats(s => ({ ...s, terminated: s.terminated + 1 }));
          }
          e.projectiles.splice(i, 1);
        } else {
          p.x += (dx / dist) * 500 * dt;
          p.y += (dy / dist) * 500 * dt;
        }
      }

      // Decaimiento de CPU Load
      setStats(s => ({ ...s, cpuLoad: Math.max(10, s.cpuLoad - 0.5) }));

      // 5. Verificar transición a cinemática
      if (gameState === 'playing' && e.enemiesToSpawn === 0 && e.enemies.length === 0 && e.wave === 3) {
        e.isPlaying = false;
        setGameState('cinematic');
        return;
      }

      // 6. Verificar victoria final
      if (gameState === 'bossBattle' && e.enemies.length === 0 && e.bossSpawned) {
        e.isPlaying = false;
        setGameState('won');
        return;
      }

      setTick(t => t + 1);
      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState]);

  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedTower || (gameState !== 'playing' && gameState !== 'bossBattle')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left; const y = e.clientY - rect.top;
    if (Math.hypot(x - CENTER, y - CENTER) < KERNEL_RADIUS + 30) return;
    if (engine.current.towers.some(t => Math.hypot(x - t.x, y - t.y) < 50)) return;
    const cost = TOWER_COSTS[selectedTower];
    if (engine.current.currency >= cost) {
      engine.current.currency -= cost;
      engine.current.towers.push({ id: engine.current.nextId++, type: selectedTower, x, y, cooldown: 0, disabled: 0 });
      setSelectedTower(null);
      setTick(t => t + 1);
    }
  };

  const { enemies, towers, projectiles, kernelHp, currency, wave } = engine.current;
  const boss = enemies.find(e => e.isBoss);
  const bossPhase = boss ? (boss.hp > 333 ? 1 : boss.hp > 166 ? 2 : 3) : 1;

  return (
    <section className={`relative py-12 bg-[#05060a] border-t border-white/5 min-h-[700px] flex flex-col items-center justify-center font-sans overflow-hidden ${screenShake ? 'animate-shake' : ''}`}>
      
      {/* CINEMÁTICA */}
      {gameState === 'cinematic' && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center p-8 animate-fadeIn">
          <div className="text-cyan-500 font-mono text-sm mb-8 animate-pulse">SYSTEM LOG • TIMELINE RESTORED</div>
          <h2 className="text-3xl md:text-5xl font-black text-white text-center mb-12 max-w-3xl leading-tight">
            {CINEMATIC_LINES[cinematicStep]}
          </h2>
          <div className="flex gap-2">
            {CINEMATIC_LINES.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i <= cinematicStep ? 'bg-cyan-400' : 'bg-slate-800'}`} />
            ))}
          </div>
        </div>
      )}

      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex justify-between items-end mb-6 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-3xl font-black text-white flex items-center gap-3">
              <Shield className="text-cyan-400" size={32} /> 
              {gameState === 'bossBattle' ? 'SINGULARITY AWAKENS' : 'Defiende el Kernel'}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {gameState === 'bossBattle' ? 'La batalla final por la historia de los SO.' : 'Despliega torres basadas en algoritmos.'}
            </p>
          </div>
          {(gameState === 'playing' || gameState === 'bossBattle') && (
            <div className="flex gap-6 items-center">
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">Kernel</span>
                <div className={`flex items-center gap-2 font-bold text-xl ${kernelHp < 30 ? 'text-red-500 animate-pulse' : 'text-red-400'}`}>
                  <Heart size={20} /> {Math.max(0, kernelHp)}%
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">MHz</span>
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-xl"><Zap size={20} /> {currency}</div>
              </div>
            </div>
          )}
        </div>

        {(gameState === 'playing' || gameState === 'bossBattle') && (
          <div className="w-full flex flex-col lg:flex-row gap-6 items-start justify-center">
            
            {/* DASHBOARD (Estadísticas en vivo) */}
            <div className="w-full lg:w-48 bg-[#0f172a] border border-slate-700 rounded-xl p-3 shrink-0">
              <div className="text-[10px] font-mono text-slate-400 mb-3 border-b border-slate-800 pb-1">SISTEMA EN VIVO</div>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1"><span>Procesos Terminados</span> <span className="text-green-400">{stats.terminated}</span></div>
                  <div className="w-full h-1 bg-slate-800 rounded"><div className="h-full bg-green-500 rounded" style={{width: `${Math.min(100, stats.terminated * 2)}%`}} /></div>
                </div>
                
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1"><span>Context Switches</span> <span className="text-cyan-400">{stats.contextSwitches}</span></div>
                  <div className="w-full h-1 bg-slate-800 rounded"><div className="h-full bg-cyan-500 rounded" style={{width: `${Math.min(100, stats.contextSwitches / 5)}%`}} /></div>
                </div>
                
                <div>
                  <div className="flex justify-between text-[10px] text-slate-400 mb-1"><span>CPU Load</span> <span className="text-orange-400">{Math.round(stats.cpuLoad)}%</span></div>
                  <div className="w-full h-1 bg-slate-800 rounded"><div className="h-full bg-orange-500 rounded transition-all" style={{width: `${stats.cpuLoad}%`}} /></div>
                </div>
                
                <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-2 border-t border-slate-800">
                  <Lock size={10} /> Mutex: <span className={stats.mutexLocks > 0 ? 'text-red-400' : 'text-green-400'}>{stats.mutexLocks > 0 ? 'BLOQUEADO' : 'LIBRE'}</span>
                </div>
              </div>
            </div>

            {/* TABLERO */}
            <div className={`relative rounded-2xl border-2 overflow-hidden bg-[#0a0f1c] transition-all duration-500 ${gameState === 'bossBattle' ? 'border-red-500/50 shadow-[0_0_80px_rgba(239,68,68,0.3)]' : 'border-cyan-500/30 shadow-[0_0_50px_rgba(34,211,238,0.1)]'}`} 
                 style={{ width: BOARD_SIZE, height: BOARD_SIZE }}>
              
              <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ 
                backgroundImage: `linear-gradient(${gameState === 'bossBattle' ? '#ef4444' : '#22d3ee'} 1px, transparent 1px), linear-gradient(90deg, ${gameState === 'bossBattle' ? '#ef4444' : '#22d3ee'} 1px, transparent 1px)`, 
                backgroundSize: '50px 50px'
              }} />

              {/* Kernel */}
              <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-24 h-24 rounded-full z-10 transition-all ${kernelHp < 30 ? 'bg-red-900/80 border-2 border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.8)] animate-pulse' : 'bg-cyan-900/50 border-2 border-cyan-400 shadow-[0_0_40px_rgba(34,211,238,0.4)]'}`}>
                <Server size={32} className={kernelHp < 30 ? 'text-red-300' : 'text-cyan-300'} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Kernel</span>
              </div>

              {/* Torres */}
              {towers.map(t => (
                <div key={t.id} className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-12 h-12 rounded-lg border-2 border-white/20 shadow-lg z-10 ${t.disabled > 0 ? 'opacity-30 grayscale' : ''}`} 
                     style={{ left: t.x, top: t.y, backgroundColor: `${TOWER_COLORS[t.type]}44` }}>
                  <span className="text-xl">{TOWER_ICONS[t.type]}</span>
                  {t.disabled > 0 && <div className="absolute text-[8px] text-red-400 font-bold">OFF</div>}
                </div>
              ))}

              {/* Proyectiles */}
              {projectiles.map(p => (
                <div key={p.id} className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 z-20"
                     style={{ left: p.x, top: p.y, backgroundColor: p.color, boxShadow: `0 0 10px ${p.color}` }} />
              ))}

              {/* Enemigos y Jefe */}
              {enemies.map(e => (
                <div key={e.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10" style={{ left: e.x, top: e.y }}>
                  {e.isBoss ? (
                    <div className={`relative flex items-center justify-center rounded-full border-4 ${bossPhase === 3 ? 'w-32 h-32 animate-pulse border-purple-500' : bossPhase === 2 ? 'w-28 h-28 border-red-500' : 'w-24 h-24 border-orange-500'} bg-black shadow-[0_0_50px_currentColor]`}>
                      <span className="text-5xl">{e.emoji}</span>
                      <div className="absolute -bottom-4 w-32 h-3 bg-black rounded overflow-hidden border border-white/30">
                        <div className="h-full bg-red-500 transition-all" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
                      </div>
                      <span className="absolute -top-6 text-[10px] font-bold text-red-400 bg-black px-2 rounded">PHASE {bossPhase}</span>
                    </div>
                  ) : (
                    <div className="relative flex items-center justify-center w-10 h-10 rounded-full border-2 border-red-500 bg-red-900/50 shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                      <span className="text-xl">{e.emoji}</span>
                      <div className="absolute -bottom-2 w-10 h-1.5 bg-black rounded overflow-hidden">
                        <div className="h-full bg-red-500" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              <div className="absolute inset-0 z-0 cursor-crosshair" onClick={handleBoardClick} />
            </div>

            {/* TIENDA */}
            <div className="flex flex-col gap-4 w-full lg:w-64">
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-3">
                <h3 className="text-white font-bold mb-3 text-sm flex items-center gap-2"><Crosshair size={16} className="text-cyan-400"/> Algoritmos</h3>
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
            </div>

          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-3xl p-10 max-w-lg w-full text-center">
            <Shield size={72} className="mx-auto text-cyan-400 mb-4" />
            <h3 className="text-2xl font-black text-white mb-3">Defiende el Kernel</h3>
            <p className="text-slate-400 text-sm mb-6">Despliega torres de planificación. Sobrevive 3 oleadas y derrota al Jefe Final.</p>
            <button onClick={startGame} className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black rounded-xl hover:scale-105 transition-all">
              <Play size={20} className="inline mr-2"/> INICIAR
            </button>
          </div>
        )}

        {/* HALL OF FAME */}
        {gameState === 'won' && (
          <div className="bg-gradient-to-br from-[#0f172a] to-[#1a1a2e] border-2 border-yellow-500 rounded-3xl p-8 max-w-2xl w-full text-center animate-fadeIn shadow-[0_0_80px_rgba(234,179,8,0.3)]">
            <Trophy size={64} className="mx-auto text-yellow-400 mb-4 drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]" />
            <h3 className="text-3xl font-black text-white mb-1">KERNEL DEFENDED</h3>
            <p className="text-yellow-400 font-mono text-sm mb-6">HISTORY IS SAFE</p>
            
            <div className="grid grid-cols-2 gap-4 text-left mb-6">
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">Procesos Terminados</div>
                <div className="text-2xl font-black text-green-400">{stats.terminated}</div>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">Context Switches</div>
                <div className="text-2xl font-black text-cyan-400">{stats.contextSwitches}</div>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">Kernel Restante</div>
                <div className="text-2xl font-black text-red-400">{Math.max(0, kernelHp)}%</div>
              </div>
              <div className="bg-black/40 p-3 rounded-lg border border-white/10">
                <div className="text-[10px] text-slate-400 uppercase">Torres Desplegadas</div>
                <div className="text-2xl font-black text-purple-400">{towers.length}</div>
              </div>
            </div>

            <button onClick={() => setGameState('idle')} className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-xl hover:scale-105 transition-all">
              <RotateCcw size={18} className="inline mr-2"/> JUGAR DE NUEVO
            </button>
          </div>
        )}

        {gameState === 'gameover' && (
          <div className="bg-[#0f172a] border-2 border-red-500 rounded-3xl p-10 max-w-lg w-full text-center animate-fadeIn shadow-[0_0_80px_rgba(239,68,68,0.3)]">
            <AlertTriangle size={72} className="mx-auto text-red-500 mb-4 animate-pulse" />
            <h3 className="text-3xl font-black text-white mb-2">KERNEL COMPROMETIDO</h3>
            <p className="text-slate-400 mb-6">Los virus han llegado al centro del sistema.</p>
            <button onClick={startGame} className="w-full py-3 bg-red-500 hover:bg-red-400 text-white font-black rounded-xl hover:scale-105 transition-all">
              <RotateCcw size={18} className="inline mr-2"/> REINTENTAR
            </button>
          </div>
        )}

      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .animate-shake { animation: shake 0.4s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
      `}</style>
    </section>
  );
}