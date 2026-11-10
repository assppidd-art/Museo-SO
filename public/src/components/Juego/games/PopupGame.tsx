import { useEffect, useRef, useState } from 'react';
import { playSound } from '../engine/audio';

const W = 900, H = 420, GROUND = 320, PS = 26;
const GRAVITY = 0.8, JUMP = -15, SPEED = 4;

type Popup = { id: number; x: number; y: number; w: number; h: number; title: string; msg: string };

export default function PopupGame({ onWin, onLose }: { onWin: () => void; onLose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState({ hp: 3, progress: 0 });
  const [popups, setPopups] = useState<Popup[]>([]);

  const stateRef = useRef({
    px: 100, py: GROUND, vy: 0, onGround: true, camX: 0, hp: 3, invuln: 0, frame: 0,
    alive: true, won: false, frozen: false, nextPopupAt: 90, popupId: 0,
    obstacles: [{ x: 800, w: 40, h: 50 }, { x: 1400, w: 40, h: 60 }, { x: 2100, w: 40, h: 50 }, { x: 2800, w: 40, h: 60 }],
    length: 3400,
  });

  const closePopup = (id: number) => {
    playSound('/win95-click.mp3', 0.5);
    setPopups(prev => prev.filter(p => p.id !== id));
    if (popups.length <= 1) stateRef.current.frozen = false;
  };

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d')!; ctx.scale(dpr, dpr);
    const s = stateRef.current;

    const kd = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (s.onGround && s.alive && !s.won && !s.frozen) { s.vy = JUMP; s.onGround = false; playSound('/win95-click.mp3', 0.4); }
      }
    };
    window.addEventListener('keydown', kd);

    let raf = 0;
    const loop = () => {
      s.frame++;
      if (s.alive && !s.won) {
        if (!s.frozen) s.px += SPEED;
        s.vy += GRAVITY; s.py += s.vy;
        if (s.py >= GROUND) { s.py = GROUND; s.vy = 0; s.onGround = true; }
        s.camX = Math.max(0, s.px - 300);

        if (s.frame >= s.nextPopupAt && !s.frozen) {
          const np: Popup = {
            id: s.popupId++, x: 100 + Math.random() * (W - 350), y: 80 + Math.random() * 160, w: 260, h: 130,
            title: ['⚠️ Error', '📢 Aviso', '💬 Sistema'][Math.floor(Math.random() * 3)],
            msg: ['Aplicación no responde', '¿Actualizar ahora?', 'Nuevo mensaje', 'Virus detectado', '¿Reiniciar?'][Math.floor(Math.random() * 5)],
          };
          setPopups(prev => [...prev, np]); s.frozen = true; s.nextPopupAt = s.frame + 300;
          setTimeout(() => { setPopups(prev => prev.filter(p => p.id !== np.id)); if (stateRef.current) stateRef.current.frozen = false; }, 6000);
        }

        if (s.invuln > 0) s.invuln--;
        else {
          for (const ob of s.obstacles) {
            const obY = GROUND - ob.h;
            if (s.px + PS/2 - 6 > ob.x && s.px - PS/2 + 6 < ob.x + ob.w && s.py > obY && s.py - PS < obY + ob.h) {
              s.hp--; s.invuln = 90; setHud(h => ({ ...h, hp: s.hp }));
              if (s.hp <= 0) { s.alive = false; setTimeout(onLose, 500); return; }
              break;
            }
          }
        }
        setHud(h => ({ ...h, progress: Math.min(1, s.px / s.length) }));
        if (s.px >= s.length - 100) { s.won = true; setTimeout(onWin, 400); return; }
      }

      const g = ctx.createLinearGradient(0, 0, 0, GROUND);
      g.addColorStop(0, '#008080'); g.addColorStop(1, '#006666');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND);
      ctx.fillStyle = '#c0c0c0'; ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = '#000080'; ctx.fillRect(0, GROUND, W, 3);

      ctx.font = 'bold 11px monospace';
      for (let i = 0; i < 6; i++) {
        const x = (i * 180 - s.camX * 0.2) % (W + 100);
        ctx.fillStyle = '#00008022'; ctx.fillRect(x, 60 + (i % 3) * 40, 100, 60);
        ctx.strokeStyle = '#ffffff44'; ctx.strokeRect(x, 60 + (i % 3) * 40, 100, 60);
      }

      for (const ob of s.obstacles) {
        const sx = ob.x - s.camX;
        if (sx > -100 && sx < W + 100) {
          const obY = GROUND - ob.h;
          ctx.fillStyle = '#000080'; ctx.fillRect(sx, obY, ob.w, ob.h);
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(sx, obY, ob.w, ob.h);
          ctx.font = '22px serif'; ctx.fillText('❌', sx + 8, obY + ob.h/2 + 8);
        }
      }

      const gx = s.length - 100 - s.camX;
      if (gx > -60 && gx < W + 60) {
        ctx.fillStyle = '#000080'; ctx.fillRect(gx, GROUND - 90, 4, 90);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(gx + 4, GROUND - 90); ctx.lineTo(gx + 50, GROUND - 72); ctx.lineTo(gx + 4, GROUND - 54); ctx.closePath(); ctx.fill();
      }

      const px = s.px - s.camX;
      if (s.invuln === 0 || Math.floor(s.frame / 4) % 2 === 0) {
        ctx.fillStyle = '#000'; ctx.fillRect(px - PS/2, s.py - PS + 4, PS, PS - 4);
        ctx.fillStyle = '#FFD966'; ctx.fillRect(px - PS/2 + 2, s.py - PS + 6, PS - 4, PS - 8);
        ctx.fillStyle = '#FFB800'; ctx.fillRect(px - PS/2 + 2, s.py - PS, PS * 0.5, 6);
      }

      if (s.frozen && popups.length > 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
        ctx.fillText('⏸️ CIERRA EL POP-UP PARA CONTINUAR', W/2, 45); ctx.textAlign = 'start';
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); };
  }, [onWin, onLose, popups.length]);

  return (
    <div className="w-full select-none relative">
      <div className="flex justify-between items-center px-3 py-2 font-mono text-sm bg-[#008080] text-white">
        <span className="font-bold">Windows 95 · 1995</span>
        <span>❤️ {'♥'.repeat(hud.hp)}{'♡'.repeat(Math.max(0, 3 - hud.hp))}</span>
        <span>🚀 {Math.round(hud.progress * 100)}%</span>
      </div>
      <div className="relative">
        <canvas ref={canvasRef} className="w-full block" style={{ aspectRatio: `${W}/${H}` }} />
        {popups.map(p => (
          <div key={p.id} className="absolute font-mono shadow-2xl select-none" style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, width: `${(p.w / W) * 100}%`, background: '#c0c0c0', border: '2px solid #000' }}>
            <div className="flex items-center justify-between px-2 py-1 text-xs font-bold" style={{ background: '#000080', color: '#fff' }}>
              <span>{p.title}</span>
              <button onClick={() => closePopup(p.id)} className="w-5 h-5 flex items-center justify-center font-bold hover:bg-red-500" style={{ background: '#c0c0c0', color: '#000', border: '1px outset #fff' }}>✕</button>
            </div>
            <div className="p-3 text-xs text-black">{p.msg}</div>
            <div className="px-3 pb-2 text-right">
              <button onClick={() => closePopup(p.id)} className="px-4 py-1 text-xs font-bold" style={{ background: '#c0c0c0', color: '#000', border: '2px outset #fff' }}>Aceptar</button>
            </div>
          </div>
        ))}
      </div>
      <div className="h-1.5 bg-black/20"><div className="h-full bg-[#000080] transition-all" style={{ width: `${hud.progress * 100}%` }} /></div>
      <div className="px-3 py-2 text-center font-mono text-xs text-white bg-[#008080]">⌨️ ESPACIO saltar · 🖱️ Cierra pop-ups con ✕</div>
    </div>
  );
}