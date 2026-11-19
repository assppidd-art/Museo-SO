import { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, MicOff, PhoneOff, Phone, Volume2, Sparkles } from 'lucide-react';

type Action = 'image' | 'summary' | 'organize' | 'text';
type Mode = 'chat' | 'call';

interface ChatMsg {
  id: number;
  role: 'user' | 'ai';
  text: string;
  action?: Action;
  payload?: string[] | string;
}

let seq = 0;

export default function GenAIChat() {
  const [mode, setMode] = useState<Mode>('chat');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: seq++,
      role: 'ai',
      text: 'Soy un asistente de IA generativa. Puedo crear imágenes, resumir textos u organizar tus archivos. Escribe un comando o toca 🎙️ para hablarme.',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy, listening]);

  const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const generate = useCallback(async (cmd: string) => {
    const c = cmd.toLowerCase();

    if (c.includes('imagen') || c.includes('dibuja') || c.includes('genera una imagen') || c.includes('crea una imagen')) {
      await delay(1600);
      const seed = Math.floor(Math.random() * 1000);
      const palettes = [
        ['#FF6B9D', '#FFA070', '#FFD166', '#06D6A0'],
        ['#4993FF', '#7B68EE', '#22D3EE', '#A855F7'],
        ['#FFD166', '#06D6A0', '#118AB2', '#073B4C'],
        ['#EF476F', '#FFD166', '#06D6A0', '#4993FF'],
      ];
      const colors = palettes[seed % palettes.length];
      setMessages((prev) => [
        ...prev,
        { id: seq++, role: 'ai', text: 'Aquí tienes la imagen generada:', action: 'image', payload: JSON.stringify({ colors, seed }) },
      ]);
    } else if (c.includes('resume') || c.includes('resumen')) {
      await delay(1500);
      const summaries = [
        'La inteligencia artificial generativa crea contenido nuevo a partir de patrones aprendidos. No copia, sino que sintetiza. En los sistemas operativos, resume documentos, redacta correos y organiza información automáticamente.',
        'Los asistentes integrados en el SO pasaron de responder comandos a anticipar necesidades. Copilot y Gemini resumen, redactan y generan sin que abras otra aplicación.',
        'La IA generativa transforma el sistema operativo en un colaborador: ya no esperas órdenes, generas resultados. El prompt reemplaza al clic.',
      ];
      setMessages((prev) => [
        ...prev,
        { id: seq++, role: 'ai', text: summaries[Math.floor(Math.random() * summaries.length)], action: 'summary' },
      ]);
    } else if (c.includes('organiza') || c.includes('ordena') || c.includes('archivos')) {
      await delay(1400);
      const files = ['Informe.pdf', 'Foto.png', 'Notas.txt', 'Música.mp3', 'Video.mp4', 'Factura.docx', 'Captura.jpg', 'Datos.csv'];
      setMessages((prev) => [
        ...prev,
        {
          id: seq++,
          role: 'ai',
          text: 'He organizado tus archivos por tipo:',
          action: 'organize',
          payload: files,
        },
      ]);
    } else if (c.includes('quién eres') || c.includes('quien eres') || c.includes('qué eres') || c.includes('que eres')) {
      await delay(1200);
      setMessages((prev) => [
        ...prev,
        { id: seq++, role: 'ai', text: 'Soy una IA generativa integrada en el sistema operativo. Puedo crear imágenes, resumir textos y organizar tus archivos automáticamente.' },
      ]);
    } else if (c.includes('hola') || c.includes('buenas')) {
      await delay(900);
      setMessages((prev) => [...prev, { id: seq++, role: 'ai', text: '¡Hola! Pídeme generar una imagen, resumir un texto u organizar tus archivos.' }]);
    } else {
      await delay(1200);
      setMessages((prev) => [
        ...prev,
        { id: seq++, role: 'ai', text: 'Puedo: generar una imagen, resumir un texto u organizar archivos. Prueba escribiendo "genera una imagen".' },
      ]);
    }
  }, []);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const t = input.trim();
    if (!t || busy) return;
    setMessages((prev) => [...prev, { id: seq++, role: 'user', text: t }]);
    setInput('');
    setBusy(true);
    setTimeout(async () => {
      setBusy(false);
      await generate(t);
    }, 500 + Math.random() * 500);
  };

  // Simular dictado por voz en el chat
  const simulateVoice = () => {
    if (busy || listening) return;
    setListening(true);
    const prompts = ['genera una imagen', 'resume texto', 'organiza archivos', 'quién eres', 'hola'];
    const picked = prompts[Math.floor(Math.random() * prompts.length)];
    setInput(picked);

    setTimeout(() => {
      setListening(false);
      // Auto-enviar como si viniera de la voz
      const t = picked.trim();
      if (!t) return;
      setMessages((prev) => [...prev, { id: seq++, role: 'user', text: t }]);
      setInput('');
      setBusy(true);
      setTimeout(async () => {
        setBusy(false);
        await generate(t);
      }, 500 + Math.random() * 500);
    }, 2000);
  };

  const suggestions = ['genera una imagen', 'resume texto', 'organiza archivos', 'quién eres'];

  // ============ MODO LLAMADA ============
  if (mode === 'call') {
    return <CallMode onExit={() => setMode('chat')} />;
  }

  // ============ MODO CHAT ============
  return (
    <div
      className="relative w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-white/10 flex flex-col"
      style={{
        background: 'linear-gradient(160deg, #0a0e1a 0%, #121729 50%, #1a1f35 100%)',
        height: 480,
      }}
    >
      {/* header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[14px]" style={{ background: 'linear-gradient(135deg, #6366F1, #A855F7)' }}>
            ✨
          </div>
          <div className="flex flex-col">
            <span className="text-white text-[13px] font-semibold leading-tight">IA Generativa</span>
            <span className="text-[9px] text-emerald-400 leading-tight flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              En línea
            </span>
          </div>
        </div>
        <button
          onClick={() => setMode('call')}
          disabled={busy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[11px] font-semibold hover:brightness-110 transition active:scale-95 disabled:opacity-40"
          aria-label="Iniciar llamada de voz"
        >
          <Phone size={12} /> Llamar
        </button>
      </div>

      {/* messages */}
      <div ref={scrollRef} className="flex flex-col gap-3 px-4 py-4 overflow-y-auto flex-1" style={{ scrollbarWidth: 'thin' }}>
        {messages.map((m) => (
          <Msg key={m.id} msg={m} />
        ))}

        {listening && (
          <div className="flex items-start gap-2 self-start max-w-[80%]">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] shrink-0" style={{ background: 'linear-gradient(135deg, #6366F1, #A855F7)' }}>✨</div>
            <div className="px-3.5 py-2 rounded-2xl rounded-bl-md bg-white/10 text-white/80 text-[13px] flex items-center gap-2">
              <span>Escuchando</span>
              <span className="flex items-end gap-[2px] h-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="w-[2.5px] rounded-full"
                    style={{
                      height: '100%',
                      background: '#F472B6',
                      transformOrigin: 'bottom',
                      animation: `pulse 0.6s ease-in-out ${i * 0.09}s infinite alternate`,
                    }}
                  />
                ))}
              </span>
            </div>
          </div>
        )}

        {busy && (
          <div className="flex items-center gap-2 self-start">
            <div className="px-3 py-2 rounded-2xl rounded-bl-md bg-white/10 text-white/70 text-[13px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-pulse" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-pulse" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      {/* suggestions */}
      <div className="flex flex-wrap gap-1.5 px-4 pb-2 shrink-0">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => setInput(s)}
            disabled={busy || listening}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white/8 text-white/70 hover:bg-white/15 transition border border-white/10 disabled:opacity-40"
          >
            {s}
          </button>
        ))}
      </div>

      {/* input */}
      <form onSubmit={send} className="flex items-center gap-2 px-4 pb-3 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              send(e as any);
            }
          }}
          placeholder={listening ? 'Escuchando...' : 'Escribe un prompt...'}
          disabled={busy || listening}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="flex-1 min-w-0 px-4 py-2.5 rounded-full text-[13px] outline-none border border-white/15 placeholder:text-gray-500 focus:border-white/30 transition disabled:opacity-50 bg-[#F3F4F6] text-black caret-indigo-600"
        />

        {/* mic button */}
        <button
          type="button"
          onClick={simulateVoice}
          disabled={busy || listening}
          className="relative w-[40px] h-[40px] rounded-full flex items-center justify-center text-white transition active:scale-90 disabled:opacity-30 shrink-0"
          style={{
            background: listening ? '#EF4444' : 'linear-gradient(135deg, #A855F7, #6D28D9)',
            animation: listening ? 'mic-pulse 1.4s ease-in-out infinite' : undefined,
          }}
          aria-label={listening ? 'Escuchando' : 'Dictar por voz'}
        >
          {listening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>

        {/* send button */}
        <button
          type="submit"
          disabled={busy || listening || !input.trim()}
          className="w-[40px] h-[40px] rounded-full flex items-center justify-center text-white transition active:scale-90 disabled:opacity-30 shrink-0"
          style={{ background: 'linear-gradient(135deg, #6366F1, #A855F7)' }}
          aria-label="Enviar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>

      <style>{`
        @keyframes mic-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.5); }
          50% { box-shadow: 0 0 0 10px rgba(239,68,68,0); }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// MODO LLAMADA (tipo Gemini Live / FaceTime con IA)
// ============================================================
function CallMode({ onExit }: { onExit: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [aiState, setAiState] = useState<'listening' | 'thinking' | 'speaking'>('listening');
  const [muted, setMuted] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    timerRef.current = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Ciclo automático: escucha -> piensa -> habla -> escucha
  useEffect(() => {
    if (callEnded) return;
    const cycle = setInterval(() => {
      setAiState((s) => {
        if (s === 'listening') return 'thinking';
        if (s === 'thinking') return 'speaking';
        return 'listening';
      });
    }, 4000);
    return () => clearInterval(cycle);
  }, [callEnded]);

  const fmt = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const endCall = () => {
    setCallEnded(true);
    if (timerRef.current) clearInterval(timerRef.current);
    setTimeout(onExit, 800);
  };

  return (
    <div
      className="relative w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-white/10 flex flex-col items-center justify-between"
      style={{
        background: 'linear-gradient(160deg, #0a0e1a 0%, #121729 50%, #1a1f35 100%)',
        height: 480,
      }}
    >
      {/* Header con temporizador */}
      <div className="w-full flex items-center justify-between px-4 py-3 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[11px] text-white/70 font-mono">{fmt(elapsed)}</span>
        </div>
        <span className="text-[10px] text-white/40 uppercase tracking-wider">Llamada IA</span>
        <Volume2 size={14} className="text-white/50" />
      </div>

      {/* Avatar central */}
      <div className="flex flex-col items-center gap-4 px-6">
        <div className="relative">
          {/* Anillos animados */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(168,85,247,0.4), transparent 70%)',
              animation: aiState === 'speaking' ? 'ring-expand 1.5s ease-out infinite' : 'none',
            }}
          />
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(99,102,241,0.3), transparent 70%)',
              animation: aiState === 'speaking' ? 'ring-expand 1.5s ease-out 0.5s infinite' : 'none',
            }}
          />
          {/* Avatar */}
          <div
            className="relative w-32 h-32 rounded-full flex items-center justify-center text-5xl"
            style={{
              background: 'linear-gradient(135deg, #6366F1, #A855F7)',
              boxShadow: '0 0 40px rgba(168,85,247,0.5)',
              animation: aiState === 'speaking' ? 'breathe 1.2s ease-in-out infinite' : 'none',
            }}
          >
            🤖
          </div>
        </div>

        {/* Estado */}
        <div className="text-center">
          <div className="text-white text-base font-semibold">Gemini Live</div>
          <div className="text-[12px] mt-1 flex items-center justify-center gap-1.5">
            {aiState === 'listening' && <><span className="text-white/60">Te escucho...</span></>}
            {aiState === 'thinking' && <><span className="text-amber-300">Pensando...</span></>}
            {aiState === 'speaking' && <><span className="text-emerald-300">Hablando...</span></>}
          </div>
        </div>

        {/* Waveform */}
        <div className="flex items-end justify-center gap-1 h-10 mt-2">
          {Array.from({ length: 18 }).map((_, i) => (
            <div
              key={i}
              className="w-[3px] rounded-full"
              style={{
                background: aiState === 'speaking' ? 'linear-gradient(to top, #A855F7, #6366F1)' : 'rgba(255,255,255,0.2)',
                animation: aiState === 'speaking' ? `wave-bar 0.8s ease-in-out ${i * 0.05}s infinite alternate` : 'none',
                height: aiState === 'speaking' ? '100%' : '20%',
                transformOrigin: 'bottom',
              }}
            />
          ))}
        </div>
      </div>

      {/* Controles */}
      <div className="w-full px-6 pb-6 flex items-center justify-center gap-6 shrink-0">
        <button
          onClick={() => setMuted(!muted)}
          className="w-12 h-12 rounded-full flex items-center justify-center transition active:scale-90"
          style={{ background: muted ? '#EF4444' : 'rgba(255,255,255,0.1)' }}
          aria-label={muted ? 'Activar micrófono' : 'Silenciar micrófono'}
        >
          {muted ? <MicOff size={20} className="text-white" /> : <Mic size={20} className="text-white" />}
        </button>

        <button
          onClick={endCall}
          className="w-16 h-16 rounded-full flex items-center justify-center text-white transition active:scale-90 shadow-lg"
          style={{ background: '#EF4444', boxShadow: '0 0 20px rgba(239,68,68,0.5)' }}
          aria-label="Colgar"
        >
          <PhoneOff size={26} />
        </button>

        <button
          className="w-12 h-12 rounded-full flex items-center justify-center bg-white/10 active:scale-90 transition"
          aria-label="Altavoz"
        >
          <Volume2 size={20} className="text-white" />
        </button>
      </div>

      <style>{`
        @keyframes ring-expand {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }
        @keyframes wave-bar {
          0% { transform: scaleY(0.2); }
          100% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// BURBUJAS Y TARJETAS (sin cambios)
// ============================================================
function Msg({ msg }: { msg: ChatMsg }) {
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] px-3.5 py-2 rounded-2xl rounded-br-md text-[13px] text-white" style={{ background: 'linear-gradient(135deg, #6366F1, #A855F7)' }}>
          {msg.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 self-start max-w-[88%]">
      <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] shrink-0" style={{ background: 'linear-gradient(135deg, #6366F1, #A855F7)' }}>
        ✨
      </div>
      <div className="flex flex-col gap-2">
        <div className="px-3.5 py-2 rounded-2xl rounded-bl-md bg-white/10 text-white/90 text-[13px] leading-relaxed">
          {msg.text}
        </div>
        {msg.action === 'image' && msg.payload && <GeneratedImage data={msg.payload as string} />}
        {msg.action === 'summary' && <SummaryCard text={msg.text} />}
        {msg.action === 'organize' && msg.payload && <FileOrganizer files={msg.payload as string[]} />}
      </div>
    </div>
  );
}

function GeneratedImage({ data }: { data: string }) {
  const parsed = JSON.parse(data) as { colors: string[]; seed: number };
  const [building, setBuilding] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setBuilding(false), 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="w-[220px] h-[140px] rounded-xl overflow-hidden relative border border-white/10" style={{ background: parsed.colors[0] }}>
      {building ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-white/30 border-t-white/80 animate-spin" />
          <span className="text-white/70 text-[11px]">Generando...</span>
        </div>
      ) : (
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${parsed.colors.join(', ')})` }}>
          <div className="absolute top-3 left-4 w-16 h-16 rounded-full opacity-60" style={{ background: parsed.colors[1] }} />
          <div className="absolute bottom-2 right-6 w-24 h-12 rounded-2xl opacity-50" style={{ background: parsed.colors[2] }} />
          <div className="absolute top-8 right-10 w-10 h-10 rounded-full border-2 border-white/40" />
          <div className="absolute bottom-4 left-6 w-20 h-1.5 rounded-full bg-white/30" />
          <div className="absolute bottom-7 left-6 w-14 h-1.5 rounded-full bg-white/20" />
          <div className="absolute top-3 left-3 text-white/60 text-[10px]">#{parsed.seed}</div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ text }: { text: string }) {
  return (
    <div className="w-[230px] rounded-xl p-3 border border-white/10" style={{ background: 'rgba(255,255,255,0.05)' }}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-[11px]">📝</span>
        <span className="text-[11px] font-semibold text-white/70 uppercase tracking-wider">Resumen</span>
      </div>
      <div className="text-[12px] text-white/80 leading-relaxed">{text}</div>
      <div className="mt-2 flex flex-wrap gap-1">
        {['IA', 'SO', 'productividad'].map((t) => (
          <span key={t} className="text-[9px] px-2 py-0.5 rounded-full bg-white/10 text-white/60">#{t}</span>
        ))}
      </div>
    </div>
  );
}

function FileOrganizer({ files }: { files: string[] }) {
  const categories: Record<string, string[]> = { Documentos: [], Imágenes: [], Audio: [], Video: [] };
  files.forEach((f) => {
    const ext = f.split('.').pop()?.toLowerCase() ?? '';
    if (['pdf', 'txt', 'docx', 'csv'].includes(ext)) categories['Documentos'].push(f);
    else if (['png', 'jpg', 'jpeg'].includes(ext)) categories['Imágenes'].push(f);
    else if (['mp3'].includes(ext)) categories['Audio'].push(f);
    else if (['mp4'].includes(ext)) categories['Video'].push(f);
  });

  const icons: Record<string, string> = { Documentos: '📄', Imágenes: '🖼️', Audio: '🎵', Video: '🎬' };
  const colors: Record<string, string> = {
    Documentos: 'rgba(99,102,241,0.15)',
    Imágenes: 'rgba(236,72,153,0.15)',
    Audio: 'rgba(34,197,94,0.15)',
    Video: 'rgba(168,85,247,0.15)',
  };

  return (
    <div className="w-[240px] rounded-xl p-3 border border-white/10" style={{ background: 'rgba(255,255,255,0.05)' }}>
      {Object.entries(categories).map(([cat, items]) =>
        items.length > 0 ? (
          <div key={cat} className="mb-2 last:mb-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[12px]">{icons[cat]}</span>
              <span className="text-[11px] font-semibold text-white/80">{cat}</span>
              <span className="text-[10px] text-white/40">({items.length})</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {items.map((f) => (
                <span
                  key={f}
                  className="text-[10px] px-2 py-0.5 rounded-md"
                  style={{ background: colors[cat], color: 'rgba(255,255,255,0.85)' }}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        ) : null
      )}
    </div>
  );
}