import { useEffect, useRef, useState } from 'react';
import { playSound } from '../engine/audio';

const W = 900, H = 420, PS = 24;
const GRAVITY = 0.9, SPEED = 4;

export default function GravityFlipGame({ onWin, onLose }: { onWin: () => void; onLose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState({ hp: 3, progress: 0 });

  const stateRef = useRef({
    px: 100, py: H/2, vy: 0, gravityDir: 1 as 1 | -1, camX: 0, hp: 3, invuln: 0, frame: 0, alive: true, won: false,
    obstacles: [
      { x: 600, side: 'top' as const, w: 60, h: 110 }, { x: 900, side: 'bottom' as const, w: 60, h: 110 },
      { x: 1250, side: 'top' as const, w: 60, h: 130 }, { x: 1600, side: 'bottom' as const, w: 60, h: 130 },
      { x: 1950, side: 'top' as const, w: 60, h: 110 }, { x: 2200, side: 'bottom' as const, w: 60, h: 110 },
    ],
    stars: [
      { x: 300, y: 120, taken: false }, { x: 500, y: 300, taken: false }, { x: 750, y: 120, taken: false },
      { x: 1050, y: 300, taken: false }, { x: 1400, y: 120, taken: false }, { x: 1750, y: 300, taken: false },
      { x: 2100, y: 120, taken: false }, { x: 2350, y: 300, taken: false },
    ],
    length: 2600,
  });

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d')!; const s = stateRef.current;

    const flip = () => {
      if (!s.alive || s.won) return;
      s.gravityDir = (s.gravityDir === 1 ? -1 : 1) as 1 | -1;
      s.vy = 0; playSound('/xp-click.mp3', 0.6);
    };

    const kd = (e: KeyboardEvent) => { if ([' ', 'ArrowUp', 'ArrowDown', 'w', 's'].includes(e.key) || e.code === 'Space') { e.preventDefault(); flip(); } };
    const onClick = (e: MouseEvent) => { e.preventDefault(); flip(); };
    const onTouch = (e: TouchEvent) => { e.preventDefault(); flip(); };
    
    window.addEventListener('keydown', kd);
    canvas.addEventListener('mousedown', onClick);
    canvas.addEventListener('touchstart', onTouch, { passive: false });

    let raf = 0;
    const loop = () => {
      s.frame++;
      if (s.alive && !s.won) {
        s.px += SPEED; s.vy += GRAVITY * s.gravityDir; s.py += s.vy;
        if (s.py <= PS/2 + 30) { s.py = PS/2 + 30; s.vy = 0; }
        if (s.py >= H - PS/2 - 30) { s.py = H - PS/2 - 30; s.vy = 0; }
        s.camX = Math.max(0, s.px - 300);

        if (s.invuln > 0) s.invuln--;
        else {
          for (const ob of s.obstacles) {
            const obY = ob.side === 'top' ? 0 : H - ob.h;
            if (s.px + PS/2 > ob.x && s.px - PS/2 < ob.x + ob.w && s.py + PS/2 > obY && s.py - PS/2 < obY + ob.h) {
              s.hp--; s.invuln = 90; setHud(h => ({ ...h, hp: s.hp }));
              if (s.hp <= 0) { s.alive = false; setTimeout(onLose, 500); return; }
              break;
            }
          }
        }

        for (const st of s.stars) { if (!st.taken && Math.abs(st.x - s.px) < PS && Math.abs(st.y - s.py) < PS) { st.taken = true; playSound('/xp-musica1.mpeg', 0.2); } }
        setHud(h => ({ ...h, progress: Math.min(1, s.px / s.length) }));
        if (s.px >= s.length - 50) { s.won = true; setTimeout(onWin, 400); return; }
      }

      ctx.fillStyle = '#1a1a2e'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#e9456033'; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 50) { const sx = x - ((s.camX * 0.3) % 50); ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      ctx.fillStyle = '#e9456088'; ctx.font = 'bold 14px monospace';
      ctx.fillText(`GRAVEDAD ${s.gravityDir === 1 ? '↓' : '↑'}`, 20, 30);

      for (const ob of s.obstacles) {
        const sx = ob.x - s.camX;
        if (sx > -100 && sx < W + 100) {
          const obY = ob.side === 'top' ? 0 : H - ob.h;
          ctx.fillStyle = '#e94560'; ctx.fillRect(sx, obY, ob.w, ob.h);
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(sx, obY, ob.w, ob.h);
          ctx.font = '26px serif'; ctx.fillText('📱', sx + 15, ob.side === 'top' ? ob.h/2 + 10 : H - ob.h/2 + 10);
        }
      }

      for (const st of s.stars) {
        if (st.taken) continue;
        const sx = st.x - s.camX;
        if (sx > -40 && sx < W + 40) { const bob = Math.sin((s.frame + st.x) * 0.1) * 3; ctx.font = '22px serif'; ctx.fillText('⭐', sx - 11, st.y + bob); }
      }

      const px = s.px - s.camX;
      if (s.invuln === 0 || Math.floor(s.frame / 4) % 2 === 0) {
        ctx.fillStyle = '#1a1a2e'; ctx.fillRect(px - PS/2 + 3, s.py - PS/2, PS - 6, PS);
        ctx.strokeStyle = '#e94560'; ctx.lineWidth = 2; ctx.strokeRect(px - PS/2 + 3, s.py - PS/2, PS - 6, PS);
        ctx.fillStyle = '#e94560'; ctx.fillRect(px - PS/2 + 6, s.py - PS/2 + 5, PS - 12, PS - 12);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); canvas.removeEventListener('mousedown', onClick); canvas.removeEventListener('touchstart', onTouch); };
  }, [onWin, onLose]);

  return (
    <div className="w-full select-none">
      <div className="flex justify-between items-center px-3 py-2 font-mono text-sm bg-[#1a1a2e] text-white">
        <span className="font-bold">Movilidad · 2007</span>
        <span>❤️ {'♥'.repeat(hud.hp)}{'♡'.repeat(Math.max(0, 3 - hud.hp))}</span>
        <span>⭐ {Math.round(hud.progress * 100)}%</span>
      </div>
      <canvas ref={canvasRef} className="w-full block cursor-pointer" style={{ aspectRatio: `${W}/${H}` }} />
      <div className="h-1.5 bg-[#e9456044]"><div className="h-full bg-[#e94560] transition-all" style={{ width: `${hud.progress * 100}%` }} /></div>
      <div className="px-3 py-2 text-center font-mono text-xs text-white bg-[#e94560]">📱 Toca / clic / ESPACIO para cambiar gravedad</div>
    </div>
  );
}