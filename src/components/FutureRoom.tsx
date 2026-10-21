import { Lightbulb, Sparkles } from 'lucide-react';
import { futureRoom } from '@/museumData';

export default function FutureRoom() {
  return (
    <section
      id={futureRoom.id}
      className="relative py-28 overflow-hidden"
      style={{ background: 'radial-gradient(circle at 50% 30%, rgba(168,85,247,0.18), transparent 60%), #0a0a0f' }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_70%,rgba(34,211,238,0.10),transparent_55%)]" />
      <div className="absolute inset-0 shimmer opacity-40" />

      <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center relative">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 text-xs text-violet-200 mb-6">
          <Sparkles size={13} /> Sala final
        </div>

        <div className="text-5xl mb-4">{futureRoom.icon}</div>
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white text-glow-soft mb-3">
          {futureRoom.title}
        </h2>
        <p className="text-lg font-medium gradient-text bg-gradient-to-r from-violet-300 to-cyan-300 mb-6">
          {futureRoom.subtitle}
        </p>

        <p className="text-slate-300 leading-relaxed max-w-2xl mx-auto mb-8">
          {futureRoom.description}
        </p>

        <div className="rounded-xl p-4 border border-violet-400/30 bg-violet-500/10 max-w-2xl mx-auto mb-12 text-left">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-1.5 text-violet-200">
            <Lightbulb size={14} /> Dato curioso
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">{futureRoom.fact}</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-left max-w-3xl mx-auto">
          {futureRoom.concepts.map((c) => (
            <div
              key={c.term}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-4 hover:border-violet-400/40 transition"
            >
              <div className="font-semibold text-sm text-violet-300 mb-1">{c.term}</div>
              <div className="text-sm text-slate-400 leading-relaxed">{c.definition}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
