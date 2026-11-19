import { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Trophy, Heart, Cpu, ArrowRight, Shield, Sparkles, SkipForward, PauseCircle, PlayCircle } from 'lucide-react';

// ============================================================
// TIPOS
// ============================================================
interface Platform { x: number; y: number; w: number; h: number; moving?: { axis: 'x' | 'y'; range: number; speed: number; origin: number; phase: number }; }
interface Enemy { x: number; y: number; w: number; h: number; vx: number; vy: number; hp: number; type: 'virus' | 'bouncer' | 'faller' | 'boss'; baseY?: number; }
interface Projectile { x: number; y: number; vx: number; vy: number; life: number; friendly: boolean; }
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; }
interface Coin { id: number; x: number; y: number; collected: boolean; }

type GameState = 'idle' | 'cinematic-intro' | 'cinematic-level' | 'cinematic-boss' | 'cinematic-ending' | 'playing' | 'paused' | 'levelComplete' | 'won' | 'gameover';

interface LevelDef {
  id: number; name: string; era: string; learn: string;
  bgColor: string; gridColor: string; worldWidth: number; groundY: number;
  playerColor: string;
  platforms: Platform[]; enemies: Enemy[]; hasBoss: boolean;
  cinematicData: { year: string; fact: string; };
}

// ============================================================
// DEFINICIÓN DE LOS 5 NIVELES
// ============================================================
const createLevels = (): LevelDef[] => [
  {
    id: 1, name: 'EL NACIMIENTO', era: '1969 · MODO TEXTO',
    learn: 'Los procesos nacen en memoria. Evita caer en huecos de fragmentación.',
    bgColor: '#020402', gridColor: 'rgba(0, 255, 0, 0.08)',
    playerColor: '#00FF00',
    worldWidth: 2400, groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 300, h: 60 }, { x: 400, y: 340, w: 300, h: 60 },
      { x: 800, y: 340, w: 250, h: 60 }, { x: 1150, y: 340, w: 200, h: 60 },
      { x: 1450, y: 340, w: 300, h: 60 }, { x: 1850, y: 340, w: 550, h: 60 },
      { x: 500, y: 240, w: 120, h: 20 }, { x: 1300, y: 230, w: 120, h: 20 },
    ],
    enemies: [], hasBoss: false,
    cinematicData: { year: '1969', fact: 'Unix nace en Bell Labs. Todo es texto y comandos.' }
  },
  {
    id: 2, name: 'LA REVOLUCIÓN', era: '1984 · NACEN LAS GUI',
    learn: 'El SO puede enviar señales (SIGKILL) para terminar procesos maliciosos.',
    bgColor: '#0a0a14', gridColor: 'rgba(192, 192, 192, 0.08)',
    playerColor: '#E0E0E0',
    worldWidth: 2400, groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 2400, h: 60 }, { x: 400, y: 240, w: 140, h: 20 },
      { x: 900, y: 220, w: 140, h: 20 }, { x: 1500, y: 260, w: 140, h: 20 },
    ],
    enemies: [
      { x: 500, y: 300, w: 30, h: 30, vx: 80, vy: 0, hp: 1, type: 'virus', baseY: 310 },
      { x: 800, y: 300, w: 30, h: 30, vx: -80, vy: 0, hp: 1, type: 'bouncer', baseY: 310 },
      { x: 1200, y: 300, w: 30, h: 30, vx: 100, vy: 0, hp: 1, type: 'virus', baseY: 310 },
      { x: 1700, y: 300, w: 30, h: 30, vx: -90, vy: 0, hp: 1, type: 'bouncer', baseY: 310 },
    ],
    hasBoss: false,
    cinematicData: { year: '1984', fact: 'Apple lanza el Macintosh. El ratón y las ventanas cambian todo.' }
  },
  {
    id: 3, name: 'EL IMPERIO', era: '1995 · WINDOWS 95',
    learn: 'El Garbage Collector limpia archivos basura que caen del sistema.',
    bgColor: '#060b16', gridColor: 'rgba(34, 197, 94, 0.08)',
    playerColor: '#FFA500',
    worldWidth: 2400, groundY: 340,
    platforms: [{ x: 0, y: 340, w: 2400, h: 60 }],
    enemies: [
      { x: 600, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 900, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 1200, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 1500, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 1800, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
    ],
    hasBoss: false,
    cinematicData: { year: '1995', fact: 'Windows 95 vende 7 millones de copias en 5 semanas. El Inicio nace.' }
  },
  {
    id: 4, name: 'LA MOVILIDAD', era: '2007 · IPHONE',
    learn: 'La RAM es limitada. El SO debe gestionar recursos cuidadosamente.',
    bgColor: '#0e0712', gridColor: 'rgba(236, 72, 153, 0.08)',
    playerColor: '#EC4899',
    worldWidth: 2400, groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 300, h: 60 },
      { x: 400, y: 320, w: 120, h: 20, moving: { axis: 'y', range: 80, speed: 2, origin: 320, phase: 0 } },
      { x: 650, y: 280, w: 120, h: 20, moving: { axis: 'x', range: 100, speed: 1.5, origin: 650, phase: 0 } },
      { x: 950, y: 320, w: 120, h: 20, moving: { axis: 'y', range: 100, speed: 2.5, origin: 320, phase: 1.5 } },
      { x: 1250, y: 280, w: 120, h: 20, moving: { axis: 'x', range: 120, speed: 2, origin: 1250, phase: 0 } },
      { x: 1600, y: 340, w: 800, h: 60 },
    ],
    enemies: [
      { x: 500, y: 250, w: 30, h: 30, vx: 100, vy: 0, hp: 1, type: 'virus', baseY: 260 },
      { x: 1000, y: 250, w: 30, h: 30, vx: -100, vy: 0, hp: 1, type: 'bouncer', baseY: 260 },
    ],
    hasBoss: false,
    cinematicData: { year: '2007', fact: 'iPhone. La pantalla táctil reemplaza al teclado físico.' }
  },
  {
    id: 5, name: 'EL JEFE FINAL', era: '2024 · IA GENERATIVA',
    learn: 'Los procesos pueden enfrentarse entre sí. Solo sobrevive el más eficiente.',
    bgColor: '#080712', gridColor: 'rgba(99, 102, 241, 0.1)',
    playerColor: '#818CF8',
    worldWidth: 900, groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 900, h: 60 }, { x: 100, y: 240, w: 120, h: 20 },
      { x: 680, y: 240, w: 120, h: 20 },
    ],
    enemies: [{ x: 400, y: 180, w: 80, h: 80, vx: 0, vy: 0, hp: 30, type: 'boss', baseY: 180 }],
    hasBoss: true,
    cinematicData: { year: '2024', fact: 'Singularity. Un proceso antiguo corrompido por la IA. Solo tú puedes detenerlo.' }
  },
];

