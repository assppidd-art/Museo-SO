import { useState, useEffect } from 'react';
import { playDosBeep } from '../engine/audio';

const DOS_PUZZLES = [
  { prompt: 'Listar archivos del directorio', correct: ['C:\\>', 'dir', '↵'], hint: '3 letras' },
  { prompt: 'Crear carpeta JUEGOS', correct: ['C:\\>', 'mkdir', 'JUEGOS', '↵'], hint: 'mkdir' },
  { prompt: 'Limpiar pantalla', correct: ['C:\\>', 'cls', '↵'], hint: 'cls' },
];

export default function CodeSortGame({ onWin }: { onWin: () => void }) {
  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'ok' | 'bad'>('idle');
  const [hint, setHint] = useState(false);
  const puzzle = DOS_PUZZLES[idx];

  useEffect(() => {
    setPlaced([]); setPool([...puzzle.correct].sort(() => Math.random() - 0.5)); setStatus('idle'); setHint(false);
  }, [idx, puzzle.correct]);

  const place = (item: string) => {
    if (status !== 'idle') return;
    playDosBeep(600);
    const next = [...placed, item];
    setPlaced(next); setPool(pool.filter(x => x !== item));
    if (next.length === puzzle.correct.length) {
      if (next.every((v, i) => v === puzzle.correct[i])) {
        playDosBeep(880); setStatus('ok');
        setTimeout(() => { if (idx < DOS_PUZZLES.length - 1) setIdx(idx + 1); else onWin(); }, 1200);
      } else {
        playDosBeep(220); setStatus('bad');
        setTimeout(() => { setPlaced([]); setPool([...puzzle.correct].sort(() => Math.random() - 0.5)); setStatus('idle'); }, 900);
      }
    }
  };

  return (
    <div className="w-full min-h-[420px] flex flex-col p-6 bg-black text-[#33FF33] font-mono">
      <div className="text-xs opacity-60 mb-2">PUZZLE {idx + 1} / {DOS_PUZZLES.length}</div>
      <h3 className="text-lg font-bold mb-5">{puzzle.prompt}</h3>
      <div className="min-h-[80px] mb-4 p-3 rounded border-2 border-dashed flex flex-wrap gap-2 items-center" style={{ borderColor: status === 'ok' ? '#33FF33' : status === 'bad' ? '#ff4444' : '#33FF3388', background: '#001a00' }}>
        {placed.length === 0 && <span className="opacity-40 text-sm">Toca los bloques...</span>}
        {placed.map((p, i) => <span key={i} className="px-3 py-1 rounded font-bold bg-[#0a3a0a] border border-[#33FF33]">{p}</span>)}
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {pool.map((p) => <button key={p} onClick={() => place(p)} className="px-4 py-2 rounded bg-[#33FF33] text-black font-bold">{p}</button>)}
      </div>
    </div>
  );
}