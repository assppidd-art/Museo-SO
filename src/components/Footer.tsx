import { glossary } from '@/museumData';
import TimelineGame from '@/components/TimelineGame';

export default function Footer() {
  return (
    <footer className="relative bg-[#04050a] border-t border-white/5 pt-16 pb-10">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* timeline mini-game */}
        <TimelineGame />

        <div className="text-center mb-10">
          <h3 className="text-xl font-semibold text-white">Museo del Sistema Operativo</h3>
          <p className="text-sm text-slate-400 mt-1">Proyecto web educativo</p>
          <p className="text-sm text-slate-500 mt-1">Hecho con ❤️ y nostalgia tecnológica</p>
        </div>

        {/* glossary */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 mb-10">
          <h4 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4 text-center">
            📖 Glosario general
          </h4>
          <div className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
            {glossary.map((g) => (
              <div key={g.term} className="border-b border-white/5 pb-2">
                <span className="text-sm font-semibold text-cyan-300">{g.term}</span>
                <span className="text-sm text-slate-400"> — {g.definition}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-slate-500">
          Proyecto creado por Moros Jacneris, Pereira Miguel y Rodriguez Sara
        </p>
      </div>
    </footer>
  );
}