// ============================================================
// COMPONENTE DE CINEMÁTICA
// ============================================================
function Cinematic({ 
  type, levelIdx, onSkip, onContinue, score 
}: { 
  type: 'intro' | 'level' | 'boss' | 'ending'; 
  levelIdx: number; 
  score?: number;
  onSkip: () => void;
  onContinue: () => void;
}) {
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [showContinue, setShowContinue] = useState(false);
  
  const levels = createLevels();
  const currentLevel = levels[levelIdx];

  let scripts: string[] = [];
  let title = '';
  let subtitle = '';
  
  if (type === 'intro') {
    title = 'KERNEL QUEST';
    subtitle = 'LA AVENTURA DEL PROCESO';
    scripts = [
      '> Iniciando sistema...', '> Cargando línea de tiempo: 1969 - 2024',
      '> Memoria disponible: 64 MB', '> ', '> En el principio, solo había texto.',
      '> Pero la computadora evolucionó...', '> Y con ella, los procesos.',
      '> Ahora, tú eres uno de ellos.', '> Tu misión: llegar al Kernel y recibir tu PID.',
      '> ⚠️ 5 eras te separan del núcleo. Prepárate.',
    ];
  } else if (type === 'level') {
    title = currentLevel.era; subtitle = currentLevel.name;
    scripts = [
      `> Año: ${currentLevel.cinematicData.year}`, `> Era: ${currentLevel.name}`,
      `> ${currentLevel.cinematicData.fact}`, `> `, `> OBJETIVO: ${currentLevel.learn}`,
    ];
  } else if (type === 'boss') {
    title = 'ALERTA CRÍTICA'; subtitle = 'SINGULARITY DETECTADO';
    scripts = [
      '> ⚠️ ANOMALÍA DETECTADA EN EL KERNEL ⚠️', '> ',
      '> Un proceso antiguo ha despertado.', '> Corrompido por años sin mantenimiento.',
      '> Su nombre: KERNEL FANTASMA.', '> ', '> No hay vuelta atrás.', '> Solo tú puedes detenerlo.',
    ];
  } else if (type === 'ending') {
    title = 'PID ASIGNADO'; subtitle = 'MISIÓN CUMPLIDA';
    scripts = [
      '> Verificando integridad del Kernel... ✓', '> Restaurando línea de tiempo... ✓',
      '> ', '> El museo ha sido salvado.', '> Los virus han sido eliminados.', '> ',
      '> FELICIDADES, PROCESO.', '> Tu PID es: 2024', `> Puntuación final: ${score}`,
    ];
  }

  useEffect(() => {
    if (textIndex >= scripts.length) { setShowContinue(true); return; }
    const currentLine = scripts[textIndex];
    if (charIndex < currentLine.length) {
      const timer = setTimeout(() => setCharIndex(c => c + 1), 20);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => { setTextIndex(t => t + 1); setCharIndex(0); }, 150);
      return () => clearTimeout(timer);
    }
  }, [textIndex, charIndex, scripts]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && showContinue) { e.preventDefault(); onContinue(); }
      if (e.key === 'Escape') { e.preventDefault(); onSkip(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showContinue, onContinue, onSkip]);

  const isRed = type === 'boss';
  const isGreen = type === 'intro';
  const isYellow = type === 'ending';
  const accentColor = isRed ? 'text-red-400' : isYellow ? 'text-yellow-300' : 'text-green-400';
  const borderColor = isRed ? 'border-red-500/50' : isYellow ? 'border-yellow-500/50' : 'border-green-500/30';

  return (
    <div className={`absolute inset-0 z-50 flex flex-col p-3 md:p-5 overflow-hidden ${
      isRed ? 'bg-gradient-to-br from-red-950 via-black to-red-950' :
      isYellow ? 'bg-gradient-to-br from-yellow-950 via-black to-yellow-950' : 'bg-black'
    }`}>
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 255, 0, 0.1) 2px, rgba(0, 255, 0, 0.1) 4px)' }} />
      {isRed && <div className="absolute inset-0 pointer-events-none animate-pulse" style={{ background: 'radial-gradient(circle at 50% 50%, rgba(239, 68, 68, 0.2), transparent 70%)' }} />}
      
      <button onClick={onSkip} className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 text-[10px] text-slate-500 hover:text-white border border-slate-700 hover:border-slate-500 rounded transition-all z-20" title="Saltar (ESC)">
        <SkipForward size={10} /> ESC
      </button>

      <div className="relative z-10 w-full h-full max-w-4xl mx-auto flex flex-col">
        <div className="text-center shrink-0 mb-2">
          <h1 className={`text-xl md:text-2xl font-black mb-1 tracking-tight ${isRed ? 'text-red-500 animate-pulse' : isYellow ? 'text-yellow-400' : isGreen ? 'text-green-400' : 'text-cyan-400'}`} style={{ textShadow: isRed ? '0 0 20px rgba(239, 68, 68, 0.8)' : '0 0 15px currentColor' }}>
            {title}
          </h1>
          <p className={`text-[9px] md:text-[10px] font-mono tracking-[0.2em] ${isRed ? 'text-red-300' : isYellow ? 'text-yellow-200' : isGreen ? 'text-green-300' : 'text-cyan-300'}`}>
            {subtitle}
          </p>
        </div>

        <div className={`flex-1 min-h-0 bg-black/80 border-2 rounded-lg p-2 md:p-3 font-mono text-[10px] md:text-[11px] overflow-y-auto ${borderColor}`}>
          {scripts.map((line, idx) => (
            <div key={idx} className={`mb-0.5 leading-tight ${idx === textIndex ? accentColor : idx < textIndex ? (isRed ? 'text-red-800' : isYellow ? 'text-yellow-800' : 'text-green-800') : 'text-transparent'}`}>
              {idx === textIndex ? line.slice(0, charIndex) : idx < textIndex ? line : ''}
              {idx === textIndex && charIndex < line.length && <span className={accentColor}>▋</span>}
            </div>
          ))}
        </div>

        <div className="shrink-0 h-10 flex items-center justify-center mt-2">
          {showContinue ? (
            <button onClick={onContinue} className={`flex items-center gap-2 text-[10px] md:text-xs font-mono animate-pulse hover:scale-105 transition-transform ${accentColor}`}>
              <kbd className="px-2 py-1 rounded bg-slate-800 border border-slate-600 text-white font-bold">ENTER</kbd>
              <span>para continuar</span>
            </button>
          ) : (
            <div className="text-[10px] text-slate-600 font-mono">[Presiona ENTER o ESPACIO al terminar]</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================
export default function KernelQuest() {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [hp, setHp] = useState(3);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [shake, setShake] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const levels = useRef(createLevels());

  const engine = useRef({
    player: { x: 50, y: 200, vx: 0, vy: 0, w: 28, h: 36, onGround: false, health: 3, invuln: 0, facingRight: true, shootCd: 0 },
    cameraX: 0,
    platforms: [] as Platform[],
    enemies: [] as Enemy[],
    projectiles: [] as Projectile[],
    particles: [] as Particle[],
    coins: [] as Coin[],
    keys: {} as Record<string, boolean>,
    lastTime: 0,
    running: false,
    worldWidth: 2400,
    groundY: 340,
    levelReached: false,
    levelFlagX: 0,
    bgColor: '#000',
    gridColor: '#000',
    bossTimer: 0,
    bossAttackType: 0,
    coinId: 0,
    collectedThisLevel: 0,
  });

  const requestRef = useRef<number>();

  useEffect(() => {
    const saved = localStorage.getItem('kq_highscore');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  const playSound = (sound: string, volume = 0.4) => {
    try {
      const audio = new Audio(`/${sound}.mp3`);
      audio.volume = volume;
      audio.play().catch(() => {});
    } catch (e) {}
  };

  const loadLevel = (idx: number) => {
    const lvl = levels.current[idx];
    const e = engine.current;
    e.platforms = lvl.platforms.map(p => ({ ...p, moving: p.moving ? { ...p.moving } : undefined }));
    e.enemies = lvl.enemies.map(en => ({ ...en }));
    e.projectiles = [];
    e.particles = [];
    e.coins = [];
    e.cameraX = 0;
    e.worldWidth = lvl.worldWidth;
    e.groundY = lvl.groundY;
    e.bgColor = lvl.bgColor;
    e.gridColor = lvl.gridColor;
    e.levelReached = false;
    e.levelFlagX = lvl.worldWidth - 100;
    e.bossTimer = 0;
    e.bossAttackType = 0;
    e.collectedThisLevel = 0;
    e.player = {
      x: 50, y: lvl.groundY - 40, vx: 0, vy: 0, w: 28, h: 36,
      onGround: false, health: 3, invuln: 0, facingRight: true, shootCd: 0
    };
    
    if (!lvl.hasBoss) {
      for (let i = 0; i < 8; i++) {
        e.coins.push({ id: e.coinId++, x: 300 + i * 250 + Math.random() * 50, y: 200 + Math.random() * 100, collected: false });
      }
    }

    setHp(3);
    setCoinsCollected(0);
    setTutorialStep(0);
  };

  const startLevel = (idx: number) => {
    setCurrentLevelIdx(idx);
    loadLevel(idx);
    engine.current.running = true;
    engine.current.lastTime = 0;
    setGameState('playing');
  };

  // ============================================================
  // ✅ FIX BUG ESPACIO — CONTROLES (SOLO ACTIVOS DURANTE EL JUEGO)
  // ============================================================
  useEffect(() => {
    const down = (ev: KeyboardEvent) => {
      // ✅ FIX 1: Si el juego NO está activo, no hacemos NADA.
      //    Esto evita que el listener global bloquee el espacio en el resto de la página.
      if (gameState !== 'playing' && gameState !== 'paused') return;

      // ✅ FIX 2: Si el foco está en un input, textarea o contenteditable,
      //    ignoramos la tecla. Así el usuario puede escribir libremente en
      //    el asistente de voz, el chat de IA, la terminal DOS, etc.
      const target = ev.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable) return;
      }

      engine.current.keys[ev.key.toLowerCase()] = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(ev.key.toLowerCase())) ev.preventDefault();
      
      if (ev.key.toLowerCase() === 'p' && gameState === 'playing') setGameState('paused');
      else if (ev.key.toLowerCase() === 'p' && gameState === 'paused') setGameState('playing');
    };
    const up = (ev: KeyboardEvent) => {
      engine.current.keys[ev.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [gameState]);

  // ============================================================
  // BUCLE PRINCIPAL
  // ============================================================
  useEffect(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width; const H = canvas.height;
    const GRAVITY = 1800; const MOVE_SPEED = 280; const JUMP_FORCE = -620;

    const loop = (time: number) => {
      const e = engine.current;
      if (!e.running) return;

      if (!e.lastTime) e.lastTime = time;
      const dt = Math.min((time - e.lastTime) / 1000, 0.05);
      e.lastTime = time;

      const p = e.player; const keys = e.keys; const lvl = levels.current[currentLevelIdx];

      if (p.invuln > 0) p.invuln -= dt;
      if (p.shootCd > 0) p.shootCd -= dt;

      p.vx = 0;
      if (keys['arrowleft'] || keys['a']) { p.vx = -MOVE_SPEED; p.facingRight = false; }
      if (keys['arrowright'] || keys['d']) { p.vx = MOVE_SPEED; p.facingRight = true; }

      if (keys[' '] && p.onGround) { 
        p.vy = JUMP_FORCE; 
        p.onGround = false; 
        playSound('select', 0.2);
        if (tutorialStep === 1) setTutorialStep(2);
      }

      if ((keys['x'] || keys['j']) && p.shootCd <= 0) {
        p.shootCd = 0.25;
        playSound('select', 0.15);
        e.projectiles.push({
          x: p.x + p.w / 2 + (p.facingRight ? 20 : -20), y: p.y + p.h / 2,
          vx: p.facingRight ? 600 : -600, vy: 0, life: 1.5, friendly: true
        });
        if (tutorialStep === 2) setTutorialStep(3);
      }

      if (currentLevelIdx === 0) {
        if (tutorialStep === 0 && (keys['arrowleft'] || keys['arrowright'] || keys['a'] || keys['d'])) setTutorialStep(1);
      }

      p.vy += GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.onGround = false;
      for (const plat of e.platforms) {
        let platX = plat.x; let platY = plat.y;
        if (plat.moving) {
          const offset = Math.sin(time / 1000 * plat.moving.speed + plat.moving.phase) * plat.moving.range;
          if (plat.moving.axis === 'x') platX = plat.moving.origin + offset;
          else platY = plat.moving.origin + offset;
        }
        if (p.x < platX + plat.w && p.x + p.w > platX && p.y + p.h > platY && p.y + p.h < platY + plat.h + 20 && p.vy >= 0) {
          p.y = platY - p.h; p.vy = 0; p.onGround = true;
        }
      }

      if (p.y > H + 100) {
        p.health -= 1; setHp(p.health);
        playSound('error', 0.5);
        setShake(true); setTimeout(() => setShake(false), 300);
        if (p.health <= 0) { 
          e.running = false; 
          setGameState('gameover'); 
          playSound('bsod_crash', 0.7);
          if (score > highScore) { localStorage.setItem('kq_highscore', score.toString()); setHighScore(score); }
          return; 
        }
        p.x = Math.max(50, e.cameraX); p.y = e.groundY - 100; p.vy = 0; p.invuln = 1.5;
      }

      if (p.x < 0) p.x = 0;
      if (p.x > e.worldWidth - p.w) p.x = e.worldWidth - p.w;

      const targetCam = Math.max(0, Math.min(e.worldWidth - W, p.x - W / 3));
      e.cameraX += (targetCam - e.cameraX) * 8 * dt;

      for (let i = e.coins.length - 1; i >= 0; i--) {
        const coin = e.coins[i];
        if (coin.collected) { e.coins.splice(i, 1); continue; }
        if (p.x < coin.x + 15 && p.x + p.w > coin.x && p.y < coin.y + 15 && p.y + p.h > coin.y) {
          coin.collected = true;
          setScore(s => s + 10);
          setCoinsCollected(c => c + 1);
          e.collectedThisLevel++;
          spawnParticles(coin.x, coin.y, '#fbbf24', 5);
          playSound('coin', 0.2);
          if (e.collectedThisLevel % 20 === 0) {
            p.health = Math.min(3, p.health + 1);
            setHp(p.health);
          }
        }
      }

      for (let i = e.projectiles.length - 1; i >= 0; i--) {
        const proj = e.projectiles[i];
        proj.x += proj.vx * dt; proj.y += proj.vy * dt; proj.life -= dt;
        if (proj.life <= 0) { e.projectiles.splice(i, 1); continue; }

        if (proj.friendly) {
          let hit = false;
          for (let j = e.enemies.length - 1; j >= 0; j--) {
            const en = e.enemies[j];
            if (proj.x > en.x && proj.x < en.x + en.w && proj.y > en.y && proj.y < en.y + en.h) {
              en.hp -= 1; hit = true;
              spawnParticles(proj.x, proj.y, en.type === 'boss' ? '#ef4444' : '#f97316');
              if (en.hp <= 0) {
                if (en.type === 'boss') { setScore(s => s + 500); spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#fbbf24', 40); playSound('victory', 0.6); }
                else { setScore(s => s + 50); spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#f97316', 15); playSound('place', 0.3); }
                e.enemies.splice(j, 1);
              }
              break;
            }
          }
          if (hit) { e.projectiles.splice(i, 1); continue; }
        }
      }

      for (let i = e.enemies.length - 1; i >= 0; i--) {
        const en = e.enemies[i];
        if (en.type === 'virus' || en.type === 'bouncer') {
          en.x += en.vx * dt;
          if (en.baseY !== undefined) en.y = en.baseY + Math.sin(time / 300 + en.x * 0.01) * 20;
          if (en.x < 200 || en.x > e.worldWidth - 200) en.vx *= -1;
        } else if (en.type === 'faller') {
          en.y += en.vy * dt;
          if (en.y > H) { en.y = -30; en.x = 400 + Math.random() * (e.worldWidth - 800); }
        } else if (en.type === 'boss') {
          e.bossTimer -= dt;
          en.x = 400 + Math.sin(time / 1000) * 200;
          en.y = 150 + Math.sin(time / 700) * 40;
          if (e.bossTimer <= 0) {
            e.bossTimer = 1.8;
            e.bossAttackType = (e.bossAttackType + 1) % 3;
            if (e.bossAttackType === 0) {
              for (let a = 0; a < 5; a++) {
                const angle = Math.PI / 4 + (a - 2) * 0.25;
                e.projectiles.push({ x: en.x + en.w / 2, y: en.y + en.h / 2, vx: Math.cos(angle) * 300, vy: Math.sin(angle) * 300, life: 3, friendly: false });
              }
            } else if (e.bossAttackType === 1) {
              for (let m = 0; m < 2; m++) {
                e.enemies.push({ x: en.x + m * 60 - 30, y: en.y + 100, w: 25, h: 25, vx: 0, vy: 250, hp: 1, type: 'faller' });
              }
            } else {
              const dx = e.player.x + e.player.w / 2 - (en.x + en.w / 2);
              const dy = e.player.y + e.player.h / 2 - (en.y + en.h / 2);
              const dist = Math.hypot(dx, dy);
              e.projectiles.push({ x: en.x + en.w / 2, y: en.y + en.h / 2, vx: dx / dist * 400, vy: dy / dist * 400, life: 3, friendly: false });
            }
          }
        }

        if (p.x < en.x + en.w && p.x + p.w > en.x && p.y < en.y + en.h && p.y + p.h > en.y && p.invuln <= 0) {
          p.health -= 1; setHp(p.health); p.invuln = 1.5; p.vy = -400;
          playSound('error', 0.5);
          setShake(true); setTimeout(() => setShake(false), 300);
          spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ef4444', 20);
          if (en.type !== 'boss') e.enemies.splice(i, 1);
          if (p.health <= 0) { 
            e.running = false; 
            setGameState('gameover'); 
            playSound('bsod_crash', 0.7);
            if (score > highScore) { localStorage.setItem('kq_highscore', score.toString()); setHighScore(score); }
            return; 
          }
        }
      }

      for (let i = e.projectiles.length - 1; i >= 0; i--) {
        const proj = e.projectiles[i];
        if (proj.friendly) continue;
        if (proj.x > p.x && proj.x < p.x + p.w && proj.y > p.y && proj.y < p.y + p.h && p.invuln <= 0) {
          p.health -= 1; setHp(p.health); p.invuln = 1.5;
          e.projectiles.splice(i, 1);
          playSound('error', 0.5);
          setShake(true); setTimeout(() => setShake(false), 300);
          spawnParticles(proj.x, proj.y, '#ef4444', 15);
          if (p.health <= 0) { 
            e.running = false; 
            setGameState('gameover'); 
            playSound('bsod_crash', 0.7);
            if (score > highScore) { localStorage.setItem('kq_highscore', score.toString()); setHighScore(score); }
            return; 
          }
        }
      }

      for (let i = e.particles.length - 1; i >= 0; i--) {
        const part = e.particles[i];
        part.x += part.vx * dt; part.y += part.vy * dt; part.vy += 400 * dt; part.life -= dt;
        if (part.life <= 0) e.particles.splice(i, 1);
      }

      if (!lvl.hasBoss && p.x > e.levelFlagX && !e.levelReached) {
        e.levelReached = true; e.running = false;
        playSound('victory', 0.6);
        setGameState('levelComplete'); 
        if (score > highScore) { localStorage.setItem('kq_highscore', score.toString()); setHighScore(score); }
        return;
      }

      if (lvl.hasBoss) {
        const bossAlive = e.enemies.some(en => en.type === 'boss');
        if (!bossAlive) { e.running = false; setGameState('cinematic-ending'); return; }
      }

      ctx.fillStyle = e.bgColor;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = e.gridColor;
      ctx.lineWidth = 1;
      const gridOffset = (e.cameraX * 0.5) % 40;
      for (let x = -gridOffset; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      ctx.save();
      ctx.translate(-e.cameraX, 0);

      for (const coin of e.coins) {
        if (coin.collected) continue;
        ctx.fillStyle = '#fbbf24';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fbbf24';
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', coin.x, coin.y + 1);
      }

      for (const plat of e.platforms) {
        let platX = plat.x; let platY = plat.y;
        if (plat.moving) {
          const offset = Math.sin(time / 1000 * plat.moving.speed + plat.moving.phase) * plat.moving.range;
          if (plat.moving.axis === 'x') platX = plat.moving.origin + offset;
          else platY = plat.moving.origin + offset;
        }
        ctx.fillStyle = plat.moving ? '#a855f7' : '#1e293b';
        ctx.fillRect(platX, platY, plat.w, plat.h);
        ctx.strokeStyle = plat.moving ? '#d8b4fe' : '#22d3ee';
        ctx.lineWidth = 2;
        ctx.strokeRect(platX, platY, plat.w, plat.h);
      }

      if (!lvl.hasBoss) {
        const flagX = e.levelFlagX;
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(flagX, e.groundY - 60, 4, 60);
        ctx.beginPath();
        ctx.moveTo(flagX + 4, e.groundY - 60);
        ctx.lineTo(flagX + 40, e.groundY - 45);
        ctx.lineTo(flagX + 4, e.groundY - 30);
        ctx.fill();
      }

      for (const part of e.particles) {
        ctx.globalAlpha = Math.max(0, part.life * 2);
        ctx.fillStyle = part.color;
        ctx.beginPath(); ctx.arc(part.x, part.y, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const en of e.enemies) {
        if (en.type === 'boss') {
          const pulse = 1 + Math.sin(time / 200) * 0.05;
          const cx = en.x + en.w / 2; const cy = en.y + en.h / 2;
          ctx.save();
          ctx.translate(cx, cy); ctx.scale(pulse, pulse);
          ctx.shadowBlur = 40; ctx.shadowColor = '#ef4444';
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(-en.w / 2, -en.h / 2, en.w, en.h);
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
          ctx.strokeRect(-en.w / 2, -en.h / 2, en.w, en.h);
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath(); ctx.arc(-15, -10, 6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(15, -10, 6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#000';
          ctx.fillRect(cx - 60, cy - en.h / 2 - 25, 120, 8);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(cx - 60, cy - en.h / 2 - 25, 120 * (en.hp / 30), 8);
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
          ctx.strokeRect(cx - 60, cy - en.h / 2 - 25, 120, 8);
        } else {
          ctx.shadowBlur = 15; ctx.shadowColor = '#ef4444';
          ctx.fillStyle = '#dc2626';
          ctx.beginPath(); ctx.arc(en.x + en.w / 2, en.y + en.h / 2, en.w / 2, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
          ctx.font = '16px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('🦠', en.x + en.w / 2, en.y + en.h / 2);
        }
      }

      for (const proj of e.projectiles) {
        ctx.shadowBlur = 10; ctx.shadowColor = proj.friendly ? '#22d3ee' : '#ef4444';
        ctx.fillStyle = proj.friendly ? '#22d3ee' : '#ef4444';
        ctx.beginPath(); ctx.arc(proj.x, proj.y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (p.invuln <= 0 || Math.floor(time / 100) % 2 === 0) {
        ctx.shadowBlur = 20; ctx.shadowColor = lvl.playerColor;
        ctx.fillStyle = lvl.playerColor;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000';
        const eyeX = p.facingRight ? p.x + p.w - 10 : p.x + 6;
        ctx.fillRect(eyeX, p.y + 10, 4, 4);
        ctx.fillRect(eyeX + 6, p.y + 10, 4, 4);
      }

      ctx.restore();

      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = lvl.playerColor; ctx.textAlign = 'left';
      ctx.fillText(`NIVEL ${currentLevelIdx + 1}/5`, 15, 25);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`SCORE ${score}`, 15, 45);

      if (currentLevelIdx === 0 && tutorialStep < 3) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(W / 2 - 200, H - 60, 400, 40);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = '14px monospace';
        if (tutorialStep === 0) ctx.fillText('Usa ← → o A/D para moverte', W / 2, H - 35);
        if (tutorialStep === 1) ctx.fillText('Presiona ESPACIO para saltar', W / 2, H - 35);
        if (tutorialStep === 2) ctx.fillText('Presiona X para disparar', W / 2, H - 35);
      }

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState, currentLevelIdx, score, tutorialStep]);

  const spawnParticles = (x: number, y: number, color: string, count: number = 10) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 200;
      engine.current.particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 100,
        life: 0.5 + Math.random() * 0.5, color
      });
    }
  };

  const handleStartGame = () => setGameState('cinematic-intro');
  const handleIntroContinue = () => startLevel(0);
  const handleSkipIntro = () => startLevel(0);

  const handleLevelComplete = () => {
    const next = currentLevelIdx + 1;
    if (next >= levels.current.length) {
      setGameState('cinematic-ending');
      return;
    }
    if (next === 4) {
      setCurrentLevelIdx(next);
      setGameState('cinematic-boss');
    } else {
      setCurrentLevelIdx(next);
      setGameState('cinematic-level');
    }
  };

  const handleLevelCinematicContinue = () => startLevel(currentLevelIdx);
  const handleBossCinematicContinue = () => startLevel(4);
  const handleEndingContinue = () => setGameState('won');

  const currentLevel = levels.current[currentLevelIdx];

  return (
    <section className={`relative py-12 bg-[#05060a] border-t border-white/5 min-h-[600px] flex flex-col items-center justify-center font-sans overflow-hidden ${shake ? 'animate-shake' : ''}`}>
      
      <div className="relative z-10 w-full max-w-5xl px-4 flex flex-col items-center">
        
        {/* HEADER */}
        <div className="w-full flex justify-between items-end mb-4 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
              <Cpu className="text-cyan-400" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">Kernel Quest</h2>
              <p className="text-slate-400 text-xs">La Aventura del Proceso</p>
            </div>
          </div>
          {(gameState === 'playing' || gameState === 'paused') && (
            <div className="flex gap-4 items-center">
              <div className="flex gap-1">
                {[0,1,2].map(i => (
                  <Heart key={i} size={20} className={i < hp ? 'text-red-500 fill-red-500' : 'text-slate-700'} />
                ))}
              </div>
              <div className="text-cyan-400 font-bold font-mono text-sm">{currentLevel.era}</div>
            </div>
          )}
        </div>

        {/* ÁREA DEL JUEGO (CANVAS) */}
        <div className={`relative w-full max-w-[900px] rounded-2xl border-2 overflow-hidden transition-colors duration-500 ${
          gameState === 'playing' ? 'border-cyan-500/50 shadow-[0_0_40px_rgba(34,211,238,0.2)]' : 'border-slate-700'
        }`}
        style={{ aspectRatio: '900 / 400' }}
        >
          
          <canvas ref={canvasRef} width={900} height={400} className="block w-full h-full" style={{ imageRendering: 'pixelated' }} />

          {/* ============ CINEMÁTICAS ============ */}
          {gameState === 'cinematic-intro' && <Cinematic type="intro" levelIdx={0} onSkip={handleSkipIntro} onContinue={handleIntroContinue} />}
          {gameState === 'cinematic-level' && <Cinematic type="level" levelIdx={currentLevelIdx} onSkip={handleLevelCinematicContinue} onContinue={handleLevelCinematicContinue} />}
          {gameState === 'cinematic-boss' && <Cinematic type="boss" levelIdx={4} onSkip={handleBossCinematicContinue} onContinue={handleBossCinematicContinue} />}
          {gameState === 'cinematic-ending' && <Cinematic type="ending" levelIdx={4} score={score} onSkip={handleEndingContinue} onContinue={handleEndingContinue} />}

          {/* PAUSA */}
          {gameState === 'paused' && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-30 backdrop-blur-sm">
              <PauseCircle size={64} className="text-cyan-400 mb-4" />
              <h2 className="text-3xl font-black text-white mb-6">PAUSA</h2>
              <button onClick={() => setGameState('playing')} className="px-6 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-black rounded-xl flex items-center gap-2">
                <PlayCircle size={20} /> REANUDAR
              </button>
              <p className="text-slate-400 text-xs mt-4">Presiona 'P' para continuar</p>
            </div>
          )}

          {/* PANTALLA DE INICIO */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center text-center p-8 backdrop-blur-sm z-20">
              <Cpu size={72} className="text-cyan-400 mb-4 animate-pulse" />
              <h2 className="text-4xl font-black text-white mb-2">KERNEL QUEST</h2>
              <p className="text-cyan-400 font-mono text-sm mb-6">LA AVENTURA DEL PROCESO</p>
              
              {highScore > 0 && (
                <div className="bg-yellow-500/10 border border-yellow-500/30 px-4 py-2 rounded-lg mb-6 flex items-center gap-2">
                  <Trophy size={16} className="text-yellow-400" />
                  <span className="text-yellow-300 text-sm font-bold">RÉCORD: {highScore}</span>
                </div>
              )}

              <p className="text-slate-300 mb-8 max-w-md text-sm leading-relaxed">
                Eres un proceso que acaba de nacer. Tu misión es atravesar 5 eras para llegar al Kernel y recibir tu PID.
              </p>
              <div className="flex gap-4 mb-8 text-xs text-slate-400">
                <div className="flex items-center gap-1"><kbd className="bg-slate-800 px-2 py-1 rounded border border-slate-600">← →</kbd> Mover</div>
                <div className="flex items-center gap-1"><kbd className="bg-slate-800 px-2 py-1 rounded border border-slate-600">Espacio</kbd> Saltar</div>
                <div className="flex items-center gap-1"><kbd className="bg-slate-800 px-2 py-1 rounded border border-slate-600">X</kbd> Disparar</div>
                <div className="flex items-center gap-1"><kbd className="bg-slate-800 px-2 py-1 rounded border border-slate-600">P</kbd> Pausa</div>
              </div>
              <button onClick={handleStartGame} className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black rounded-xl flex items-center gap-2 transition-all hover:scale-105 shadow-[0_0_20px_rgba(34,211,238,0.5)]">
                <Play size={20} /> COMENZAR AVENTURA
              </button>
            </div>
          )}

          {/* NIVEL COMPLETADO */}
          {gameState === 'levelComplete' && (
            <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-center p-8 z-20">
              <Trophy size={64} className="text-yellow-400 mb-4 drop-shadow-[0_0_15px_rgba(251,191,36,0.8)]" />
              <p className="text-yellow-400 font-mono text-sm mb-2">NIVEL {currentLevelIdx + 1} COMPLETADO</p>
              <h2 className="text-3xl font-black text-white mb-4">{currentLevel.name}</h2>
              <div className="bg-cyan-950/50 border border-cyan-500/30 rounded-xl p-4 max-w-md mb-6">
                <div className="flex items-center gap-2 text-cyan-400 mb-2">
                  <Sparkles size={16} />
                  <span className="font-bold text-sm">APRENDISTE:</span>
                </div>
                <p className="text-slate-300 text-sm">{currentLevel.learn}</p>
              </div>
              <button onClick={handleLevelComplete} className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black rounded-xl flex items-center gap-2 transition-all hover:scale-105">
                CONTINUAR <ArrowRight size={20} />
              </button>
            </div>
          )}

          {/* GANASTE */}
          {gameState === 'won' && (
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-900/90 to-black/95 flex flex-col items-center justify-center text-center p-8 z-20">
              <Trophy size={80} className="text-yellow-400 mb-4 drop-shadow-[0_0_20px_rgba(251,191,36,0.8)]" />
              <h2 className="text-4xl font-black text-white mb-2">¡PID ASIGNADO!</h2>
              <p className="text-yellow-400 font-mono text-sm mb-6">MISIÓN CUMPLIDA</p>
              <div className="bg-black/60 border border-yellow-500/30 rounded-xl p-4 mb-6">
                <p className="text-xs text-slate-400 mb-1">PUNTUACIÓN FINAL</p>
                <p className="text-4xl font-black text-yellow-400">{score}</p>
                {score >= highScore && <p className="text-[10px] text-yellow-500 font-bold mt-1">¡NUEVO RÉCORD!</p>}
              </div>
              <button onClick={() => setGameState('idle')} className="px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-xl flex items-center gap-2 transition-all hover:scale-105">
                <RotateCcw size={20} /> JUGAR DE NUEVO
              </button>
            </div>
          )}

          {/* GAME OVER */}
          {gameState === 'gameover' && (
            <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center text-center p-8 z-20">
              <Shield size={64} className="text-red-500 mb-4 animate-pulse" />
              <h2 className="text-3xl font-black text-white mb-2">PROCESO TERMINADO</h2>
              <p className="text-slate-300 mb-6">La señal SIGKILL ha sido enviada. El proceso ha muerto.</p>
              <button onClick={() => startLevel(currentLevelIdx)} className="px-6 py-3 bg-red-500 hover:bg-red-400 text-white font-black rounded-xl flex items-center gap-2">
                <RotateCcw size={20} /> REINTENTAR NIVEL
              </button>
            </div>
          )}
        </div>

        {/* INDICADORES DE NIVEL */}
        <div className="w-full flex justify-center gap-2 mt-4">
          {levels.current.map((lvl, i) => (
            <div key={lvl.id} className={`flex flex-col items-center gap-1 ${
              i === currentLevelIdx ? 'opacity-100' : i < currentLevelIdx ? 'opacity-70' : 'opacity-30'
            }`}>
              <div className={`w-8 h-1 rounded ${
                i < currentLevelIdx ? 'bg-green-500' : i === currentLevelIdx ? 'bg-cyan-400' : 'bg-slate-700'
              }`} />
              <span className="text-[9px] font-mono text-slate-500">{lvl.era.split(' · ')[0]}</span>
            </div>
          ))}
        </div>

      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-8px); } 75% { transform: translateX(8px); } }
        .animate-shake { animation: shake 0.3s ease-in-out; }
      `}</style>
    </section>
  );
}