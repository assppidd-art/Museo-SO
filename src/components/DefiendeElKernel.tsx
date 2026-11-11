import { useState, useEffect, useRef } from 'react';
import { Shield, Play, RotateCcw, Cpu, Heart, Zap, Crosshair, Server, Terminal, Skull, PauseCircle, BatteryCharging, Trophy, AlertTriangle } from 'lucide-react';

// --- TIPOS ---
type EnemyType = 'normal' | 'fast' | 'tank' | 'boss';

interface Enemy {
  id: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  speed: number;
  baseSpeed: number;
  color: string;
  emoji: string;
  type: EnemyType;
  isSlowed: boolean;
  phase?: number; // Para el jefe
}

interface Tower {
  id: number;
  type: 'FCFS' | 'SJF' | 'PRIORITY' | 'RR';
  x: number;
  y: number;
  cooldown: number;
  disabled: number; // Fase 2 del jefe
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

const WAVES = [
  { id: 1, name: '1969 · MODO TEXTO', enemyCount: 8, enemySpeed: 40, enemyHp: 20 },
  { id: 2, name: '1984 · NACEN LAS GUI', enemyCount: 12, enemySpeed: 55, enemyHp: 40 },
  { id: 3, name: '1995 · WINDOWS 95', enemyCount: 15, enemySpeed: 70, enemyHp: 60 },
];

const SKILL_COOLDOWNS = { SIGKILL: 15, DEFRAG: 20, REBOOT: 30 };

const CINEMATIC_LINES = [
  '1969. UNIX. El nacimiento de la era del texto.',
  '1984. MACINTOSH. La revolución de las ventanas.',
  '1995. WINDOWS 95. El imperio del escritorio.',
  '2007. IPHONE. El mundo se vuelve táctil.',
  '2024. IA GENERATIVA. El futuro es ahora.',
  '⚠️ SINGULARITY HA DESPERTADO ⚠️'
];

export default function DefiendeElKernel() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'cinematic' | 'bossBattle' | 'won' | 'gameover'>('idle');
  const [selectedTower, setSelectedTower] = useState<'FCFS' | 'SJF' | 'PRIORITY' | 'RR' | null>(null);
  const [tick, setTick] = useState(0); 
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [cinematicStep, setCinematicStep] = useState(0);
  const [screenShake, setScreenShake] = useState(false);
  
  // Estados de Habilidades
  const [skillCooldowns, setSkillCooldowns] = useState({ SIGKILL: 0, DEFRAG: 0, REBOOT: 0 });

