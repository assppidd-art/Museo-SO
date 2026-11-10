import { useState } from 'react';
import { Lightbulb, Info } from 'lucide-react';
import DosTerminal from '@/components/DosTerminal';
import MacDesktop from '@/components/MacDesktop';
import Win95Desktop from '@/components/Win95Desktop';
import XpDesktop from '@/components/XpDesktop';
import IPhoneSim from '@/components/IPhoneSim';
import VoiceAssistant from '@/components/VoiceAssistant';
import GenAIChat from '@/components/GenAIChat';
import ProcesosSim from '@/components/ProcesosSim';
import TourGuiado from '@/components/TourGuiado';
import type { Room as RoomType } from '@/museumData';

function hexToRgba(hex: string, a: number) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export default function Room({ room, index }: { room: RoomType; index: number }) {
  const [openSys, setOpenSys] = useState<string | null>(null);
  const reverse = index % 2 === 1;

  const isImage = room.icon.startsWith('/') || room.icon.endsWith('.jpeg') || room.icon.endsWith('.png') || room.icon.endsWith('.jpg') || room.icon.endsWith('.svg');

  return (
    <section
      id={room.id}
      className="relative py-24 sm:py-28 overflow-hidden"
      style={{ background: room.bg }}
    >
      <div
        className={`absolute top-0 bottom-0 w-1 ${reverse ? 'right-0' : 'left-0'}`}
        style={{ background: `linear-gradient(${room.accent}, ${room.accentSoft})` }}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className={`flex flex-col gap-4 mb-10 ${reverse ? 'items-end text-right' : 'items-start'}`}>
          <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-slate-400">
            <span style={{ color: room.accent }}>{room.num}</span>
            <span className="w-8 h-px bg-slate-600" />
            <span>{room.era}</span>
          </div>
          <div className="flex items-center gap-4">
            {isImage ? (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-white/20 shadow-[0_0_25px_rgba(255,255,255,0.1)] bg-[#ffffff] p-1.5 flex items-center justify-center">
                <img
                  src={room.icon}
                  alt={room.title}
                  className="w-full h-full object-contain rounded-md"
                />
              </div>
            ) : (
              <span className="text-4xl sm:text-5xl">{room.icon}</span>
            )}

            <h2
              className="text-3xl sm:text-5xl font-bold tracking-tight text-white"
              style={{ textShadow: `0 0 24px ${hexToRgba(room.accent, 0.35)}` }}
            >
              {room.title}
            </h2>
          </div>
          <p className="text-lg sm:text-xl font-medium" style={{ color: room.accent }}>
            {room.subtitle}
          </p>
        </div>

        {/* AQUÍ ESTÁ EL CAMBIO DE LA COLUMNA (1fr 1.5fr) */}
        <div className={`grid lg:grid-cols-[1fr_1.5fr] gap-6 lg:gap-10 items-start ${reverse ? 'lg:[direction:rtl]' : ''}`}>
          <div className={`[direction:ltr] rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur p-6 sm:p-8`}>
           {/* TEXTO MÁS PEQUEÑO */}
           <p className="text-slate-300 leading-relaxed text-[13px] sm:text-[14px]">
              {room.description}
            </p>

            <div
              className="mt-6 rounded-xl p-4 border"
              style={{
                borderColor: hexToRgba(room.accent, 0.3),
                background: hexToRgba(room.accent, 0.07),
              }}
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: room.accent }}>
                <Lightbulb size={14} /> Dato curioso
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{room.fact}</p>
            </div>

            {room.id === 'texto' && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Prueba la terminal
                </div>
                <DosTerminal />
              </div>
            )}

            {room.id === 'gui' && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Prueba el escritorio gráfico
                </div>
                <MacDesktop />
              </div>
            )}

            {room.id === 'win95' && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Prueba Windows 95
                </div>
                <Win95Desktop />
              </div>
            )}

            {room.id === 'xp' && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Prueba Windows XP / Internet
                </div>
                <XpDesktop />
              </div>
            )}

            {room.id === 'movil' && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Prueba el iPhone
                </div>
                <IPhoneSim />
              </div>
            )}

            {room.id === 'asistente' && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Habla con el asistente
                </div>
                <VoiceAssistant />
              </div>
            )}

            {room.id === 'generativa' && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  Habla con la IA generativa
                </div>
                <GenAIChat />
              </div>
            )}

            {room.id === 'procesos' && (
              <div className="mt-6 space-y-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                    1 · Aprende el concepto
                  </div>
                  <TourGuiado />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                    2 · Prueba el simulador
                  </div>
                  <ProcesosSim />
                </div>
              </div>
            )}
          </div>

          <div className="[direction:ltr]">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-4">
              Sistemas operativos destacados
            </h3>
            <div className="flex flex-wrap gap-2.5 mb-8">
              {room.systemDetails.map((sys) => (
                <button
                  key={sys.name}
                  onClick={() => setOpenSys(openSys === sys.name ? null : sys.name)}
                  className="group relative px-4 py-2.5 rounded-xl border text-sm font-medium transition"
                  style={{
                    borderColor: openSys === sys.name ? room.accent : 'rgba(255,255,255,0.12)',
                    background: openSys === sys.name ? hexToRgba(room.accent, 0.12) : 'rgba(255,255,255,0.03)',
                    color: '#fff',
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Info size={13} className="opacity-50 group-hover:opacity-100" style={{ color: room.accent }} />
                    {sys.name}
                  </span>
                </button>
              ))}
            </div>

            {openSys && (
              <div
                className="rounded-xl p-4 border mb-6 text-sm leading-relaxed animate-[fadeIn_0.2s_ease]"
                style={{
                  borderColor: hexToRgba(room.accent, 0.3),
                  background: hexToRgba(room.accent, 0.06),
                  color: '#e2e8f0',
                }}
              >
                {room.systemDetails.find((s) => s.name === openSys)?.detail}
              </div>
            )}

            <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-3">
              Conceptos clave
            </h3>
            <div className="space-y-2">
              {room.concepts.map((c) => (
                <div
                  key={c.term}
                  className="group rounded-lg border border-white/5 bg-white/[0.02] p-3 hover:bg-white/[0.05] transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                    <span
                      className="font-semibold text-sm shrink-0"
                      style={{ color: room.accent }}
                    >
                      {c.term}
                    </span>
                    <span className="text-sm text-slate-400 leading-relaxed">{c.definition}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </section>
  );
}