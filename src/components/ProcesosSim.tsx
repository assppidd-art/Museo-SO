import { useEffect, useState } from 'react';
import { Play, RotateCcw, Plus, Trash2 } from 'lucide-react';

type Algo = 'FCFS' | 'SJF' | 'RR' | 'PRIO' | 'MLQ';

interface Proc {
  id: string;
  name: string;
  arrival: number;
  burst: number;
  priority: number;
  queue: number; // 0 = alta, 1 = baja (solo MLQ)
}

interface InternalProc extends Proc {
  remaining: number;
  started: number;
  finished: number;
  lastRun: number;
}

interface Segment {
  name: string;
  start: number;
  end: number;
  color: string;
}

interface ProcResult {
  name: string;
  arrival: number;
  burst: number;
  start: number;
  end: number;
  wait: number;
  turnaround: number;
  response: number;
  color: string;
}

interface SimResult {
  timeline: Segment[];
  results: ProcResult[];
  avgWait: number;
  avgTurnaround: number;
  avgResponse: number;
  throughput: number;
  cpuUse: number;
  totalTime: number;
}

const COLORS = ['#22D3EE', '#A78BFA', '#F472B6', '#FBBF24', '#34D399', '#FB7185', '#60A5FA', '#F97316'];
const ACCENT = '#22D3EE';
const IDLE_COLOR = '#334155';

const DEFAULT_PROCS: Proc[] = [
  { id: '1', name: 'Editor',   arrival: 0, burst: 5, priority: 2, queue: 0 },
  { id: '2', name: 'Música',   arrival: 1, burst: 3, priority: 1, queue: 0 },
  { id: '3', name: 'Descarga', arrival: 2, burst: 8, priority: 3, queue: 1 },
];

function simulate(procs: Proc[], algo: Algo, quantum: number): SimResult {
  const ps: InternalProc[] = procs.map((p) => ({
    ...p,
    remaining: p.burst,
    started: -1,
    finished: -1,
    lastRun: -1,
  }));
  const n = ps.length;
  const done = new Set<number>();
  const timeline: Segment[] = [];
  let time = 0;
  let guard = 0;

  const pushIdle = () => {
    const last = timeline[timeline.length - 1];
    if (last && last.name === '__idle') last.end = time + 1;
    else timeline.push({ name: '__idle', start: time, end: time + 1, color: IDLE_COLOR });
  };

  while (done.size < n && guard++ < 20000) {
    const isReady = (p: InternalProc, i: number) =>
      p.arrival <= time && !done.has(i) && p.remaining > 0;

    const readyList = ps
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => isReady(p, i));

    if (readyList.length === 0) {
      pushIdle();
      time++;
      continue;
    }

    let pick: { p: InternalProc; i: number };

    if (algo === 'FCFS') {
      pick = readyList.sort((a, b) => a.p.arrival - b.p.arrival || a.i - b.i)[0];
    } else if (algo === 'SJF') {
      pick = readyList.sort(
        (a, b) => a.p.remaining - b.p.remaining || a.p.arrival - b.p.arrival
      )[0];
    } else if (algo === 'PRIO') {
      pick = readyList.sort(
        (a, b) => a.p.priority - b.p.priority || a.p.arrival - b.p.arrival
      )[0];
    } else if (algo === 'RR') {
      pick = readyList.sort(
        (a, b) => a.p.lastRun - b.p.lastRun || a.p.arrival - b.p.arrival || a.i - b.i
      )[0];
    } else {
      // MLQ: 2 colas, RR dentro de cada una, cola 0 siempre gana
      const r0 = readyList.filter(({ p }) => p.queue === 0);
      const r1 = readyList.filter(({ p }) => p.queue === 1);
      const bucket = r0.length ? r0 : r1;
      pick = bucket.sort(
        (a, b) => a.p.lastRun - b.p.lastRun || a.p.arrival - b.p.arrival || a.i - b.i
      )[0];
    }

    const { p, i } = pick;
    if (p.started === -1) p.started = time;

    const isPreemptive = algo === 'RR' || algo === 'MLQ';
    const exec = isPreemptive ? Math.min(quantum, p.remaining) : p.remaining;

    timeline.push({
      name: p.name,
      start: time,
      end: time + exec,
      color: COLORS[i % COLORS.length],
    });

    p.lastRun = time;
    time += exec;
    p.remaining -= exec;

    if (p.remaining === 0) {
      p.finished = time;
      done.add(i);
    }
  }

  // fusionar segmentos contiguos del mismo proceso
  const merged: Segment[] = [];
  for (const seg of timeline) {
    const prev = merged[merged.length - 1];
    if (prev && prev.name === seg.name && prev.end === seg.start) {
      prev.end = seg.end;
    } else {
      merged.push({ ...seg });
    }
  }

  const results: ProcResult[] = ps.map((p, i) => ({
    name: p.name,
    arrival: p.arrival,
    burst: p.burst,
    start: p.started,
    end: p.finished,
    wait: p.finished - p.arrival - p.burst,
    turnaround: p.finished - p.arrival,
    response: p.started - p.arrival,
    color: COLORS[i % COLORS.length],
  }));

  const maxEnd = Math.max(...ps.map((p) => p.finished));
  const totalTime = Math.max(1, maxEnd);
  const busy = ps.reduce((s, p) => s + p.burst, 0);

  return {
    timeline: merged,
    results,
    avgWait: results.reduce((s, r) => s + r.wait, 0) / n,
    avgTurnaround: results.reduce((s, r) => s + r.turnaround, 0) / n,
    avgResponse: results.reduce((s, r) => s + r.response, 0) / n,
    throughput: n / totalTime,
    cpuUse: (busy / totalTime) * 100,
    totalTime,
  };
}