  // Stats para el Hall of Fame
  const [stats, setStats] = useState({ terminated: 0, contextSwitches: 0, towersBuilt: 0 });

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
    defragActive: false,
    defragTimer: 0,
    skillCd: { SIGKILL: 0, DEFRAG: 0, REBOOT: 0 },
    bossSpawned: false,
    bossLastAttack: 0,
  });

  const requestRef = useRef<number>();

  // --- LÓGICA DE LA CINEMÁTICA ---
  useEffect(() => {
    if (gameState !== 'cinematic') return;
    
    if (cinematicStep < CINEMATIC_LINES.length - 1) {
      const timer = setTimeout(() => setCinematicStep(s => s + 1), 2500);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        // INICIAR BATALLA FINAL
        engine.current.enemies = [];
        engine.current.bossSpawned = true;
        engine.current.enemies.push({
          id: engine.current.nextId++,
          x: CENTER, y: 50,
          hp: 500, maxHp: 500,
          speed: 15, baseSpeed: 15,
          color: '#ef4444', emoji: '👹', type: 'boss', isSlowed: false, phase: 1
        });
        setGameState('bossBattle');
        addLog('SINGULARITY HA APARECIDO.', '#ef4444');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [gameState, cinematicStep]);

  const addLog = (text: string, color: string) => {
    setLogs(prev => {
      const newLog = {
        id: Date.now() + Math.random(),
        time: new Date().toLocaleTimeString('es', { minute: '2-digit', second: '2-digit' }),
        text,
        color
      };
      return [newLog, ...prev].slice(0, 6);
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
      defragActive: false, defragTimer: 0,
      skillCd: { SIGKILL: 0, DEFRAG: 0, REBOOT: 0 },
      bossSpawned: false, bossLastAttack: 0
    };
    setSelectedTower(null);
    setLogs([]);
    setSkillCooldowns({ SIGKILL: 0, DEFRAG: 0, REBOOT: 0 });
    setStats({ terminated: 0, contextSwitches: 0, towersBuilt: 0 });
    setCinematicStep(0);
    setGameState('playing');
    addLog('Sistema iniciado. Habilidades listas (Q, W, E).', '#22d3ee');
  };

  // --- HABILIDADES ---
  const activateSkill = (skill: keyof typeof SKILL_COOLDOWNS) => {
    const e = engine.current;
    if ((gameState !== 'playing' && gameState !== 'bossBattle') || e.skillCd[skill] > 0) return;

    if (skill === 'SIGKILL') {
      if (e.enemies.length === 0) return;
      const closest = e.enemies.reduce((min, en) => {
        const d1 = Math.hypot(min.x - CENTER, min.y - CENTER);
        const d2 = Math.hypot(en.x - CENTER, en.y - CENTER);
        return d2 < d1 ? en : min;
      }, e.enemies[0]);
      
      e.enemies = e.enemies.filter(en => en.id !== closest.id);
      e.currency += 20;
      setStats(s => ({ ...s, terminated: s.terminated + 1 }));
      addLog(`💀 SIGKILL ejecutado: Enemigo eliminado.`, '#ef4444');
      
    } else if (skill === 'DEFRAG') {
      e.defragActive = true;
      e.defragTimer = 4;
      addLog(`💤 DEFRAG: Enemigos ralentizados 4s.`, '#a855f7');
      
    } else if (skill === 'REBOOT') {
      e.kernelHp = Math.min(100, e.kernelHp + 20);
      addLog(`🔋 REBOOT: Kernel restaurado +20%.`, '#22c55e');
    }

    e.skillCd[skill] = SKILL_COOLDOWNS[skill];
    setTick(t => t + 1);
  };

  useEffect(() => {
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (gameState !== 'playing' && gameState !== 'bossBattle') return;
      const k = ev.key.toLowerCase();
      if (k === 'q') activateSkill('SIGKILL');
      if (k === 'w') activateSkill('DEFRAG');
      if (k === 'e') activateSkill('REBOOT');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  // --- BUCLE DEL JUEGO ---
  useEffect(() => {
    if (gameState !== 'playing' && gameState !== 'bossBattle') return;

    const loop = (time: number) => {
      const e = engine.current;
      if (!e.isPlaying) return;

      if (!e.lastTime) e.lastTime = time;
      const dt = Math.min((time - e.lastTime) / 1000, 0.1);
      e.lastTime = time;

      // Actualizar cooldowns
      let cdChanged = false;
      (['SIGKILL', 'DEFRAG', 'REBOOT'] as const).forEach(k => {
        if (e.skillCd[k] > 0) {
          e.skillCd[k] = Math.max(0, e.skillCd[k] - dt);
          cdChanged = true;
        }
      });
      if (cdChanged) {
        setSkillCooldowns({
          SIGKILL: Math.ceil(e.skillCd.SIGKILL),
          DEFRAG: Math.ceil(e.skillCd.DEFRAG),
          REBOOT: Math.ceil(e.skillCd.REBOOT)
        });
      }

      // Actualizar DEFRAG
      if (e.defragActive) {
        e.defragTimer -= dt;
        if (e.defragTimer <= 0) {
          e.defragActive = false;
          addLog(`Efecto DEFRAG terminado.`, '#a855f7');
        }
      }

      // 1. Generar Enemigos (solo en modo campaña)
      if (gameState === 'playing' && e.enemiesToSpawn > 0) {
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

          const rand = Math.random();
          let type: EnemyType = 'normal';
          let emoji = '🦠';
          let hpMult = 1;
          let speedMult = 1;
          let color = '#f97316';

          if (rand > 0.85) { type = 'tank'; emoji = '🛡️'; hpMult = 2.5; speedMult = 0.6; color = '#3b82f6'; }
          else if (rand > 0.65) { type = 'fast'; emoji = '⚡'; hpMult = 0.5; speedMult = 1.8; color = '#eab308'; }

          e.enemies.push({
            id: e.nextId++, x, y,
            hp: waveData.enemyHp * hpMult, maxHp: waveData.enemyHp * hpMult,
            speed: waveData.enemySpeed * speedMult, baseSpeed: waveData.enemySpeed * speedMult,
            color, emoji, type, isSlowed: false
          });
          e.enemiesToSpawn--;
        }
      }

      // 2. Mover Enemigos y lógica del Jefe
      for (let i = e.enemies.length - 1; i >= 0; i--) {
        const enemy = e.enemies[i];
        const dx = CENTER - enemy.x;
        const dy = CENTER - enemy.y;
        const dist = Math.hypot(dx, dy);

        if (dist < KERNEL_RADIUS) {
          e.kernelHp -= enemy.type === 'boss' ? 50 : 15;
          e.enemies.splice(i, 1);
          setScreenShake(true);
          setTimeout(() => setScreenShake(false), 300);
          addLog(`¡ALERTA! Un virus llegó al Kernel.`, '#ef4444');
          
          if (e.kernelHp <= 0) {
            e.kernelHp = 0; e.isPlaying = false;
            setGameState('gameover'); return;
          }
        } else {
          let currentSpeed = e.defragActive ? enemy.baseSpeed * 0.5 : enemy.baseSpeed;
          
          // LÓGICA DEL JEFE FINAL
          if (enemy.type === 'boss') {
            const phase = enemy.hp > 333 ? 1 : enemy.hp > 166 ? 2 : 3;
            if (phase !== enemy.phase) {
              enemy.phase = phase;
              addLog(`JEFE EN FASE ${phase}`, phase === 3 ? '#ef4444' : '#f59e0b');
            }

            if (phase === 3) currentSpeed = 40; // Se acelera
            else currentSpeed = 15;

            // Fase 2: Atacar torres
            if (phase >= 2 && time - e.bossLastAttack > 3000) {
              e.bossLastAttack = time;
              const targetTower = e.towers[Math.floor(Math.random() * e.towers.length)];
              if (targetTower && targetTower.disabled <= 0) {
                targetTower.disabled = 3;
                addLog(`Jefe desactivó una torre.`, '#ef4444');
              }
            }
          }

          enemy.speed = currentSpeed;
          enemy.isSlowed = e.defragActive;
          
          enemy.x += (dx / dist) * currentSpeed * dt;
          enemy.y += (dy / dist) * currentSpeed * dt;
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
            let reason = '';

            if (tower.type === 'FCFS') {
              target = inRange.reduce((min, en) => en.id < min.id ? en : min, inRange[0]);
              reason = 'llegó primero';
            } else if (tower.type === 'SJF') {
              target = inRange.reduce((min, en) => en.hp < min.hp ? en : min, inRange[0]);
              reason = 'menor HP';
            } else if (tower.type === 'PRIORITY') {
              target = inRange.reduce((min, en) => {
                const d1 = Math.hypot(min.x - CENTER, min.y - CENTER);
                const d2 = Math.hypot(en.x - CENTER, en.y - CENTER);
                return d2 < d1 ? en : min;
              }, inRange[0]);
              reason = 'más cercano';
            } else if (tower.type === 'RR') {
              target = inRange[Math.floor(Math.random() * inRange.length)];
              reason = 'turno RR';
            }

            tower.cooldown = tower.type === 'RR' ? 0.3 : 0.9;
            e.projectiles.push({ id: e.nextId++, x: tower.x, y: tower.y, targetId: target.id, color: TOWER_COLORS[tower.type] });
            
            setStats(s => ({ ...s, contextSwitches: s.contextSwitches + 1 }));
            if (Math.random() < 0.1) addLog(`${tower.type} → ${reason}`, TOWER_COLORS[tower.type]);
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
            e.currency += target.type === 'boss' ? 500 : 20;
            e.enemies = e.enemies.filter(en => en.id !== target.id);
            setStats(s => ({ ...s, terminated: s.terminated + 1 }));
            
            if (target.type === 'boss') {
              e.isPlaying = false;
              setGameState('won');
              return;
            }
          }
          e.projectiles.splice(i, 1);
        } else {
          p.x += (dx / dist) * 500 * dt;
          p.y += (dy / dist) * 500 * dt;
        }
      }

      // 5. Verificar fin de oleada
      if (gameState === 'playing' && e.enemiesToSpawn === 0 && e.enemies.length === 0) {
        if (e.waveIndex < WAVES.length - 1) {
          e.waveIndex++;
          e.currency += 100;
          addLog(`¡Oleada superada!`, '#22c55e');
          startWave(e.waveIndex);
        } else {
          // FIN DE CAMPAÑA -> CINEMÁTICA
          e.isPlaying = false;
          setGameState('cinematic');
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
      setStats(s => ({ ...s, towersBuilt: s.towersBuilt + 1 }));
      addLog(`Torre ${selectedTower} desplegada.`, TOWER_COLORS[selectedTower]);
      setTick(t => t + 1);
    }
  };

  const { enemies, towers, projectiles, kernelHp, currency, waveIndex, defragActive } = engine.current;
  const currentWave = WAVES[waveIndex];
  const boss = enemies.find(e => e.type === 'boss');

  return (
    <section className={`relative py-12 bg-[#05060a] border-t border-white/5 min-h-[700px] flex flex-col items-center justify-center font-sans overflow-hidden ${screenShake ? 'animate-shake' : ''}`}>
      
      {/* CINEMÁTICA */}
      {gameState === 'cinematic' && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center p-8 animate-fadeIn">
          <div className="text-cyan-500 font-mono text-sm mb-8 animate-pulse">SYSTEM LOG • TIMELINE RESTORED</div>
          <h2 className={`text-3xl md:text-5xl font-black text-center mb-12 max-w-3xl leading-tight transition-all duration-1000 ${cinematicStep === CINEMATIC_LINES.length - 1 ? 'text-red-500 scale-110' : 'text-white'}`}>
            {CINEMATIC_LINES[cinematicStep]}
          </h2>
          <div className="flex gap-2">
            {CINEMATIC_LINES.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i <= cinematicStep ? (cinematicStep === CINEMATIC_LINES.length - 1 ? 'bg-red-500' : 'bg-cyan-400') : 'bg-slate-800'}`} />
            ))}
          </div>
        </div>
      )}

      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex justify-between items-end mb-6 border-b border-white/10 pb-4">
          <div>
            <h2 className={`text-3xl font-black flex items-center gap-3 ${gameState === 'bossBattle' ? 'text-red-500' : 'text-white'}`}>
              <Shield size={32} /> 
              {gameState === 'bossBattle' ? 'SINGULARITY AWAKENS' : 'Defiende el Kernel'}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {gameState === 'bossBattle' ? 'Fase Final: El destino del museo está en juego.' : `Campaña: ${currentWave ? currentWave.name : 'Iniciando...'}`}
            </p>
          </div>
          
          {(gameState === 'playing' || gameState === 'bossBattle') && (
            <div className="flex gap-6 items-center">
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">Kernel</span>
                <div className={`flex items-center gap-2 font-bold text-xl ${kernelHp < 30 ? 'text-red-500 animate-pulse' : 'text-red-400'}`}><Heart size={20} /> {kernelHp}%</div>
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
            
            {/* TABLERO */}
            <div className={`relative rounded-2xl border-2 overflow-hidden bg-[#0a0f1c] transition-colors duration-500 ${gameState === 'bossBattle' ? 'border-red-500/50 shadow-[0_0_80px_rgba(239,68,68,0.3)]' : defragActive ? 'border-purple-500 shadow-[0_0_50px_rgba(168,85,247,0.3)]' : 'border-cyan-500/30 shadow-[0_0_50px_rgba(34,211,238,0.1)]'}`} 
                 style={{ width: BOARD_SIZE, height: BOARD_SIZE }}>
              
              <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ 
                backgroundImage: `linear-gradient(${gameState === 'bossBattle' ? '#ef4444' : defragActive ? '#a855f7' : '#22d3ee'} 1px, transparent 1px), linear-gradient(90deg, ${gameState === 'bossBattle' ? '#ef4444' : defragActive ? '#a855f7' : '#22d3ee'} 1px, transparent 1px)`, 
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
                  {t.disabled > 0 && <div className="absolute text-[8px] text-red-400 font-bold bg-black px-1 rounded">OFF</div>}
                </div>
              ))}

              {/* Proyectiles */}
              {projectiles.map(p => (
                <div key={p.id} className="absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 z-20"
                     style={{ left: p.x, top: p.y, backgroundColor: p.color, boxShadow: `0 0 10px ${p.color}` }} />
              ))}

              {/* Enemigos */}
              {enemies.map(e => (
                <div key={e.id} className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10" style={{ left: e.x, top: e.y }}>
                  {e.type === 'boss' ? (
                    <div className={`relative flex items-center justify-center rounded-full border-4 ${e.phase === 3 ? 'w-32 h-32 animate-pulse border-purple-500 shadow-[0_0_50px_rgba(168,85,247,0.8)]' : e.phase === 2 ? 'w-28 h-28 border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.6)]' : 'w-24 h-24 border-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.6)]'} bg-black`}>
                      <span className="text-5xl">{e.emoji}</span>
                      <div className="absolute -bottom-4 w-32 h-3 bg-black rounded overflow-hidden border border-white/30">
                        <div className="h-full bg-red-500 transition-all" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
                      </div>
                      <span className="absolute -top-6 text-[10px] font-bold text-red-400 bg-black px-2 rounded">PHASE {e.phase}</span>
                    </div>
                  ) : (
                    <div className={`relative flex items-center justify-center rounded-full border-2 shadow-lg transition-colors ${e.isSlowed ? 'border-purple-400 bg-purple-900/50' : 'border-red-500 bg-red-900/50'}`}
                         style={{ width: e.type === 'tank' ? '48px' : '40px', height: e.type === 'tank' ? '48px' : '40px' }}>
                      <span className={e.type === 'tank' ? 'text-2xl' : 'text-xl'}>{e.emoji}</span>
                      <div className="absolute -bottom-2 w-full h-1.5 bg-black rounded overflow-hidden">
                        <div className="h-full bg-red-500" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              <div className="absolute inset-0 z-0 cursor-crosshair" onClick={handleBoardClick} />
            </div>

            {/* TIENDA Y LOG */}
            <div className="flex flex-col gap-4 w-full lg:w-80">
              
              {/* TIENDA DE TORRES */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2 text-sm"><Crosshair size={16} className="text-cyan-400"/> Algoritmos</h3>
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

              {/* HABILIDADES */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2 text-sm"><Zap size={16} className="text-yellow-400"/> Habilidades</h3>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={() => activateSkill('SIGKILL')} disabled={skillCooldowns.SIGKILL > 0}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border text-xs transition-all ${skillCooldowns.SIGKILL > 0 ? 'border-slate-700 bg-slate-800 opacity-50' : 'border-red-500 bg-red-900/20 hover:bg-red-900/40'}`}>
                    <Skull size={20} className="text-red-500 mb-1" />
                    <span className="text-red-400 font-bold text-[10px]">SIGKILL</span>
                    <span className="text-[9px] text-slate-400">{skillCooldowns.SIGKILL > 0 ? `${skillCooldowns.SIGKILL}s` : '(Q)'}</span>
                  </button>
                  <button onClick={() => activateSkill('DEFRAG')} disabled={skillCooldowns.DEFRAG > 0}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border text-xs transition-all ${skillCooldowns.DEFRAG > 0 ? 'border-slate-700 bg-slate-800 opacity-50' : 'border-purple-500 bg-purple-900/20 hover:bg-purple-900/40'}`}>
                    <PauseCircle size={20} className="text-purple-400 mb-1" />
                    <span className="text-purple-300 font-bold text-[10px]">DEFRAG</span>
                    <span className="text-[9px] text-slate-400">{skillCooldowns.DEFRAG > 0 ? `${skillCooldowns.DEFRAG}s` : '(W)'}</span>
                  </button>
                  <button onClick={() => activateSkill('REBOOT')} disabled={skillCooldowns.REBOOT > 0}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border text-xs transition-all ${skillCooldowns.REBOOT > 0 ? 'border-slate-700 bg-slate-800 opacity-50' : 'border-green-500 bg-green-900/20 hover:bg-green-900/40'}`}>
                    <BatteryCharging size={20} className="text-green-400 mb-1" />
                    <span className="text-green-300 font-bold text-[10px]">REBOOT</span>
                    <span className="text-[9px] text-slate-400">{skillCooldowns.REBOOT > 0 ? `${skillCooldowns.REBOOT}s` : '(E)'}</span>
                  </button>
                </div>
              </div>

              {/* LOG */}
              <div className="bg-[#0f172a] border border-slate-700 rounded-xl p-4 flex-1">
                <h3 className="text-white font-bold mb-3 flex items-center gap-2 text-sm"><Terminal size={16} className="text-green-400"/> Planificador</h3>
                <div className="flex flex-col gap-2 max-h-[160px] overflow-hidden">
                  {logs.map(log => (
                    <div key={log.id} className="text-[10px] font-mono border-l-2 pl-2 animate-fadeIn" style={{ borderColor: log.color }}>
                      <span className="text-slate-500">[{log.time}]</span> <span style={{ color: log.color }}>{log.text}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* PANTALLAS DE ESTADO */}
        {gameState === 'idle' && (
          <div className="bg-[#0f172a] border-2 border-cyan-500/50 rounded-3xl p-12 max-w-lg w-full text-center shadow-[0_0_50px_rgba(34,211,238,0.2)]">
            <Shield size={80} className="mx-auto text-cyan-400 mb-6 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
            <h3 className="text-3xl font-black text-white mb-3">Fase 3: El Despertar</h3>
            <p className="text-slate-400 text-sm mb-8 leading-relaxed">
              La batalla final se acerca. Sobrevive las eras, prepárate para la cinemática y enfréntate al Jefe Final: SINGULARITY.
            </p>
            <button onClick={startGame} className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-black text-lg rounded-xl transition-all flex items-center justify-center gap-2 hover:scale-105 shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              <Play size={24} /> INICIAR BATALLA FINAL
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
                <div className="text-2xl font-black text-purple-400">{stats.towersBuilt}</div>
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
            <p className="text-slate-400 mb-6">Los virus han llegado al centro del sistema. El museo ha sido borrado.</p>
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