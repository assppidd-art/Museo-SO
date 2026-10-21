import { useState } from 'react';
import { ChevronRight, ChevronLeft, Play, Check } from 'lucide-react';

const ACCENT = '#22D3EE';

interface Step {
  n: number;
  icon: string;
  title: string;
  body: string;
  visual: (props: { onDone?: () => void }) => React.ReactNode;
}

export default function TourGuiado({ onFinish }: { onFinish?: () => void }) {
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);

  const steps: Step[] = [
    {
      n: 1,
      icon: '🍳',
      title: '¿Qué es un proceso?',
      body:
        'Un proceso es un programa "en marcha". El editor de texto que abriste, la música que suena y la descarga que avanza son tres procesos distintos. Todos quieren usar la CPU, pero solo uno puede hacerlo a la vez.',
      visual: () => <ProcesoVisual />,
    },
    {
      n: 2,
      icon: '🔄',
      title: 'Los 5 estados de un proceso',
      body:
        'Durante su vida, un proceso pasa por varios estados. El planificador decide cuándo pasa de "Listo" a "Ejecutando" y cuándo vuelve atrás. Pulsa para ver la transición.',
      visual: ({ onDone }) => <EstadosVisual onNext={onDone} />,
    },
    {
      n: 3,
      icon: '📋',
      title: '¿Qué es el PCB?',
      body:
        'Cuando el planificador saca un proceso de la CPU, guarda todo su estado en una estructura llamada PCB (Process Control Block): qué instrucción iba, qué registros tenía, su prioridad, su memoria. Cuando vuelve, lo restaura. Eso es el cambio de contexto.',
      visual: () => <PCBVisual />,
    },
    {
      n: 4,
      icon: '⚖️',
      title: 'El planificador decide',
      body:
        'Con tres procesos listos y una sola CPU, hay muchas formas de repartir el tiempo. Cada forma es un algoritmo de planificación. Ninguno es "el mejor": dependen de qué priorices — rapidez, justicia, o eficiencia.',
      visual: () => <PlanificadorVisual />,
    },
    {
      n: 5,
      icon: '🚀',
      title: 'Ahora te toca a ti',
      body:
        'Ya conoces las piezas. Baja al simulador, elige un algoritmo, pulsa "Ejecutar" y observa cómo cambia el Gantt y las métricas. Prueba los cinco y compáralos.',
      visual: () => (
        <div className="rounded-lg border border-white/10 bg-black/30 p-4 text-center">
          <div className="text-3xl mb-2">👇</div>
          <p className="text-[12px] text-slate-300">
            El simulador está justo debajo. Empieza por <b className="text-cyan-300">FCFS</b> (el más simple) y luego prueba <b className="text-cyan-300">Round Robin</b>.
          </p>
        </div>
      ),
    },
  ];

  if (completed) {
    return (
      <div
        className="rounded-xl border p-4 flex items-center gap-3"
        style={{ borderColor: 'rgba(34,211,238,0.4)', background: 'rgba(34,211,238,0.08)' }}
      >
        <Check size={18} style={{ color: ACCENT }} />
        <span className="text-[12px] text-slate-200">
          ¡Tour completado! Baja al simulador para probar los algoritmos.
        </span>
      </div>
    );
  }

  const s = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ borderColor: 'rgba(34,211,238,0.3)', background: 'linear-gradient(160deg, #06090f, #0b1220)' }}
    >
      {/* progress bar */}
      <div className="h-1 flex">
        {steps.map((_, i) => (
          <div
            key={i}
            className="flex-1 transition-all"
            style={{
              background: i <= step ? ACCENT : 'rgba(255,255,255,0.08)',
              boxShadow: i === step ? `0 0 8px ${ACCENT}` : 'none',
            }}
          />
        ))}
      </div>

      {/* header */}
      <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-slate-400">
          <span>Paso {s.n} de {steps.length}</span>
          <span className="w-px h-3 bg-slate-600" />
          <span style={{ color: ACCENT }}>Tour guiado</span>
        </div>
        <button
          onClick={() => { setCompleted(true); onFinish?.(); }}
          className="text-[10px] text-slate-500 hover:text-white transition"
        >
          Saltar tour
        </button>
      </div>

      {/* body */}
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <span className="text-3xl">{s.icon}</span>
          <div>
            <h4 className="text-[14px] font-bold text-white leading-tight">{s.title}</h4>
            <p className="text-[12px] text-slate-300 mt-1 leading-relaxed">{s.body}</p>
          </div>
        </div>

        <div className="mt-3">{s.visual({ onDone: () => setStep((p) => Math.min(p + 1, steps.length - 1)) })}</div>
      </div>

      {/* footer */}
      <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between">
        <button
          onClick={() => setStep((p) => Math.max(0, p - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] text-slate-300 hover:bg-white/5 transition disabled:opacity-30"
        >
          <ChevronLeft size={13} /> Anterior
        </button>

        <div className="flex gap-1">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className="w-1.5 h-1.5 rounded-full transition"
              style={{ background: i === step ? ACCENT : 'rgba(255,255,255,0.2)' }}
              aria-label={`Paso ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={() => {
            if (isLast) { setCompleted(true); onFinish?.(); }
            else setStep((p) => p + 1);
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition"
          style={{ background: 'rgba(34,211,238,0.15)', color: ACCENT, border: `1px solid ${ACCENT}` }}
        >
          {isLast ? 'Ir al simulador' : 'Siguiente'} <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}

/* --- Visual: proceso como "receta en marcha" --- */
function ProcesoVisual() {
  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-3">
      <div className="grid grid-cols-3 gap-2">
        {[
          { emoji: '📝', name: 'Editor', estado: 'Ejecutando', color: ACCENT },
          { emoji: '🎵', name: 'Música', estado: 'Listo', color: '#A78BFA' },
          { emoji: '⬇️', name: 'Descarga', estado: 'Bloqueado', color: '#FBBF24' },
        ].map((p) => (
          <div
            key={p.name}
            className="rounded-lg border p-2 text-center"
            style={{ borderColor: p.color + '66', background: p.color + '11' }}
          >
            <div className="text-2xl">{p.emoji}</div>
            <div className="text-[11px] font-semibold text-white mt-1">{p.name}</div>
            <div className="text-[9px] mt-0.5" style={{ color: p.color }}>{p.estado}</div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-slate-400 text-center mt-2">
        Tres procesos, una CPU. Solo el "Ejecutando" usa la CPU ahora.
      </p>
    </div>
  );
}

/* --- Visual: máquina de estados animada --- */
function EstadosVisual({ onNext }: { onNext?: () => void }) {
  const [current, setCurrent] = useState(0);
  const estados = ['Nuevo', 'Listo', 'Ejecutando', 'Bloqueado', 'Terminado'];
  const descripciones = [
    'El proceso acaba de crearse. El SO reserva memoria y su PCB.',
    'Ya tiene todo, pero espera su turno de CPU.',
    '¡Está usando la CPU! Solo uno por núcleo a la vez.',
    'Pidió algo lento (disco, red). Suelta la CPU.',
    'Terminó. Libera recursos.',
  ];

  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-3">
      <div className="flex flex-wrap items-center gap-1.5 justify-center mb-3">
        {estados.map((e, i) => (
          <div key={e} className="flex items-center gap-1.5">
            <span
              className="px-2 py-1 rounded-md text-[10px] font-mono border transition-all"
              style={{
                background: i === current ? 'rgba(34,211,238,0.2)' : 'rgba(255,255,255,0.03)',
                borderColor: i === current ? ACCENT : 'rgba(255,255,255,0.15)',
                color: i === current ? ACCENT : '#94A3B8',
                transform: i === current ? 'scale(1.1)' : 'scale(1)',
              }}
            >
              {e}
            </span>
            {i < estados.length - 1 && <span className="text-slate-600 text-[10px]">→</span>}
          </div>
        ))}
      </div>
      <p className="text-[11px] text-slate-300 text-center mb-2">{descripciones[current]}</p>
      <div className="flex justify-center">
        <button
          onClick={() => {
            if (current < estados.length - 1) setCurrent(current + 1);
            else onNext?.();
          }}
          className="px-3 py-1.5 rounded-md text-[11px] font-semibold"
          style={{ background: 'rgba(34,211,238,0.15)', color: ACCENT, border: `1px solid ${ACCENT}` }}
        >
          {current < estados.length - 1 ? 'Ver siguiente estado →' : 'Siguiente concepto →'}
        </button>
      </div>
    </div>
  );
}

/* --- Visual: PCB como "carpeta" --- */
function PCBVisual() {
  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-3">
      <div className="rounded border border-cyan-400/30 bg-cyan-400/5 p-2 font-mono text-[10px]">
        <div className="text-cyan-300 font-bold mb-1">📋 PCB del proceso "Editor"</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-slate-300">
          <div>PID: <span className="text-white">1024</span></div>
          <div>PC: <span className="text-white">0x004A</span></div>
          <div>Estado: <span className="text-white">Ejecutando</span></div>
          <div>Prioridad: <span className="text-white">2</span></div>
          <div>Registros: <span className="text-white">[AX,BX,CX]</span></div>
          <div>Memoria: <span className="text-white">4 MB</span></div>
        </div>
      </div>
      <p className="text-[10px] text-slate-400 text-center mt-2">
        Si el planificador lo saca de la CPU, guarda todo esto. Si vuelve, lo restaura.
      </p>
    </div>
  );
}

/* --- Visual: los 5 algoritmos como estilos de chef --- */
function PlanificadorVisual() {
  const estilos = [
    { emoji: '🚶', name: 'FCFS', desc: 'Primero en llegar, primero en ser atendido' },
    { emoji: '⚡', name: 'SJF', desc: 'El más corto primero (rápido, pero puede ser injusto)' },
    { emoji: '🔄', name: 'Round Robin', desc: 'Todos reciben un ratito, por turnos' },
    { emoji: '⭐', name: 'Prioridades', desc: 'Los importantes primero' },
    { emoji: '🏢', name: 'Multinivel', desc: 'Varias colas con distintas reglas' },
  ];
  return (
    <div className="rounded-lg border border-white/10 bg-black/30 p-3">
      <div className="space-y-1.5">
        {estilos.map((e) => (
          <div key={e.name} className="flex items-center gap-2 text-[11px]">
            <span className="text-base w-5">{e.emoji}</span>
            <span className="font-semibold text-white w-24">{e.name}</span>
            <span className="text-slate-400">{e.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}