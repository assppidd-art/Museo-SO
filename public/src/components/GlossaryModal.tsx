import { useEffect } from 'react';
import { X, BookOpen } from 'lucide-react';
import { glossary } from '@/museumData';

export default function GlossaryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    if (open) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0a0c12] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
            <BookOpen size={18} className="text-cyan-300" /> Glosario general
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          {glossary.map((g) => (
            <div key={g.term} className="border-b border-white/5 pb-3">
              <div className="text-sm font-semibold text-cyan-300">{g.term}</div>
              <div className="text-sm text-slate-400 leading-relaxed mt-0.5">{g.definition}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
