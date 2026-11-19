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
import RotateDeviceOverlay from '@/components/RotateDeviceOverlay';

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

  // Simuladores de PC (van abajo, full-width)
  const pcSimulators = ['texto', 'gui', 'win95', 'xp'];
  const isPCSim = pcSimulators.includes(room.id);

  // Títulos de cada simulador
  const simTitles: Record<string, string> = {
    texto: 'Prueba la terminal',
    gui: 'Prueba el escritorio gráfico',
    win95: 'Prueba Windows 95',
    xp: 'Prueba Windows XP / Internet',
    movil: 'Prueba el iPhone',
    asistente: 'Habla con el asistente',
    generativa: 'Habla con la IA generativa',
  };

  // Renderizado del simulador
    const renderSimulator = () => {
    if (room.id === 'texto') return <RotateDeviceOverlay systemName="MS-DOS"><DosTerminal /></RotateDeviceOverlay>;
    if (room.id === 'gui') return <RotateDeviceOverlay systemName="Macintosh 1984"><MacDesktop /></RotateDeviceOverlay>;
    if (room.id === 'win95') return <RotateDeviceOverlay systemName="Windows 95"><Win95Desktop /></RotateDeviceOverlay>;
    if (room.id === 'xp') return <RotateDeviceOverlay systemName="Windows XP"><XpDesktop /></RotateDeviceOverlay>;
    if (room.id === 'movil') return <IPhoneSim />;
    if (room.id === 'asistente') return <VoiceAssistant />;
    if (room.id === 'generativa') return <GenAIChat />;
    return null;
  };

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
        {/* HEADER */}
        <div className={`flex flex-col gap-4 mb-10 ${reverse ? 'items-end text-right' : 'items-start'}`}>
          <div className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase text-slate-400">
            <span style={{ color: room.accent }}>{room.num}</span>
            <span className="w-8 h-px bg-slate-600" />
            <span>{room.era}</span>
          </div>
          <div className="flex items-center gap-4">
            {isImage ? (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-white/20 shadow-[0_0_25px_rgba(255,255,255,0.1)] bg-[#ffffff] p-1.5 flex items-center justify-center">
                <img src={room.icon} alt={room.title} className="w-full h-full object-contain rounded-md" />
              </div>
            ) : (
              <span className="text-4xl sm:text-5xl">{room.icon}</span>
            )}
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white" style={{ textShadow: `0 0 24px ${hexToRgba(room.accent, 0.35)}` }}>
              {room.title}
            </h2>
          </div>
          <p className="text-lg sm:text-xl font-medium" style={{ color: room.accent }}>
            {room.subtitle}
          </p>
        </div>

        {/* GRID DE 2 COLUMNAS: Descripción + Sistemas/Conceptos */}
        <div className={`grid lg:grid-cols-2 gap-6 lg:gap-10 items-start ${reverse ? 'lg:[direction:rtl]' : ''}`}>
          
          {/* Columna izquierda: Descripción */}
          <div className="[direction:ltr] rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur p-6 sm:p-8">
            <p className="text-slate-300 leading-relaxed text-[13px] sm:text-[14px]">
              {room.description}
            </p>

            <div className="mt-6 rounded-xl p-4 border" style={{ borderColor: hexToRgba(room.accent, 0.3), background: hexToRgba(room.accent, 0.07) }}>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: room.accent }}>
                <Lightbulb size={14} /> Dato curioso
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{room.fact}</p>
            </div>

            {/* Simuladores NO-PC (iPhone, asistente, IA, procesos) se quedan aquí */}
            {!isPCSim && room.id !== 'procesos' && renderSimulator() && (
              <div className="mt-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-2">
                  {simTitles[room.id]}
                </div>
                {renderSimulator()}
              </div>
            )}

            {/* Sala 08: Tour + Simulador */}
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

          {/* Columna derecha: Sistemas y conceptos */}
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
              <div className="rounded-xl p-4 border mb-6 text-sm leading-relaxed" style={{ borderColor: hexToRgba(room.accent, 0.3), background: hexToRgba(room.accent, 0.06), color: '#e2e8f0' }}>
                {room.systemDetails.find((s) => s.name === openSys)?.detail}
              </div>
            )}

            <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-3">
              Conceptos clave
            </h3>
            <div className="space-y-2">
              {room.concepts.map((c) => (
                <div key={c.term} className="group rounded-lg border border-white/5 bg-white/[0.02] p-3 hover:bg-white/[0.05] transition">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                    <span className="font-semibold text-sm shrink-0" style={{ color: room.accent }}>{c.term}</span>
                    <span className="text-sm text-slate-400 leading-relaxed">{c.definition}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ⬇️ PANTALLA DEL PC FULL-WIDTH (Solo para salas de PC) */}
        {isPCSim && (
          <div className="mt-12">
            <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: room.accent }} />
              {simTitles[room.id]}
            </div>
            {renderSimulator()}
          </div>
        )}
      </div>
    </section>
  );
}