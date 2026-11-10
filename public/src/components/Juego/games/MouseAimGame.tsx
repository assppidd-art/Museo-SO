import { useEffect, useRef, useState } from 'react';
import { playSound } from '../engine/audio';

const W = 900, H = 420;
const PS = 24;

export default function MouseAimGame({ onWin, onLose }: { onWin: () => void; onLose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState({ hp: 3, icons: 0, progress: 0 });

  const stateRef = useRef({
    tx: 100, ty: 320, px: 100, py: 320, hp: 3, invuln: 0, frame: 0,
    iconsTaken: new Set<number>(), alive: true, won: false,
  });

  const obstacles = [
    { x: 150, y: 60, w: 220, h: 90 }, { x: 380, y: 200, w: 180, h: 140 },
    { x: 580, y: 40, w: 150, h: 220 }, { x: 720, y: 180, w: 140, h: 160 },
  ];
  const icons = [
    { x: 100, y: 200 }, { x: 300, y: 320 }, { x: 480, y: 100 },
    { x: 620, y: 320 }, { x: 700, y: 60 }, { x: 850, y: 320 },
  ];
  const goal = { x: 870, y: 200, w: 30, h: 200 };

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d')!;
    const s = stateRef.current;

    const onMove = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect();
      s.tx = (cx - r.left) * (W / r.width);
      s.ty = (cy - r.top) * (H / r.height);
    };
    const onMouse = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => { if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY); };
    
    canvas.addEventListener('mousemove', onMouse);
    canvas.addEventListener('touchmove', onTouch, { passive: true });
    canvas.addEventListener('touchstart', onTouch, { passive: true });

    let raf = 0;
    const loop = () => {
      s.frame++;
      if (s.alive && !s.won) {
        const dx = s.tx - s.px, dy = s.ty - s.py;
        const dist = Math.hypot(dx, dy);
        if (dist > 0) {
          const spd = Math.min(dist, 9);
          s.px += (dx / dist) * spd;
          s.py += (dy / dist) * spd;
        }
        s.px = Math.max(PS / 2, Math.min(W - PS / 2, s.px));
        s.py = Math.max(PS / 2, Math.min(H - PS / 2, s.py));

        if (s.invuln > 0) s.invuln--;
        else {
          for (const ob of obstacles) {
            if (s.px + PS/2 > ob.x && s.px - PS/2 < ob.x + ob.w && s.py + PS/2 > ob.y && s.py - PS/2 < ob.y + ob.h) {
              s.hp--; s.invuln = 60;
              setHud(h => ({ ...h, hp: s.hp }));
              if (s.hp <= 0) { s.alive = false; setTimeout(onLose, 500); return; }
              break;
            }
          }
        }

        icons.forEach((ic, i) => {
          if (s.iconsTaken.has(i)) return;
          if (Math.abs(s.px - ic.x) < PS && Math.abs(s.py - ic.y) < PS) {
            s.iconsTaken.add(i);
            setHud(h => ({ ...h, icons: s.iconsTaken.size }));
            playSound('/mac-click.mp3', 0.5);
          }
        });

        if (s.px > goal.x && s.px < goal.x + goal.w && s.py > goal.y) {
          s.won = true; setTimeout(onWin, 400); return;
        }
        setHud(h => ({ ...h, progress: Math.min(1, s.px / (W - 50)) }));
      }

      ctx.fillStyle = '#f5f5f5'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#d0d0d080'; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, 24);
      ctx.strokeStyle = '#000'; ctx.strokeRect(0, 0, W, 24);
      ctx.fillStyle = '#000'; ctx.font = 'bold 12px monospace'; ctx.fillText('⌘  File  Edit  View  Special', 8, 17);

      ctx.fillStyle = '#33cc33'; ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
      ctx.fillText('META', goal.x + goal.w/2, goal.y + goal.h/2); ctx.textAlign = 'start';

      for (const ob of obstacles) {
        ctx.fillStyle = '#d4d0c8'; ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        ctx.fillStyle = '#000'; ctx.fillRect(ob.x + 2, ob.y + 2, ob.w - 4, ob.h - 4);
        ctx.fillStyle = '#fff'; ctx.fillRect(ob.x + 3, ob.y + 3, ob.w - 6, 14);
        ctx.fillStyle = '#000'; ctx.font = 'bold 10px monospace'; ctx.fillText('Ventana', ob.x + 8, ob.y + 14);
        ctx.fillStyle = '#fff'; ctx.fillRect(ob.x + ob.w - 18, ob.y + 4, 12, 12);
        ctx.strokeStyle = '#000'; ctx.strokeRect(ob.x + ob.w - 18, ob.y + 4, 12, 12);
      }

      icons.forEach((ic, i) => {
        if (s.iconsTaken.has(i)) return;
        const bob = Math.sin((s.frame + i * 20) * 0.1) * 3;
        ctx.font = '26px serif'; ctx.fillText('💾', ic.x - 13, ic.y + 8 + bob);
      });

      if (s.invuln === 0 || Math.floor(s.frame / 4) % 2 === 0) {
        ctx.fillStyle = '#000'; ctx.beginPath();
        ctx.moveTo(s.px - 8, s.py - 14); ctx.lineTo(s.px - 8, s.py + 14);
        ctx.lineTo(s.px - 2, s.py + 7); ctx.lineTo(s.px + 3, s.py + 16);
        ctx.lineTo(s.px + 7, s.py + 13); ctx.lineTo(s.px + 2, s.py + 5);
        ctx.lineTo(s.px + 11, s.py + 3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); canvas.removeEventListener('mousemove', onMouse); canvas.removeEventListener('touchmove', onTouch); canvas.removeEventListener('touchstart', onTouch); };
  }, [onWin, onLose]);

  return (
    <div className="w-full select-none">
      <div className="flex justify-between items-center px-3 py-2 font-mono text-sm bg-[#e8e8e8] text-black">
        <span className="font-bold">Macintosh · 1984</span>
        <span>❤️ {'♥'.repeat(hud.hp)}{'♡'.repeat(Math.max(0, 3 - hud.hp))}</span>
        <span>💾 {hud.icons}/6 · {Math.round(hud.progress * 100)}%</span>
      </div>
      <canvas ref={canvasRef} className="w-full block cursor-none" style={{ aspectRatio: `${W}/${H}` }} />
      <div className="h-1.5 bg-black/20"><div className="h-full bg-black transition-all" style={{ width: `${hud.progress * 100}%` }} /></div>
      <div className="px-3 py-2 text-center font-mono text-xs text-gray-700 bg-white">🖱️ Mueve el ratón (o dedo) · Tú ERES el cursor</div>
    </div>
  );
}