export default function ProcesosSim() {
  const [procs, setProcs] = useState<Proc[]>(DEFAULT_PROCS);
  const [algo, setAlgo] = useState<Algo>('FCFS');
  const [quantum, setQuantum] = useState(2);
  const [result, setResult] = useState<SimResult | null>(null);
  const [nextId, setNextId] = useState(4);

  const addProc = () => {
    if (procs.length >= 8) return;
    const nombres = ['Navegador', 'Chat', 'Video', 'Juego', 'Antivirus', 'Correo', 'Backup'];
    const nombre = nombres[(nextId - 4) % nombres.length] ?? `App${nextId}`;
    setProcs([
      ...procs,
      { id: String(nextId), name: nombre, arrival: 0, burst: 1, priority: 1, queue: 0 },
    ]);
    setNextId(nextId + 1);
  };

  const removeProc = (id: string) => setProcs(procs.filter((p) => p.id !== id));

  const update = (id: string, field: keyof Proc, value: string | number) =>
    setProcs(procs.map((p) => (p.id === id ? { ...p, [field]: value } : p)));

  const run = () => setResult(simulate(procs, algo, quantum));

  const algorithms: { id: Algo; label: string; sub: string }[] = [
    { id: 'FCFS', label: 'FCFS', sub: 'First Come First Served' },
    { id: 'SJF', label: 'SJF', sub: 'Shortest Job First' },
    { id: 'RR', label: 'Round Robin', sub: 'Quantum configurable' },
    { id: 'PRIO', label: 'Prioridades', sub: 'No apropiativo' },
    { id: 'MLQ', label: 'Multinivel', sub: '2 colas + RR' },
  ];

  return (
    <div
      className="w-full rounded-xl border overflow-hidden"
      style={{
        borderColor: 'rgba(34,211,238,0.3)',
        background: 'linear-gradient(160deg, #06090f 0%, #0b1220 100%)',
      }}
    >
      {/* header */}
      <div
        className="px-4 py-2.5 border-b flex items-center justify-between"
        style={{ borderColor: 'rgba(34,211,238,0.2)', background: 'rgba(34,211,238,0.05)' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{ background: ACCENT, boxShadow: `0 0 8px ${ACCENT}` }}
          />
          <span
            className="text-[12px] font-semibold tracking-wider uppercase"
            style={{ color: ACCENT }}
          >
            CPU Scheduler Simulator
          </span>
        </div>
        <span className="text-[10px] text-slate-500 uppercase tracking-wider">v1.0</span>
      </div>

      {/* algorithms */}
      <div className="px-4 pt-3">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
          Algoritmo de planificación
        </div>
        <div className="flex flex-wrap gap-1.5">
          {algorithms.map((a) => (
            <button
              key={a.id}
              onClick={() => {
                setAlgo(a.id);
                setResult(null);
              }}
              className="px-3 py-1.5 rounded-lg text-left transition text-[11px] leading-tight border"
              style={{
                background: algo === a.id ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.03)',
                borderColor: algo === a.id ? ACCENT : 'rgba(255,255,255,0.1)',
                color: algo === a.id ? '#fff' : '#cbd5e1',
              }}
            >
              <div className="font-semibold">{a.label}</div>
              <div className="text-[9px] opacity-70">{a.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* quantum */}
      {(algo === 'RR' || algo === 'MLQ') && (
        <div className="px-4 pt-2 flex items-center gap-2">
          <label className="text-[11px] text-slate-400">Quantum:</label>
          <input
            type="number"
            min={1}
            max={10}
            value={quantum}
            onChange={(e) => setQuantum(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-14 px-2 py-1 rounded text-[12px] bg-black/40 border border-white/10 text-white outline-none focus:border-cyan-400"
          />
          <span className="text-[10px] text-slate-500">unidades de tiempo</span>
        </div>
      )}

      {/* processes table */}
      <div className="px-4 pt-3">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Procesos ({procs.length})
          </div>
          <button
            onClick={addProc}
            disabled={procs.length >= 8}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition disabled:opacity-30"
          >
            <Plus size={11} /> Agregar
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="text-slate-500 border-b border-white/10">
                <th className="text-left py-1.5 px-1 font-medium">Proceso</th>
                <th className="text-center py-1.5 px-1 font-medium">Llegada</th>
                <th className="text-center py-1.5 px-1 font-medium">Ráfaga</th>
                <th className="text-center py-1.5 px-1 font-medium">Prioridad</th>
                {algo === 'MLQ' && (
                  <th className="text-center py-1.5 px-1 font-medium">Cola</th>
                )}
                <th className="w-6"></th>
              </tr>
            </thead>
            <tbody>
              {procs.map((p, i) => (
                <tr key={p.id} className="border-b border-white/5">
                  <td className="py-1 px-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-sm"
                        style={{ background: COLORS[i % COLORS.length] }}
                      />
                      <span className="font-mono font-semibold text-white">{p.name}</span>
                    </div>
                  </td>
                  <td className="text-center py-1 px-1">
                    <input
                      type="number"
                      min={0}
                      value={p.arrival}
                      onChange={(e) =>
                        update(p.id, 'arrival', Math.max(0, parseInt(e.target.value) || 0))
                      }
                      className="w-12 px-1 py-0.5 rounded bg-black/40 border border-white/10 text-white text-center outline-none focus:border-cyan-400"
                    />
                  </td>
                  <td className="text-center py-1 px-1">
                    <input
                      type="number"
                      min={1}
                      value={p.burst}
                      onChange={(e) =>
                        update(p.id, 'burst', Math.max(1, parseInt(e.target.value) || 1))
                      }
                      className="w-12 px-1 py-0.5 rounded bg-black/40 border border-white/10 text-white text-center outline-none focus:border-cyan-400"
                    />
                  </td>
                  <td className="text-center py-1 px-1">
                    <input
                      type="number"
                      min={1}
                      max={9}
                      value={p.priority}
                      onChange={(e) =>
                        update(p.id, 'priority', Math.max(1, parseInt(e.target.value) || 1))
                      }
                      className="w-12 px-1 py-0.5 rounded bg-black/40 border border-white/10 text-white text-center outline-none focus:border-cyan-400"
                    />
                  </td>
                  {algo === 'MLQ' && (
                    <td className="text-center py-1 px-1">
                      <select
                        value={p.queue}
                        onChange={(e) => update(p.id, 'queue', parseInt(e.target.value))}
                        className="px-1 py-0.5 rounded bg-black/40 border border-white/10 text-white text-center outline-none focus:border-cyan-400"
                      >
                        <option value={0}>Alta</option>
                        <option value={1}>Baja</option>
                      </select>
                    </td>
                  )}
                  <td className="text-center py-1">
                    <button
                      onClick={() => removeProc(p.id)}
                      disabled={procs.length <= 1}
                      className="text-slate-500 hover:text-red-400 transition disabled:opacity-20"
                    >
                      <Trash2 size={11} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* actions */}
      <div className="px-4 py-3 flex items-center gap-2">
        <button
          onClick={run}
          disabled={procs.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-[12px] transition active:scale-95 disabled:opacity-40"
          style={{
            background: `linear-gradient(135deg, ${ACCENT}, #0E7490)`,
            color: '#001018',
            boxShadow: `0 0 16px ${ACCENT}55`,
          }}
        >
          <Play size={13} fill="currentColor" /> Ejecutar simulación
        </button>
        {result && (
          <button
            onClick={() => setResult(null)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] border border-white/10 text-slate-300 hover:bg-white/5 transition"
          >
            <RotateCcw size={12} /> Limpiar
          </button>
        )}
      </div>

      {/* results */}
      {result && (
        <div className="px-4 pb-4 space-y-4">
          {/* Gantt */}
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
              Diagrama de Gantt
            </div>
            <div className="relative h-12 rounded-lg overflow-hidden bg-black/50 border border-white/10">
              {result.timeline.map((seg, i) => {
                const span = Math.max(1, result.totalTime);
                const left = (seg.start / span) * 100;
                const width = ((seg.end - seg.start) / span) * 100;
                const isIdle = seg.name === '__idle';
                return (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0 flex items-center justify-center text-[11px] font-bold"
                    style={{
                      left: `${left}%`,
                      width: `${width}%`,
                      background: seg.color,
                      color: isIdle ? '#94A3B8' : '#001018',
                      borderRight: '1px solid rgba(0,0,0,0.3)',
                    }}
                    title={`${isIdle ? 'idle' : seg.name}: ${seg.start} → ${seg.end}`}
                  >
                    <span className="truncate px-0.5">
                      {isIdle ? '·' : seg.name}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="relative h-4 mt-0.5">
              {Array.from({ length: result.totalTime + 1 }).map((_, t) => (
                <div
                  key={t}
                  className="absolute text-[9px] text-slate-500"
                  style={{
                    left: `${(t / Math.max(1, result.totalTime)) * 100}%`,
                    transform: 'translateX(-50%)',
                  }}
                >
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* per-process metrics */}
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
              Métricas por proceso
            </div>
            <div className="overflow-x-auto rounded-lg border border-white/10">
              <table className="w-full text-[11px]">
                <thead className="bg-white/5">
                  <tr className="text-slate-400">
                    <th className="text-left py-1.5 px-2 font-medium">Proceso</th>
                    <th className="text-center py-1.5 px-1 font-medium">Llegada</th>
                    <th className="text-center py-1.5 px-1 font-medium">Ráfaga</th>
                    <th className="text-center py-1.5 px-1 font-medium">Inicio</th>
                    <th className="text-center py-1.5 px-1 font-medium">Fin</th>
                    <th className="text-center py-1.5 px-1 font-medium">Espera</th>
                    <th className="text-center py-1.5 px-1 font-medium">Retorno</th>
                    <th className="text-center py-1.5 px-1 font-medium">Respuesta</th>
                  </tr>
                </thead>
                <tbody>
                  {result.results.map((r) => (
                    <tr key={r.name} className="border-t border-white/5">
                      <td className="py-1 px-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-sm"
                            style={{ background: r.color }}
                          />
                          <span className="font-mono font-semibold text-white">{r.name}</span>
                        </div>
                      </td>
                      <td className="text-center py-1 px-1 text-slate-300">{r.arrival}</td>
                      <td className="text-center py-1 px-1 text-slate-300">{r.burst}</td>
                      <td className="text-center py-1 px-1 text-slate-300">{r.start}</td>
                      <td className="text-center py-1 px-1 text-slate-300">{r.end}</td>
                      <td
                        className="text-center py-1 px-1 font-semibold"
                        style={{ color: '#FBBF24' }}
                      >
                        {r.wait}
                      </td>
                      <td
                        className="text-center py-1 px-1 font-semibold"
                        style={{ color: '#A78BFA' }}
                      >
                        {r.turnaround}
                      </td>
                      <td
                        className="text-center py-1 px-1 font-semibold"
                        style={{ color: ACCENT }}
                      >
                        {r.response}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* global metrics */}
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
              Métricas globales
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <MetricCard label="Espera promedio" value={result.avgWait.toFixed(2)} unit="ut" color="#FBBF24" hint="Tiempo que pasan en cola sin ejecutarse" />
              <MetricCard label="Retorno promedio" value={result.avgTurnaround.toFixed(2)} unit="ut" color="#A78BFA" hint="Desde que llega hasta que termina" />
              <MetricCard label="Respuesta promedio" value={result.avgResponse.toFixed(2)} unit="ut" color={ACCENT} hint="Hasta su primera ejecución" />
              <MetricCard label="Throughput" value={result.throughput.toFixed(3)} unit="proc/ut" color="#34D399" hint="Procesos completados por unidad de tiempo" />
              <MetricCard label="Uso de CPU" value={result.cpuUse.toFixed(1)} unit="%" color="#F472B6" hint="% del tiempo que la CPU trabajó" />
              <MetricCard label="Tiempo total" value={String(result.totalTime)} unit="ut" color="#FB7185" hint="Duración total de la simulación" />
            </div>
          </div>

          {/* insight contextual */}
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              💡 ¿Qué acabas de ver?
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {algo === 'FCFS' && 'Con FCFS, el primer proceso acapara la CPU. Si llegara uno corto detrás de uno largo, esperaría mucho — esto se llama "efecto convoy".'}
              {algo === 'SJF' && 'SJF minimiza la espera promedio, pero los procesos largos pueden nunca ejecutarse si llegan cortos constantemente: esto se llama "inanición".'}
              {algo === 'RR' && 'Round Robin reparte el tiempo en rodajas iguales. Con quantum pequeño, más cambios de contexto (overhead). Con quantum grande, se parece a FCFS.'}
              {algo === 'PRIO' && 'Prioridades sirve para casos críticos, pero un proceso de baja prioridad puede morir de inanición. Por eso los SO reales usan "envejecimiento" (aging).'}
              {algo === 'MLQ' && 'Multinivel combina varios esquemas: la cola "Alta" siempre gana a la "Baja". Así los SO reales priorizan interactivos (clics) sobre tareas de fondo (backup).'}
            </p>
          </div>
        </div>
      )}

      {/* state diagram + context switch */}
      <div className="px-4 pb-3">
        <details className="rounded-lg border border-white/10 bg-white/[0.02]">
          <summary className="cursor-pointer px-3 py-2 text-[11px] font-semibold text-slate-300 select-none">
            Estados del proceso y cambio de contexto
          </summary>
          <div className="px-3 pb-3">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              {['Nuevo', 'Listo', 'Ejecutando', 'Bloqueado', 'Terminado'].map((s, i, arr) => (
                <div key={s} className="flex items-center gap-1.5">
                  <span
                    className="px-2 py-1 rounded-md border font-mono"
                    style={{
                      background: i === 2 ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.03)',
                      borderColor: i === 2 ? ACCENT : 'rgba(255,255,255,0.15)',
                      color: i === 2 ? ACCENT : '#cbd5e1',
                    }}
                  >
                    {s}
                  </span>
                  {i < arr.length - 1 && <span className="text-slate-600">→</span>}
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
              El <b className="text-slate-300">cambio de contexto</b> guarda el PCB (PID, PC,
              registros, estado, prioridad, memoria) del proceso que sale y restaura el del
              que entra. Tiene un costo: conviene minimizar los cambios sin perder
              capacidad de respuesta.
            </p>
          </div>
        </details>
      </div>

      {/* sync demo */}
      <div className="px-4 pb-4">
        <SyncDemo />
      </div>
    </div>
  );
}

function MetricCard({
  label, value, unit, color, hint,
}: {
  label: string; value: string; unit: string; color: string; hint?: string;
}) {
  return (
    <div
      className="rounded-lg px-3 py-2 border"
      style={{ borderColor: `${color}40`, background: `${color}10` }}
    >
      <div className="text-[9px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className="flex items-baseline gap-1">
        <span className="text-[16px] font-bold" style={{ color }}>{value}</span>
        <span className="text-[9px] text-slate-500">{unit}</span>
      </div>
      {hint && (
        <div className="text-[9px] text-slate-500 mt-0.5 leading-tight">{hint}</div>
      )}
    </div>
  );
}

/* ---------------- Sync demo (semáforo / mutex) ---------------- */

function SyncDemo() {
  const [mutex, setMutex] = useState(true);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);

  const phases = [
    { a: 'waiting', b: 'waiting', note: 'Ambos procesos quieren entrar' },
    { a: 'waiting', b: 'waiting', note: 'A solicita wait(mutex)' },
    {
      a: 'critical',
      b: mutex ? 'blocked' : 'critical',
      note: mutex ? 'A entra; B bloqueado' : '⚠️ Race condition: ambos dentro',
    },
    {
      a: 'done',
      b: mutex ? 'critical' : 'done',
      note: mutex ? 'A sale con signal(mutex); B entra' : 'Ambos terminaron',
    },
    { a: 'done', b: 'done', note: 'Fin de la simulación' },
  ];

  useEffect(() => {
    if (!playing) return;
    if (phase >= phases.length - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setPhase((p) => p + 1), 900);
    return () => clearTimeout(t);
  }, [playing, phase, phases.length]);

  const colorFor = (s: string) =>
    s === 'waiting'
      ? '#94A3B8'
      : s === 'critical'
      ? ACCENT
      : s === 'blocked'
      ? '#EF4444'
      : '#34D399';

  const labelFor = (s: string) =>
    s === 'waiting'
      ? '⏳ Esperando'
      : s === 'critical'
      ? '🔒 Sección crítica'
      : s === 'blocked'
      ? '⛔ Bloqueado'
      : '✓ Terminado';

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Sincronización — semáforo / mutex
        </div>
        <button
          onClick={() => {
            setMutex(!mutex);
            setPhase(0);
            setPlaying(false);
          }}
          className="text-[10px] px-2 py-1 rounded border transition"
          style={{
            borderColor: mutex ? ACCENT : 'rgba(255,255,255,0.1)',
            background: mutex ? 'rgba(34,211,238,0.1)' : 'transparent',
            color: mutex ? ACCENT : '#94A3B8',
          }}
        >
          Mutex: {mutex ? 'ON' : 'OFF'}
        </button>
      </div>

      <div className="space-y-2">
        {(['a', 'b'] as const).map((proc) => {
          const state = phases[phase][proc];
          return (
            <div key={proc} className="flex items-center gap-2 text-[11px]">
              <span className="font-mono font-bold w-6 text-slate-300">
                P{proc.toUpperCase()}
              </span>
              <div className="flex-1 h-6 rounded relative overflow-hidden bg-black/40 border border-white/5">
                <div
                  className="absolute inset-y-0 left-0 flex items-center px-2 font-semibold transition-all duration-700"
                  style={{
                    width:
                      state === 'done' ? '100%' : state === 'critical' ? '60%' : '35%',
                    background: colorFor(state) + '33',
                    color: colorFor(state),
                  }}
                >
                  {labelFor(state)}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <button
          onClick={() => {
            setPhase(0);
            setPlaying(true);
          }}
          className="text-[10px] px-3 py-1.5 rounded font-semibold transition"
          style={{
            background: 'rgba(34,211,238,0.2)',
            border: '1px solid rgba(34,211,238,0.4)',
            color: '#67E8F9',
          }}
        >
          ▶ Simular acceso
        </button>
        <button
          onClick={() => {
            setPhase(0);
            setPlaying(false);
          }}
          className="text-[10px] px-3 py-1.5 rounded border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition"
        >
          ⟲ Reiniciar
        </button>
        <span className="text-[10px] text-slate-500">{phases[phase].note}</span>
      </div>
    </div>
  );
}