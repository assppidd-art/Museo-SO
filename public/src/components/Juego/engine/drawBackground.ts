import { LevelConfig } from '../types';
export function drawBackground(ctx: CanvasRenderingContext2D, W: number, ground: number, level: LevelConfig, camX: number, frame: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, ground); grad.addColorStop(0, level.skyColors[0]); grad.addColorStop(1, level.skyColors[1]); ctx.fillStyle = grad; ctx.fillRect(0, 0, W, ground);
  const { pattern, accent, fg } = level;
  if (pattern === 'grid') {
    ctx.strokeStyle = `${fg}33`; ctx.lineWidth = 1; for (let x = -((camX * 0.3) % 40); x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ground); ctx.stroke(); } for (let y = 0; y < ground; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  } else if (pattern === 'xp') {
    ctx.fillStyle = '#5DAA6E'; for (let i = 0; i < 4; i++) { const hx = ((i * 300 - camX * 0.4) % (W + 300)) - 100; ctx.beginPath(); ctx.arc(hx, ground, 110, Math.PI, 0); ctx.fill(); } ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const cx = ((i * 220 - camX * 0.2) % (W + 220)); ctx.beginPath(); ctx.arc(cx, 60, 18, 0, Math.PI * 2); ctx.arc(cx + 22, 60, 25, 0, Math.PI * 2); ctx.arc(cx + 48, 60, 18, 0, Math.PI * 2); ctx.fill(); }
  } else if (pattern === 'win95') {
    for (let i = 0; i < 6; i++) { const x = (i * 180 - camX * 0.2) % (W + 100); ctx.fillStyle = `${accent}22`; ctx.fillRect(x, 60 + (i % 3) * 40, 100, 60); ctx.strokeStyle = `${fg}44`; ctx.strokeRect(x, 60 + (i % 3) * 40, 100, 60); }
  } else if (pattern === 'mobile') {
    ctx.strokeStyle = `${accent}33`; ctx.lineWidth = 1; for (let y = 40; y < ground; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } for (let x = 60 - ((camX * 0.2) % 60); x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, ground); ctx.stroke(); }
  } else if (pattern === 'voice') {
    ctx.strokeStyle = `${accent}66`; ctx.lineWidth = 2; for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let x = 0; x < W; x += 4) { const y = 90 + r * 65 + Math.sin((x + camX * 0.3 + frame * 0.5) * 0.02) * 18; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  } else if (pattern === 'neural') {
    for (let i = 0; i < 20; i++) { const x = (i * 71 - camX * 0.15) % W; const y = (i * 43) % ground; const pulse = 0.5 + Math.sin(frame * 0.05 + i) * 0.5; ctx.fillStyle = `rgba(0,217,255,${pulse * 0.6})`; ctx.fillRect(x, y, 3, 3); }
  } else if (pattern === 'process') {
    ctx.font = 'bold 11px monospace'; for (let i = 0; i < 8; i++) { const x = (i * 140 - camX * 0.15) % W; ctx.fillStyle = `${accent}33`; ctx.fillRect(x, 30, 90, 45); ctx.strokeStyle = `${accent}66`; ctx.strokeRect(x, 30, 90, 45); ctx.fillStyle = `${accent}aa`; ctx.fillText(`P${(i % 4) + 1}`, x + 6, 48); }
  }
}