import { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, RotateCcw, GripVertical } from 'lucide-react';

interface TimelineItem {
  year: string;
  label: string;
}

const CORRECT: TimelineItem[] = [
  { year: '1960', label: 'Texto' },
  { year: '1980', label: 'GUI' },
  { year: '1990', label: 'Win 95' },
  { year: '2000', label: 'XP' },
  { year: '2005', label: 'Móvil' },
  { year: '2015', label: 'Voz' },
  { year: '2020', label: 'IA' },
];

const NODE_COLORS: Record<string, string> = {
  'Texto': '#00FF00',
  'GUI': '#C0C0C0',
  'Win 95': '#22C55E',
  'XP': '#3B82F6',
  'Móvil': '#EC4899',
  'Voz': '#A855F7',
  'IA': '#6366F1',
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function TimelineGame() {
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [won, setWon] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const touchStartIndex = useRef<number | null>(null);

  const shuffleAndReset = useCallback(() => {
    let next = shuffle(CORRECT);
    // avoid starting already-solved
    let tries = 0;
    while (next.every((it, i) => it.year === CORRECT[i].year) && tries < 10) {
      next = shuffle(CORRECT);
      tries++;
    }
    setItems(next);
    setWon(false);
    setDragIndex(null);
    setDragOverIndex(null);
  }, []);

  useEffect(() => {
    shuffleAndReset();
    setInitialized(true);
  }, [shuffleAndReset]);

  const checkWin = useCallback((arr: TimelineItem[]) => {
    setWon(arr.every((it, i) => it.year === CORRECT[i].year));
  }, []);

  const swap = useCallback(
    (from: number, to: number) => {
      if (from === to) return;
      setItems((prev) => {
        const next = [...prev];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        checkWin(next);
        return next;
      });
    },
    [checkWin]
  );

  // ---------- HTML5 drag & drop ----------
  const onDragStart = (e: React.DragEvent, index: number) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  };
  const onDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) setDragOverIndex(index);
  };
  const onDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    const from = dragIndex ?? Number(e.dataTransfer.getData('text/plain'));
    if (from !== null && !Number.isNaN(from)) swap(from, index);
    setDragIndex(null);
    setDragOverIndex(null);
  };
  const onDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  // ---------- Touch fallback (tap-to-select then tap-to-swap) ----------
  const onTouchStart = (index: number) => {
    if (touchStartIndex.current === null) {
      touchStartIndex.current = index;
      setDragIndex(index);
    } else {
      const from = touchStartIndex.current;
      touchStartIndex.current = null;
      swap(from, index);
      setDragIndex(null);
    }
  };

  if (!initialized) {
    return <div className="min-h-[260px]" />;
  }

  const lineGradient = won
    ? 'linear-gradient(to right, #00FF00, #06D6A0, #22D3EE, #00FF00)'
    : 'linear-gradient(to right, #00FF00, #3B82F6, #A855F7)';

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0a0a0f] p-5 sm:p-8 mb-14">
      {/* header */}
      <div className="text-center mb-6">
        <h3 className="text-xl sm:text-2xl font-bold text-white flex items-center justify-center gap-2">
          🧩 Ordena la Línea del Tiempo
        </h3>
        <p className="text-sm text-slate-400 mt-1.5">
          Arrastra las épocas para ordenarlas cronológicamente. ¿Puedes restaurar la historia?
        </p>
      </div>

      {/* win banner */}
      {won && (
        <div className="mb-6 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 flex items-center justify-center gap-2 animate-[fadeIn_0.3s_ease]">
          <Trophy size={20} className="text-emerald-300" />
          <span className="text-sm sm:text-base font-semibold text-emerald-200 text-center">
            ¡Felicidades! Has restaurado la línea del tiempo correctamente.
          </span>
        </div>
      )}

      {/* timeline board */}
      <div className="relative">
        {/* connecting line */}
        <div
          className="absolute left-4 right-4 top-[34px] h-1 rounded-full -z-0 transition-all duration-500"
          style={{
            background: lineGradient,
            boxShadow: won ? '0 0 16px rgba(6,214,160,0.6)' : 'none',
          }}
        />

        {/* nodes */}
        <div className="relative z-10 flex flex-wrap justify-center gap-2 sm:gap-3">
          {items.map((item, i) => {
            const isDragging = dragIndex === i;
            const isOver = dragOverIndex === i && dragIndex !== null;
            const color = NODE_COLORS[item.label] ?? '#6366F1';
            const isCorrectSlot = item.year === CORRECT[i].year;

            return (
              <div
                key={`${item.year}-${item.label}`}
                draggable
                onDragStart={(e) => onDragStart(e, i)}
                onDragOver={(e) => onDragOver(e, i)}
                onDrop={(e) => onDrop(e, i)}
                onDragEnd={onDragEnd}
                onTouchStart={() => onTouchStart(i)}
                className="group relative w-[92px] sm:w-[110px] cursor-grab active:cursor-grabbing select-none"
              >
                {/* dot on the line */}
                <div className="flex justify-center mb-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full border-2 transition-all duration-300"
                    style={{
                      background: won ? color : '#0a0a0f',
                      borderColor: color,
                      boxShadow: won ? `0 0 10px ${color}` : 'none',
                    }}
                  />
                </div>

                {/* card */}
                <div
                  className="rounded-xl border px-2 py-3 text-center transition-all duration-200"
                  style={{
                    background: '#131320',
                    borderColor: isOver ? color : isDragging ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)',
                    opacity: isDragging ? 0.45 : 1,
                    transform: isDragging ? 'scale(0.92)' : isOver ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: isOver ? `0 0 16px ${color}55` : won && isCorrectSlot ? `0 0 12px ${color}40` : 'none',
                  }}
                >
                  <div className="flex items-center justify-center gap-1">
                    <GripVertical
                      size={11}
                      className="text-slate-600 group-hover:text-slate-400 transition opacity-0 group-hover:opacity-100"
                    />
                  </div>
                  <div
                    className="text-lg sm:text-xl font-bold leading-none transition-colors"
                    style={{ color: won && isCorrectSlot ? color : '#e2e8f0' }}
                  >
                    {item.year}
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-400 mt-1">{item.label}</div>
                  {/* drag hint border on hover */}
                  <div
                    className="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-200 opacity-0 group-hover:opacity-100"
                    style={{ boxShadow: `inset 0 0 0 1px ${color}` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* footer controls */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        {dragIndex !== null && (
          <span className="text-xs text-slate-400">
            Toca otra tarjeta para intercambiarlas
          </span>
        )}
        {won && (
          <button
            onClick={shuffleAndReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium border border-white/15 transition active:scale-95"
          >
            <RotateCcw size={15} /> Jugar de nuevo
          </button>
        )}
      </div>
    </div>
  );
}
