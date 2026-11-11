import { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Trophy, Heart, Cpu, ArrowRight, Shield, Sparkles } from 'lucide-react';

// ============================================================
// TIPOS
// ============================================================
interface Platform {
  x: number; y: number; w: number; h: number;
  moving?: { axis: 'x' | 'y'; range: number; speed: number; origin: number; phase: number };
}

interface Enemy {
  x: number; y: number; w: number; h: number;
  vx: number; vy: number; hp: number;
  type: 'virus' | 'bouncer' | 'faller' | 'boss';
  baseY?: number;
}

interface Projectile {
  x: number; y: number; vx: number; vy: number; life: number; friendly: boolean;
}

interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; color: string;
}

interface LevelDef {
  id: number;
  name: string;
  era: string;
  learn: string;
  bgColor: string;
  gridColor: string;
  worldWidth: number;
  groundY: number;
  platforms: Platform[];
  enemies: Enemy[];
  hasBoss: boolean;
}

// ============================================================
// DEFINICIÓN DE LOS 5 NIVELES
// ============================================================
const createLevels = (): LevelDef[] => [
  {
    id: 1,
    name: 'EL NACIMIENTO',
    era: '1969 · MODO TEXTO',
    learn: 'Los procesos nacen en memoria. Evita caer en huecos de fragmentación.',
    bgColor: '#020402',
    gridColor: 'rgba(0, 255, 0, 0.08)',
    worldWidth: 2400,
    groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 300, h: 60 },
      { x: 400, y: 340, w: 300, h: 60 }, // gap 300-400
      { x: 800, y: 340, w: 250, h: 60 },
      { x: 1150, y: 340, w: 200, h: 60 }, // gap 1050-1150
      { x: 1450, y: 340, w: 300, h: 60 },
      { x: 1850, y: 340, w: 550, h: 60 }, // gap 1750-1850
      { x: 500, y: 240, w: 120, h: 20 },
      { x: 1300, y: 230, w: 120, h: 20 },
    ],
    enemies: [],
    hasBoss: false,
  },
  {
    id: 2,
    name: 'LA REVOLUCIÓN',
    era: '1984 · NACEN LAS GUI',
    learn: 'El SO puede enviar señales (SIGKILL) para terminar procesos maliciosos.',
    bgColor: '#0a0a14',
    gridColor: 'rgba(192, 192, 192, 0.08)',
    worldWidth: 2400,
    groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 2400, h: 60 },
      { x: 400, y: 240, w: 140, h: 20 },
      { x: 900, y: 220, w: 140, h: 20 },
      { x: 1500, y: 260, w: 140, h: 20 },
    ],
    enemies: [
      { x: 500, y: 300, w: 30, h: 30, vx: 80, vy: 0, hp: 1, type: 'virus', baseY: 310 },
      { x: 800, y: 300, w: 30, h: 30, vx: -80, vy: 0, hp: 1, type: 'bouncer', baseY: 310 },
      { x: 1200, y: 300, w: 30, h: 30, vx: 100, vy: 0, hp: 1, type: 'virus', baseY: 310 },
      { x: 1700, y: 300, w: 30, h: 30, vx: -90, vy: 0, hp: 1, type: 'bouncer', baseY: 310 },
    ],
    hasBoss: false,
  },
  {
    id: 3,
    name: 'EL IMPERIO',
    era: '1995 · WINDOWS 95',
    learn: 'El Garbage Collector limpia archivos basura que caen del sistema.',
    bgColor: '#060b16',
    gridColor: 'rgba(34, 197, 94, 0.08)',
    worldWidth: 2400,
    groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 2400, h: 60 },
    ],
    enemies: [
      { x: 600, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 900, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 1200, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 1500, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
      { x: 1800, y: 0, w: 25, h: 25, vx: 0, vy: 200, hp: 1, type: 'faller' },
    ],
    hasBoss: false,
  },
  {
    id: 4,
    name: 'LA MOVILIDAD',
    era: '2007 · IPHONE',
    learn: 'La RAM es limitada. El SO debe gestionar recursos cuidadosamente.',
    bgColor: '#0e0712',
    gridColor: 'rgba(236, 72, 153, 0.08)',
    worldWidth: 2400,
    groundY: 340,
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
  },
  {
    id: 5,
    name: 'EL JEFE FINAL',
    era: '2024 · IA GENERATIVA',
    learn: 'Los procesos pueden enfrentarse entre sí. Solo sobrevive el más eficiente.',
    bgColor: '#080712',
    gridColor: 'rgba(99, 102, 241, 0.1)',
    worldWidth: 900,
    groundY: 340,
    platforms: [
      { x: 0, y: 340, w: 900, h: 60 },
      { x: 100, y: 240, w: 120, h: 20 },
      { x: 680, y: 240, w: 120, h: 20 },
    ],
    enemies: [
      { x: 400, y: 180, w: 80, h: 80, vx: 0, vy: 0, hp: 30, type: 'boss', baseY: 180 },
    ],
    hasBoss: true,
  },
];

