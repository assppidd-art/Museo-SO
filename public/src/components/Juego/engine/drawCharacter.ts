import { CharType } from '../types';
export function drawCharacter(ctx: CanvasRenderingContext2D, type: CharType, x: number, y: number, size: number, color: string, frame: number) {
  const left = x - size / 2; const top = y - size;
  ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = color;
  if (type === 'block') {
    if (Math.floor(frame / 15) % 2 === 0) { ctx.fillStyle = color; ctx.fillRect(left, top, size, size); }
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(left, top, size, size);
  } else if (type === 'cursor') {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(left, top + size); ctx.lineTo(left + size * 0.35, top + size * 0.7); ctx.lineTo(left + size * 0.6, top + size); ctx.lineTo(left + size * 0.75, top + size * 0.85); ctx.lineTo(left + size * 0.5, top + size * 0.6); ctx.lineTo(left + size, top + size * 0.55); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
  } else if (type === 'folder') {
    ctx.fillStyle = '#000'; ctx.fillRect(left, top + 4, size, size - 4); ctx.fillStyle = '#FFD966'; ctx.fillRect(left + 2, top + 6, size - 4, size - 8); ctx.fillStyle = '#FFB800'; ctx.fillRect(left + 2, top, size * 0.5, 6);
  } else if (type === 'ball') {
    ctx.fillStyle = '#4A90E2'; ctx.beginPath(); ctx.arc(x, y - size / 2, size / 2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 4, y - size / 2 - 4, size / 6, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'phone') {
    ctx.fillStyle = '#1a1a2e'; ctx.fillRect(left + 3, top, size - 6, size); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(left + 3, top, size - 6, size); ctx.fillStyle = color; ctx.fillRect(left + 6, top + 5, size - 12, size - 12);
  } else if (type === 'wave') {
    ctx.fillStyle = color; for (let i = 0; i < 3; i++) { const barH = size * (0.4 + Math.sin((frame + i * 10) * 0.15) * 0.25 + 0.35); ctx.fillRect(left + i * (size / 3), y - barH, size / 4, barH); }
  } else if (type === 'spark') {
    ctx.fillStyle = color; ctx.beginPath(); const cx = x, cy = y - size / 2, r = size / 2; for (let i = 0; i < 8; i++) { const ang = (i * Math.PI) / 4 - Math.PI / 2; const r2 = i % 2 === 0 ? r : r * 0.45; const px = cx + Math.cos(ang) * r2; const py = cy + Math.sin(ang) * r2; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.closePath(); ctx.fill();
  } else if (type === 'chip') {
    ctx.fillStyle = '#0f0f0f'; ctx.fillRect(left, top, size, size); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(left, top, size, size); for (let i = 0; i < 3; i++) { ctx.fillStyle = color; ctx.fillRect(left - 3, top + 5 + i * 6, 3, 2); ctx.fillRect(left + size, top + 5 + i * 6, 3, 2); } ctx.fillStyle = color; ctx.fillRect(left + size * 0.3, top + size * 0.3, size * 0.4, size * 0.4);
  }
  ctx.restore();
}