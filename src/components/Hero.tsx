import { useEffect, useState } from 'react';
import { ChevronDown, Terminal } from 'lucide-react';
import { floatingLogos } from '@/museumData';

const bootLines = [
  '> Museo OS v1.0 arrancando…',
  '> Cargando salas: 8 / 8 … ok',
  '> Memoria nostalgia: 64 GB … ok',
  '> Conexión temporal establecida. Listo._',
];

export default function Hero() {
  const [typed, setTyped] = useState<string[]>([]);

  useEffect(() => {
    let line = 0;
    let char = 0;
    const interval = setInterval(() => {
      if (line >= bootLines.length) {
        clearInterval(interval);
        return;
      }
      const current = bootLines[line];
      char++;
      setTyped((prev) => {
        const next = [...prev];
        next[line] = current.slice(0, char);
        return next;
      });
      if (char >= current.length) {
        line++;
        char = 0;
        setTimeout(() => {}, 220);
      }
    }, 28);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* background floating logos */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#04050a] via-[#070a14] to-[#05060a]" />
        {floatingLogos.map((logo, i) => (
          <span
            key={logo}
            className="absolute float-drift text-slate-600/40 font-semibold tracking-tight select-none"
            style={{
              top: `${8 + ((i * 17) % 80)}%`,
              left: `${4 + ((i * 23) % 90)}%`,
              fontSize: `${10 + (i % 4) * 4}px`,
              animationDelay: `${i * 0.7}s`,
            }}
          >
            {logo}
          </span>
        ))}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(34,211,238,0.10),transparent_55%)]" />
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 w-full pt-24 pb-16 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-slate-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Exposición interactiva · 2026
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-white break-words">
            Museo del
            <br />
            <span className="gradient-text bg-gradient-to-r from-cyan-300 via-emerald-300 to-violet-400">
              Sistema Operativo
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg md:text-xl text-slate-400 max-w-xl">
            Un viaje desde la línea de comandos hasta la inteligencia artificial.
          </p>

          <p className="mt-4 text-sm sm:text-base text-slate-400/90 max-w-xl leading-relaxed">
            Bienvenido a un museo digital donde cada sala cuenta una era de la computación.
            Recorre la historia de los sistemas operativos que cambiaron el mundo, desde las
            pantallas verdes de MS-DOS hasta la inteligencia artificial integrada. Entra y viaja
            en el tiempo.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              onClick={() => document.getElementById('texto')?.scrollIntoView({ behavior: 'smooth' })}
              className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-900 font-semibold hover:bg-cyan-100 transition shadow-lg shadow-cyan-500/10"
            >
              ▸ Entrar al Museo
              <ChevronDown size={18} className="group-hover:translate-y-0.5 transition" />
            </button>
            <span className="text-xs text-slate-500">8 salas · 1 página · scroll vertical</span>
          </div>
        </div>

        {/* terminal */}
        <div className="relative">
          <div className="rounded-xl border border-emerald-500/20 bg-black/70 backdrop-blur shadow-2xl shadow-emerald-900/30 overflow-hidden crt-lines">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-emerald-500/20 bg-emerald-500/5">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="ml-2 flex items-center gap-1.5 text-xs text-emerald-400/80">
                <Terminal size={12} /> boot.sh — museo-os
              </span>
            </div>
            <div className="p-5 font-mono text-sm min-h-[210px]">
              {typed.map((line, i) => (
                <p key={i} className="text-emerald-400 text-glow-green leading-7">
                  {line}
                  {i === typed.length - 1 && typed.length < bootLines.length && (
                    <span className="cursor-blink">▋</span>
                  )}
                </p>
              ))}
              {typed.length === bootLines.length && (
                <p className="text-emerald-300/90 mt-2">
                  <span className="text-emerald-500">$</span>{' '}
                  <span className="cursor-blink">▋</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => document.getElementById('texto')?.scrollIntoView({ behavior: 'smooth' })}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-slate-500 hover:text-white transition"
        aria-label="Bajar"
      >
        <ChevronDown className="animate-bounce" />
      </button>
    </section>
  );
}