// ============================================================
// COMPONENTE
// ============================================================
export default function KernelQuest() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'levelComplete' | 'won' | 'gameover'>('idle');
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [hp, setHp] = useState(3);
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [shake, setShake] = useState(false);
  const [tick, setTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const levels = useRef(createLevels());

  const engine = useRef({
    player: { x: 50, y: 200, vx: 0, vy: 0, w: 28, h: 36, onGround: false, health: 3, invuln: 0, facingRight: true, shootCd: 0 },
    cameraX: 0,
    platforms: [] as Platform[],
    enemies: [] as Enemy[],
    projectiles: [] as Projectile[],
    particles: [] as Particle[],
    keys: {} as Record<string, boolean>,
    lastTime: 0,
    running: false,
    bossHp: 30,
    bossMaxHp: 30,
    bossTimer: 0,
    bossAttackType: 0,
    worldWidth: 2400,
    groundY: 340,
    levelReached: false,
    levelFlagX: 0,
    bgColor: '#000',
    gridColor: '#000',
  });

  const requestRef = useRef<number>();

  // --- INICIAR NIVEL ---
  const loadLevel = (idx: number) => {
    const lvl = levels.current[idx];
    const e = engine.current;
    
    // Clonar plataformas y enemigos
    e.platforms = lvl.platforms.map(p => ({ ...p, moving: p.moving ? { ...p.moving } : undefined }));
    e.enemies = lvl.enemies.map(en => ({ ...en }));
    e.projectiles = [];
    e.particles = [];
    e.cameraX = 0;
    e.worldWidth = lvl.worldWidth;
    e.groundY = lvl.groundY;
    e.bgColor = lvl.bgColor;
    e.gridColor = lvl.gridColor;
    e.levelReached = false;
    e.levelFlagX = lvl.worldWidth - 100;
    e.bossHp = lvl.hasBoss ? 30 : 0;
    e.bossMaxHp = 30;
    e.bossTimer = 0;
    e.bossAttackType = 0;
    
    e.player = {
      x: 50, y: lvl.groundY - 40, vx: 0, vy: 0, w: 28, h: 36,
      onGround: false, health: 3, invuln: 0, facingRight: true, shootCd: 0
    };
    
    setHp(3);
  };

  const startGame = (idx: number = 0) => {
    setCurrentLevelIdx(idx);
    loadLevel(idx);
    engine.current.running = true;
    engine.current.lastTime = 0;
    setGameState('playing');
    setPaused(false);
  };

  // --- CONTROLES ---
  useEffect(() => {
    const down = (ev: KeyboardEvent) => {
      engine.current.keys[ev.key.toLowerCase()] = true;
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(ev.key.toLowerCase())) {
        ev.preventDefault();
      }
    };
    const up = (ev: KeyboardEvent) => {
      engine.current.keys[ev.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // --- BUCLE PRINCIPAL ---
  useEffect(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const GRAVITY = 1800;
    const MOVE_SPEED = 280;
    const JUMP_FORCE = -620;

    const loop = (time: number) => {
      const e = engine.current;
      if (!e.running) return;

      if (!e.lastTime) e.lastTime = time;
      const dt = Math.min((time - e.lastTime) / 1000, 0.05);
      e.lastTime = time;

      const p = e.player;
      const keys = e.keys;
      const lvl = levels.current[currentLevelIdx];

      // ---- INPUT ----
      if (p.invuln > 0) p.invuln -= dt;
      if (p.shootCd > 0) p.shootCd -= dt;

      p.vx = 0;
      if (keys['arrowleft'] || keys['a']) { p.vx = -MOVE_SPEED; p.facingRight = false; }
      if (keys['arrowright'] || keys['d']) { p.vx = MOVE_SPEED; p.facingRight = true; }

      if ((keys[' '] || keys['arrowup'] || keys['w']) && p.onGround) {
        p.vy = JUMP_FORCE;
        p.onGround = false;
      }

      if ((keys['x'] || keys['j']) && p.shootCd <= 0) {
        p.shootCd = 0.25;
        e.projectiles.push({
          x: p.x + p.w / 2 + (p.facingRight ? 20 : -20),
          y: p.y + p.h / 2,
          vx: p.facingRight ? 600 : -600,
          vy: 0,
          life: 1.5,
          friendly: true
        });
      }

      // ---- FÍSICA ----
      p.vy += GRAVITY * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Colisión con plataformas
      p.onGround = false;
      for (const plat of e.platforms) {
        // Actualizar plataformas móviles
        let platX = plat.x;
        let platY = plat.y;
        if (plat.moving) {
          const offset = Math.sin(time / 1000 * plat.moving.speed + plat.moving.phase) * plat.moving.range;
          if (plat.moving.axis === 'x') platX = plat.moving.origin + offset;
          else platY = plat.moving.origin + offset;
        }

        if (
          p.x < platX + plat.w && p.x + p.w > platX &&
          p.y + p.h > platY && p.y + p.h < platY + plat.h + 20 &&
          p.vy >= 0
        ) {
          p.y = platY - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      }

      // Caer al vacío
      if (p.y > H + 100) {
        p.health -= 1;
        setHp(p.health);
        setShake(true);
        setTimeout(() => setShake(false), 300);
        if (p.health <= 0) {
          e.running = false;
          setGameState('gameover');
          return;
        }
        // Respawn
        p.x = Math.max(50, e.cameraX);
        p.y = e.groundY - 100;
        p.vy = 0;
        p.invuln = 1.5;
      }

      // Limitar al mundo
      if (p.x < 0) p.x = 0;
      if (p.x > e.worldWidth - p.w) p.x = e.worldWidth - p.w;

      // ---- CÁMARA ----
      const targetCam = Math.max(0, Math.min(e.worldWidth - W, p.x - W / 3));
      e.cameraX += (targetCam - e.cameraX) * 8 * dt;

      // ---- PROYECTILES ----
      for (let i = e.projectiles.length - 1; i >= 0; i--) {
        const proj = e.projectiles[i];
        proj.x += proj.vx * dt;
        proj.y += proj.vy * dt;
        proj.life -= dt;

        if (proj.life <= 0) { e.projectiles.splice(i, 1); continue; }

        // Colisión con enemigos
        if (proj.friendly) {
          let hit = false;
          for (let j = e.enemies.length - 1; j >= 0; j--) {
            const en = e.enemies[j];
            if (proj.x > en.x && proj.x < en.x + en.w && proj.y > en.y && proj.y < en.y + en.h) {
              en.hp -= 1;
              hit = true;
              spawnParticles(proj.x, proj.y, en.type === 'boss' ? '#ef4444' : '#f97316');
              if (en.hp <= 0) {
                if (en.type === 'boss') {
                  setScore(s => s + 500);
                  spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#fbbf24', 40);
                } else {
                  setScore(s => s + 50);
                  spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#f97316', 15);
                }
                e.enemies.splice(j, 1);
              }
              break;
            }
          }
          if (hit) { e.projectiles.splice(i, 1); continue; }
        }
      }

      // ---- ENEMIGOS ----
      for (let i = e.enemies.length - 1; i >= 0; i--) {
        const en = e.enemies[i];
        
        if (en.type === 'virus' || en.type === 'bouncer') {
          en.x += en.vx * dt;
          if (en.baseY !== undefined) {
            en.y = en.baseY + Math.sin(time / 300 + en.x * 0.01) * 20;
          }
          // Rebobinar
          if (en.x < 200 || en.x > e.worldWidth - 200) en.vx *= -1;
        } else if (en.type === 'faller') {
          en.y += en.vy * dt;
          if (en.y > H) {
            // Respawn arriba
            en.y = -30;
            en.x = 400 + Math.random() * (e.worldWidth - 800);
          }
        } else if (en.type === 'boss') {
          // Boss IA
          e.bossTimer -= dt;
          // Movimiento flotante
          en.x = 400 + Math.sin(time / 1000) * 200;
          en.y = 150 + Math.sin(time / 700) * 40;

          if (e.bossTimer <= 0) {
            e.bossTimer = 1.8;
            e.bossAttackType = (e.bossAttackType + 1) % 3;
            
            if (e.bossAttackType === 0) {
              // Disparar abanico
              for (let a = 0; a < 5; a++) {
                const angle = Math.PI / 4 + (a - 2) * 0.25;
                e.projectiles.push({
                  x: en.x + en.w / 2, y: en.y + en.h / 2,
                  vx: Math.cos(angle) * 300, vy: Math.sin(angle) * 300,
                  life: 3, friendly: false
                });
              }
            } else if (e.bossAttackType === 1) {
              // Invocar minions
              for (let m = 0; m < 2; m++) {
                e.enemies.push({
                  x: en.x + m * 60 - 30, y: en.y + 100,
                  w: 25, h: 25, vx: 0, vy: 250,
                  hp: 1, type: 'faller'
                });
              }
            } else {
              // Ataque dirigido
              const dx = e.player.x + e.player.w / 2 - (en.x + en.w / 2);
              const dy = e.player.y + e.player.h / 2 - (en.y + en.h / 2);
              const dist = Math.hypot(dx, dy);
              e.projectiles.push({
                x: en.x + en.w / 2, y: en.y + en.h / 2,
                vx: dx / dist * 400, vy: dy / dist * 400,
                life: 3, friendly: false
              });
            }
          }
        }

        // Colisión con jugador
        if (
          p.x < en.x + en.w && p.x + p.w > en.x &&
          p.y < en.y + en.h && p.y + p.h > en.y &&
          p.invuln <= 0
        ) {
          p.health -= 1;
          setHp(p.health);
          p.invuln = 1.5;
          p.vy = -400;
          setShake(true);
          setTimeout(() => setShake(false), 300);
          spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#ef4444', 20);
          
          if (en.type !== 'boss') {
            e.enemies.splice(i, 1);
          }
          
          if (p.health <= 0) {
            e.running = false;
            setGameState('gameover');
            return;
          }
        }
      }

      // Colisión con proyectiles enemigos
      for (let i = e.projectiles.length - 1; i >= 0; i--) {
        const proj = e.projectiles[i];
        if (proj.friendly) continue;
        if (
          proj.x > p.x && proj.x < p.x + p.w &&
          proj.y > p.y && proj.y < p.y + p.h &&
          p.invuln <= 0
        ) {
          p.health -= 1;
          setHp(p.health);
          p.invuln = 1.5;
          e.projectiles.splice(i, 1);
          setShake(true);
          setTimeout(() => setShake(false), 300);
          spawnParticles(proj.x, proj.y, '#ef4444', 15);
          
          if (p.health <= 0) {
            e.running = false;
            setGameState('gameover');
            return;
          }
        }
      }

      // ---- PARTÍCULAS ----
      for (let i = e.particles.length - 1; i >= 0; i--) {
        const part = e.particles[i];
        part.x += part.vx * dt;
        part.y += part.vy * dt;
        part.vy += 400 * dt;
        part.life -= dt;
        if (part.life <= 0) e.particles.splice(i, 1);
      }

      // ---- VERIFICAR NIVEL COMPLETADO ----
      if (!lvl.hasBoss && p.x > e.levelFlagX && !e.levelReached) {
        e.levelReached = true;
        e.running = false;
        setGameState('levelComplete');
        return;
      }

      // ---- VERIFICAR JEFE DERROTADO ----
      if (lvl.hasBoss) {
        const bossAlive = e.enemies.some(en => en.type === 'boss');
        if (!bossAlive) {
          e.running = false;
          setGameState('won');
          return;
        }
      }

      // ============ DIBUJAR ============
      // Fondo
      ctx.fillStyle = e.bgColor;
      ctx.fillRect(0, 0, W, H);

      // Grid con parallax
      ctx.strokeStyle = e.gridColor;
      ctx.lineWidth = 1;
      const gridOffset = (e.cameraX * 0.5) % 40;
      for (let x = -gridOffset; x < W; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Aplicar cámara
      ctx.save();
      ctx.translate(-e.cameraX, 0);

      // Plataformas
      for (const plat of e.platforms) {
        let platX = plat.x;
        let platY = plat.y;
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

      // Bandera final
      if (!lvl.hasBoss) {
        const flagX = e.levelFlagX;
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(flagX, e.groundY - 60, 4, 60);
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(flagX + 4, e.groundY - 60);
        ctx.lineTo(flagX + 40, e.groundY - 45);
        ctx.lineTo(flagX + 4, e.groundY - 30);
        ctx.fill();
      }

      // Partículas
      for (const part of e.particles) {
        ctx.globalAlpha = Math.max(0, part.life * 2);
        ctx.fillStyle = part.color;
        ctx.beginPath();
        ctx.arc(part.x, part.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Enemigos
      for (const en of e.enemies) {
        if (en.type === 'boss') {
          // Boss grande pulsante
          const pulse = 1 + Math.sin(time / 200) * 0.05;
          const cx = en.x + en.w / 2;
          const cy = en.y + en.h / 2;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(pulse, pulse);
          
          ctx.shadowBlur = 40;
          ctx.shadowColor = '#ef4444';
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(-en.w / 2, -en.h / 2, en.w, en.h);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4;
          ctx.strokeRect(-en.w / 2, -en.h / 2, en.w, en.h);
          ctx.shadowBlur = 0;
          
          // Ojos
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath(); ctx.arc(-15, -10, 6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(15, -10, 6, 0, Math.PI * 2); ctx.fill();
          
          ctx.restore();
          
          // Barra de HP del boss
          ctx.fillStyle = '#000';
          ctx.fillRect(cx - 60, cy - en.h / 2 - 25, 120, 8);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(cx - 60, cy - en.h / 2 - 25, 120 * (en.hp / 30), 8);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx - 60, cy - en.h / 2 - 25, 120, 8);
        } else {
          // Enemigo normal (círculo rojo)
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#ef4444';
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(en.x + en.w / 2, en.y + en.h / 2, en.w / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          
          // Emoji interior
          ctx.font = '16px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🦠', en.x + en.w / 2, en.y + en.h / 2);
        }
      }

      // Proyectiles
      for (const proj of e.projectiles) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = proj.friendly ? '#22d3ee' : '#ef4444';
        ctx.fillStyle = proj.friendly ? '#22d3ee' : '#ef4444';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Jugador
      if (p.invuln <= 0 || Math.floor(time / 100) % 2 === 0) {
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#22d3ee';
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.shadowBlur = 0;
        
        // Ojos
        ctx.fillStyle = '#000';
        const eyeX = p.facingRight ? p.x + p.w - 10 : p.x + 6;
        ctx.fillRect(eyeX, p.y + 10, 4, 4);
        ctx.fillRect(eyeX + 6, p.y + 10, 4, 4);
      }

      ctx.restore();

      // HUD dentro del canvas
      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = '#22d3ee';
      ctx.textAlign = 'left';
      ctx.fillText(`NIVEL ${currentLevelIdx + 1}/5`, 15, 25);
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`SCORE ${score}`, 15, 45);

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState, currentLevelIdx, score]);

  // --- PARTÍCULAS ---
  const spawnParticles = (x: number, y: number, color: string, count: number = 10) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 200;
      engine.current.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 100,
        life: 0.5 + Math.random() * 0.5,
        color
      });
    }
  };

  // --- SIGUIENTE NIVEL ---
  const nextLevel = () => {
    const next = currentLevelIdx + 1;
    if (next >= levels.current.length) {
      setGameState('won');
      return;
    }
    startGame(next);
  };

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
          {gameState === 'playing' && (
            <div className="flex gap-3 items-center">
              <div className="flex gap-1">
                {[0,1,2].map(i => (
                  <Heart key={i} size={20} className={i < hp ? 'text-red-500 fill-red-500' : 'text-slate-700'} />
                ))}
              </div>
              <div className="text-cyan-400 font-bold font-mono text-sm">
                {currentLevel.era}
              </div>
            </div>
          )}
        </div>

        {/* ÁREA DEL JUEGO */}
        <div className={`relative rounded-2xl border-2 overflow-hidden transition-colors duration-500 ${
          gameState === 'playing' 
            ? 'border-cyan-500/50 shadow-[0_0_40px_rgba(34,211,238,0.2)]' 
            : 'border-slate-700'
        }`}>
          
          <canvas 
            ref={canvasRef} 
            width={900} 
            height={400}
            className="block w-full max-w-[900px]"
            style={{ imageRendering: 'pixelated' }}
          />

          {/* PANTALLA DE INICIO */}
          {gameState === 'idle' && (
            <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center text-center p-8 backdrop-blur-sm z-20">
              <Cpu size={72} className="text-cyan-400 mb-4 animate-pulse" />
              <h2 className="text-4xl font-black text-white mb-2">KERNEL QUEST</h2>
              <p className="text-cyan-400 font-mono text-sm mb-6">LA AVENTURA DEL PROCESO</p>
              <p className="text-slate-300 mb-8 max-w-md text-sm leading-relaxed">
                Eres un proceso que acaba de nacer. Tu misión es atravesar 5 eras de la historia de los Sistemas Operativos para llegar al Kernel y recibir tu PID.
              </p>
              <div className="flex gap-4 mb-8 text-xs text-slate-400">
                <div className="flex items-center gap-1"><kbd className="bg-slate-800 px-2 py-1 rounded border border-slate-600">← →</kbd> Mover</div>
                <div className="flex items-center gap-1"><kbd className="bg-slate-800 px-2 py-1 rounded border border-slate-600">Espacio</kbd> Saltar</div>
                <div className="flex items-center gap-1"><kbd className="bg-slate-800 px-2 py-1 rounded border border-slate-600">X</kbd> Disparar</div>
              </div>
              <button onClick={() => startGame(0)} className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black rounded-xl flex items-center gap-2 transition-all hover:scale-105 shadow-[0_0_20px_rgba(34,211,238,0.5)]">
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
              <button onClick={nextLevel} className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black rounded-xl flex items-center gap-2 transition-all hover:scale-105">
                SIGUIENTE NIVEL <ArrowRight size={20} />
              </button>
            </div>
          )}

          {/* GANASTE */}
          {gameState === 'won' && (
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-900/90 to-black/95 flex flex-col items-center justify-center text-center p-8 z-20">
              <Trophy size={80} className="text-yellow-400 mb-4 drop-shadow-[0_0_20px_rgba(251,191,36,0.8)]" />
              <h2 className="text-4xl font-black text-white mb-2">¡PID ASIGNADO!</h2>
              <p className="text-yellow-400 font-mono text-sm mb-6">MISIÓN CUMPLIDA</p>
              <p className="text-slate-300 mb-6 max-w-md">Has llegado al Kernel y derrotado al Jefe Final. Ahora eres un proceso con identidad propia.</p>
              <div className="bg-black/60 border border-yellow-500/30 rounded-xl p-4 mb-6">
                <p className="text-xs text-slate-400 mb-1">PUNTUACIÓN FINAL</p>
                <p className="text-4xl font-black text-yellow-400">{score}</p>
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
              <button onClick={() => startGame(currentLevelIdx)} className="px-6 py-3 bg-red-500 hover:bg-red-400 text-white font-black rounded-xl flex items-center gap-2">
                <RotateCcw size={20} /> REINTENTAR NIVEL
              </button>
            </div>
          )}
        </div>

        {/* INDICADORES DE NIVEL */}
        <div className="w-full flex justify-center gap-2 mt-4">
          {levels.current.map((lvl, i) => (
            <div 
              key={lvl.id} 
              className={`flex flex-col items-center gap-1 ${
                i === currentLevelIdx ? 'opacity-100' : i < currentLevelIdx ? 'opacity-70' : 'opacity-30'
              }`}
            >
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