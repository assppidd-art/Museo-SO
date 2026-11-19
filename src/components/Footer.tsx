import TimelineGame from '@/components/TimelineGame';

export default function Footer() {
  return (
    <footer className="relative bg-[#04050a] border-t border-white/5 pt-12 sm:pt-16 pb-10">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* timeline mini-game */}
        <TimelineGame />

        <div className="text-center mb-10">
          <h3 className="text-xl font-semibold text-white">Museo del Sistema Operativo</h3>
          <p className="text-sm text-slate-400 mt-1">Proyecto web educativo</p>
          <p className="text-sm text-slate-500 mt-1">Hecho con ❤️ y nostalgia tecnológica</p>
        </div>

        <p className="text-center text-xs text-slate-500">
          Proyecto creado por Moros Jacneris, Pereira Miguel y Rodriguez Sara
        </p>
      </div>
    </footer>
  );
}