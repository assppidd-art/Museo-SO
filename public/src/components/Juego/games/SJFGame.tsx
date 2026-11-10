import { useEffect, useRef, useState } from 'react';
import { playSound } from '../engine/audio';

const W = 900, H = 420, GROUND = 320, PS = 26;
const GRAVITY = 0.85, JUMP = -16, SPEED = 5;

type Proc = { id: string; ms: number; color: string };
const PROCS: Proc[] = [
  { id: 'P1', ms: 6, color: '#00ff88' }, { id: 'P2', ms: 2, color: '#0088ff' },
  { id: 'P3', ms: 8, color: '#ff88aa' }, { id: 'P4', ms: 4, color: '#ffcc00' },
  { id: 'P5', ms: 5, color: '#88ffcc' },
];

export default function SJFGame({ onWin, onLose }: { onWin: () => void; onLose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState({ hp: 3, progress: 0, queue: [] as Proc[], hits: 0 });

  const decisions = [
    { x: 700,  procs: [PROCS[0], PROCS[1], PROCS[2]], decided: false },
    { x: 1500, procs: [PROCS[3], PROCS[4], PROCS[1]], decided: false },
    { x: 2300, procs: [PROCS[2], PROCS[0], PROCS[3]], decided: false },
  ];

  const stateRef = useRef({
    px: 100, py: GROUND, vy: 0, onGround: true, camX: 0, hp: 3, invuln: 0, frame: 0, alive: true, won: false, hits: 0,
    decisions: decisions.map(d => ({ ...d })), length: 3000,
  });

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const ctx = canvas.getContext('2d')!; ctx.scale(dpr, dpr);
    const s = stateRef.current;

    const kd = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (s.onGround && s.alive && !s.won) { s.vy = JUMP; s.onGround = false; playSound('/xp-click.mp3', 0.3); }
      }
    };
    window.addEventListener('keydown', kd);

    let raf = 0;
    const loop = () => {
      s.frame++;
      if (s.alive && !s.won) {
        s.px += SPEED; s.vy += GRAVITY; s.py += s.vy;
        if (s.py >= GROUND) { s.py = GROUND; s.vy = 0; s.onGround = true; }
        s.camX = Math.max(0, s.px - 300);

        const active = s.decisions.find(d => Math.abs(d.x - s.px) < 200 && !d.decided);
        setHud(h => ({ ...h, queue: active ? active.procs : [], progress: Math.min(1, s.px / s.length) }));

        for (const d of s.decisions) {
          if (d.decided) continue;
          const shortest = d.procs.reduce((a, b) => a.ms < b.ms ? a : b);
          for (let i = 0; i < d.procs.length; i++) {
            const proc = d.procs[i];
            const px = d.x + (i - 1) * 80; const py = GROUND - 130;
            const dx = Math.abs(s.px - px), dy = Math.abs((s.py - PS/2) - py);
            if (dx < 30 && dy < 30) {
              d.decided = true;
              if (proc.id === shortest.id) { s.hits++; setHud(h => ({ ...h, hits: s.hits })); playSound('/win95-click.mp3', 0.7); }
              else if (s.invuln === 0) { s.hp--; s.invuln = 90; setHud(h => ({ ...h, hp: s.hp })); if (s.hp <= 0) { s.alive = false; setTimeout(onLose, 500); return; } }
              break;
            }
          }
        }
        if (s.invuln > 0) s.invuln--;
        if (s.px >= s.length - 50) { s.won = true; setTimeout(onWin, 400); return; }
      }

      ctx.fillStyle = '#0f0f0f'; ctx.fillRect(0, 0, W, GROUND);
      ctx.fillStyle = '#1f1f1f'; ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = '#00ff88'; ctx.fillRect(0, GROUND, W, 3);

      ctx.font = 'bold 11px monospace';
      for (let i = 0; i < 8; i++) {
        const x = (i * 140 - s.camX * 0.15) % (W + 100);
        ctx.fillStyle = '#0088ff33'; ctx.fillRect(x, 30, 90, 45);
        ctx.strokeStyle = '#0088ff66'; ctx.strokeRect(x, 30, 90, 45);
        ctx.fillStyle = '#0088ffaa'; ctx.fillText(`P${(i % 4) + 1}`, x + 6, 48);
      }

      for (const d of s.decisions) {
        const sx = d.x - s.camX;
        if (sx < -300 || sx > W + 300) continue;
        const shortest = d.procs.reduce((a, b) => a.ms < b.ms ? a : b);
        d.procs.forEach((p, i) => {
          const px = sx + (i - 1) * 80; const py = GROUND - 130;
          const isShortest = p.id === shortest.id;
          ctx.globalAlpha = d.decided ? 0.35 : 1;
          ctx.fillStyle = p.color + '66'; ctx.fillRect(px - 28, py - 28, 56, 56);
          ctx.strokeStyle = p.color; ctx.lineWidth = isShortest ? 4 : 2; ctx.strokeRect(px - 28, py - 28, 56, 56);
          ctx.fillStyle = '#000'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
          ctx.fillText(p.id, px, py - 4); ctx.fillText(`${p.ms}ms`, px, py + 14); ctx.textAlign = 'start';
          if (isShortest && !d.decided) { ctx.fillStyle = '#00ff88'; ctx.font = 'bold 20px monospace'; ctx.fillText('⭐', px - 10, py - 38); }
          ctx.globalAlpha = 1;
        });
      }

      const gx = s.length - 50 - s.camX;
      if (gx > -60 && gx < W + 60) {
        ctx.fillStyle = '#00ff88'; ctx.fillRect(gx, GROUND - 90, 4, 90);
        ctx.fillStyle = '#00ff88'; ctx.beginPath(); ctx.moveTo(gx + 4, GROUND - 90); ctx.lineTo(gx + 50, GROUND - 72); ctx.lineTo(gx + 4, GROUND - 54); ctx.closePath(); ctx.fill();
      }

      const px = s.px - s.camX;
      if (s.invuln === 0 || Math.floor(s.frame / 4) % 2 === 0) {
        ctx.fillStyle = '#0f0f0f'; ctx.fillRect(px - PS/2, s.py - PS, PS, PS);
        ctx.strokeStyle = '#00ff88'; ctx.lineWidth = 2; ctx.strokeRect(px - PS/2, s.py - PS, PS, PS);
        ctx.fillStyle = '#00ff88'; ctx.fillRect(px - PS/2 + PS*0.3, s.py - PS + PS*0.3, PS*0.4, PS*0.4);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); };
  }, [onWin, onLose]);

  return (
    <div className="w-full select-none">
      <div className="flex justify-between items-center px-3 py-2 font-mono text-sm bg-[#0f0f0f] text-[#00ff88]">
        <span className="font-bold">Procesos · SJF</span>
        <span>❤️ {'♥'.repeat(hud.hp)}{'♡'.repeat(Math.max(0, 3 - hud.hp))}</span>
        <span>⭐ {hud.hits}/3 · {Math.round(hud.progress * 100)}%</span>
      </div>
      {hud.queue.length > 0 && (
        <div className="bg-black px-3 py-2 font-mono text-xs text-[#00ff88] border-y border-[#00ff88]">
          <div className="font-bold mb-1">📋 COLA (SJF = primero el más corto)</div>
          <div className="flex flex-wrap gap-2">
            {hud.queue.map((p, i) => {
              const shortest = hud.queue.reduce((a, b) => a.ms < b.ms ? a : b);
              return (
                <span key={i} className="px-2 py-1 rounded" style={{ background: p.color + '33', border: `1px solid ${p.color}`, color: p.color }}>
                  {p.id} ({p.ms}ms) {p.id === shortest.id ? '⭐' : ''}
                </span>
              );
            })}
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="w-full block" style={{ aspectRatio: `${W}/${H}` }} />
      <div className="h-1.5 bg-[#00ff8833]"><div className="h-full bg-[#00ff88] transition-all" style={{ width: `${hud.progress * 100}%` }} /></div>
      <div className="px-3 py-2 text-center font-mono text-xs bg-[#0088ff] text-white">⚡ ESPACIO saltar · Salta sobre el ⭐</div>
    </div>
  );
}