import { useEffect, useRef, useState } from 'react';
import { LevelConfig } from '../types';
import { drawCharacter } from './drawCharacter';
import { drawBackground } from './drawBackground';
import { playSound } from './audio';

const W = 900, H = 420, GROUND = 320, PS = 26;

export default function PlatformEngine({ level, onWin, onLose }: { level: LevelConfig; onWin: () => void; onLose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState({ hp: 3, coins: 0, progress: 0 });
  const stateRef = useRef({ px: 100, py: GROUND, vy: 0, onGround: true, camX: 0, hp: 3, invuln: 0, frame: 0, coins: 0, alive: true, won: false, keys: { l: false, r: false, up: false, down: false }, jumpPressed: false, collectibles: level.collectibles.map(c => ({ ...c, taken: false })) });

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const dpr = window.devicePixelRatio || 1; canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d')!; ctx.scale(dpr, dpr);
    const s = stateRef.current;
    Object.assign(s, { px: 100, py: GROUND, vy: 0, onGround: true, camX: 0, hp: 3, invuln: 0, frame: 0, coins: 0, alive: true, won: false, keys: { l: false, r: false, up: false, down: false }, jumpPressed: false, collectibles: level.collectibles.map(c => ({ ...c, taken: false })) });
    const isFly = level.mode === 'flappy' || level.mode === 'fly';

    const kd = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ([' ', 'arrowup', 'w'].includes(k)) { e.preventDefault(); s.jumpPressed = true; s.keys.up = true; }
      if (k === 'arrowdown' || k === 's') s.keys.down = true;
      if (k === 'arrowleft' || k === 'a') s.keys.l = true;
      if (k === 'arrowright' || k === 'd') s.keys.r = true;
    };
    const ku = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if ([' ', 'arrowup', 'w'].includes(k)) s.keys.up = false;
      if (k === 'arrowdown' || k === 's') s.keys.down = false;
      if (k === 'arrowleft' || k === 'a') s.keys.l = false;
      if (k === 'arrowright' || k === 'd') s.keys.r = false;
    };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

    let raf = 0;
    const loop = () => {
      s.frame++;
      if (s.alive && !s.won) {
        if (level.mode === 'platformer') { if (s.keys.r) s.px += level.speed; if (s.keys.l && s.px > 40) s.px -= level.speed; } 
        else { s.px += level.speed; }

        if (level.mode === 'flappy') {
          s.vy += level.gravity; if (s.jumpPressed) s.vy = level.jumpForce; s.py += s.vy; s.py = Math.max(60, Math.min(GROUND - 10, s.py));
        } else if (level.mode === 'fly') {
          if (s.keys.up) s.vy = -6; else if (s.keys.down) s.vy = 6; else s.vy *= 0.85; s.py += s.vy; s.py = Math.max(80, Math.min(GROUND - 20, s.py));
        } else {
          s.vy += level.gravity;
          if (s.jumpPressed && s.onGround) { s.vy = level.jumpForce; s.onGround = false; playSound('/xp-click.mp3', 0.4); }
          s.py += s.vy;
          let onSolid = false;
          if (s.py >= GROUND) { s.py = GROUND; s.vy = 0; onSolid = true; }
          for (const p of level.platforms) { if (s.px + PS / 2 - 4 > p.x && s.px - PS / 2 + 4 < p.x + p.w) { if (s.py >= p.y && s.py - s.vy <= p.y + 6 && s.py < p.y + 30) { s.py = p.y; s.vy = 0; onSolid = true; } } }
          s.onGround = onSolid;
        }
        s.jumpPressed = false; s.camX = Math.max(0, s.px - 300);

        if (s.invuln > 0) s.invuln--;
        else {
          const pTop = s.py - PS, pBot = s.py, pLeft = s.px - PS / 2, pRight = s.px + PS / 2;
          for (const ob of level.obstacles) {
            const obY = GROUND - ob.h + (ob.yOffset || 0);
            if (pRight > ob.x && pLeft < ob.x + ob.w && pBot > obY && pTop < obY + ob.h) { s.hp--; s.invuln = 90; setHud(h => ({ ...h, hp: s.hp })); if (s.hp <= 0) { s.alive = false; setTimeout(onLose, 600); return; } break; }
          }
        }
        for (const c of s.collectibles) { if (!c.taken && Math.abs(c.x - s.px) < PS && Math.abs(c.y - s.py) < PS + 10) { c.taken = true; s.coins++; setHud(h => ({ ...h, coins: s.coins })); playSound('/xp-musica1.mpeg', 0.2); } }
        setHud(h => ({ ...h, progress: Math.min(1, s.px / (level.length - 100)) }));
        if (s.px >= level.length - 100) { s.won = true; setTimeout(onWin, 400); return; }
      }

      drawBackground(ctx, W, GROUND, level, s.camX, s.frame);
      if (!isFly) { ctx.fillStyle = level.groundColor; ctx.fillRect(0, GROUND, W, H - GROUND); ctx.fillStyle = level.groundLine; ctx.fillRect(0, GROUND, W, 3); }
      for (const p of level.platforms) { const sx = p.x - s.camX; if (sx > -200 && sx < W + 200) { ctx.fillStyle = level.groundColor; ctx.fillRect(sx, p.y, p.w, 14); ctx.fillStyle = level.groundLine; ctx.fillRect(sx, p.y, p.w, 3); } }
      for (const ob of level.obstacles) {
        const sx = ob.x - s.camX;
        if (sx > -100 && sx < W + 100) {
          const obY = GROUND - ob.h + (ob.yOffset || 0);
          ctx.fillStyle = level.accent; ctx.fillRect(sx, obY, ob.w, ob.h); ctx.strokeStyle = level.fg; ctx.lineWidth = 2; ctx.strokeRect(sx, obY, ob.w, ob.h);
          if (level.obstacleEmoji) { ctx.font = '22px serif'; ctx.fillText(level.obstacleEmoji, sx + 8, obY + ob.h / 2 + 8); }
          if (ob.label) { ctx.fillStyle = level.fg; ctx.font = 'bold 10px monospace'; ctx.fillText(ob.label, sx - 4, obY - 6); }
        }
      }
      for (const c of s.collectibles) { if (c.taken) continue; const sx = c.x - s.camX; if (sx > -40 && sx < W + 40) { const bob = Math.sin((s.frame + c.x) * 0.1) * 3; ctx.font = '20px serif'; ctx.fillText(level.collectibleEmoji || '⭐', sx - 10, c.y + bob); } }
      const goalX = level.length - 100 - s.camX;
      if (goalX > -60 && goalX < W + 60) { ctx.fillStyle = level.groundLine; ctx.fillRect(goalX, GROUND - 90, 4, 90); ctx.fillStyle = level.fg; ctx.beginPath(); ctx.moveTo(goalX + 4, GROUND - 90); ctx.lineTo(goalX + 50, GROUND - 72); ctx.lineTo(goalX + 4, GROUND - 54); ctx.closePath(); ctx.fill(); }
      const px = s.px - s.camX;
      if (s.invuln === 0 || Math.floor(s.frame / 4) % 2 === 0) { drawCharacter(ctx, level.character, px, s.py, PS, level.fg, s.frame); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [level, onWin, onLose]);

  const triggerJump = () => { const s = stateRef.current; s.jumpPressed = true; s.keys.up = true; setTimeout(() => (s.keys.up = false), 100); };
  const setKey = (k: 'l' | 'r' | 'down', v: boolean) => { stateRef.current.keys[k] = v; };

  return (
    <div className="w-full select-none">
      <div className="flex justify-between items-center px-3 py-2 font-mono text-sm" style={{ background: level.skyColors[0], color: level.fg }}>
        <span className="font-bold">{level.name} · {level.year}</span><span>❤️ {'♥'.repeat(hud.hp)}{'♡'.repeat(Math.max(0, 3 - hud.hp))}</span><span>{level.collectibleEmoji || '⭐'} {hud.coins} · {Math.round(hud.progress * 100)}%</span>
      </div>
      <canvas ref={canvasRef} className="w-full block" style={{ aspectRatio: `${W}/${H}`, imageRendering: 'pixelated' }} />
      <div className="h-1.5" style={{ background: `${level.accent}44` }}><div className="h-full transition-all" style={{ width: `${hud.progress * 100}%`, background: level.groundLine }} /></div>
      <div className="lg:hidden grid grid-cols-3 gap-2 p-2" style={{ background: level.skyColors[1] }}>
        {level.mode === 'platformer' ? <button onTouchStart={() => setKey('l', true)} onTouchEnd={() => setKey('l', false)} className="py-4 rounded font-bold text-2xl" style={{ background: level.accent, color: level.fg }}>←</button> : <div />}
        <button onTouchStart={triggerJump} className="py-4 rounded font-bold text-base" style={{ background: level.groundLine, color: level.skyColors[0] }}>{level.mode === 'flappy' || level.mode === 'fly' ? '⬆️' : 'SALTAR'}</button>
        {level.mode === 'platformer' ? <button onTouchStart={() => setKey('r', true)} onTouchEnd={() => setKey('r', false)} className="py-4 rounded font-bold text-2xl" style={{ background: level.accent, color: level.fg }}>→</button> : level.mode === 'fly' ? <button onTouchStart={() => setKey('down', true)} onTouchEnd={() => setKey('down', false)} className="py-4 rounded font-bold text-base" style={{ background: level.accent, color: level.fg }}>⬇️</button> : <div />}
      </div>
    </div>
  );
}