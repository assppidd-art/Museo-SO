import { useState, useRef, useEffect, useCallback } from 'react';

type Action = 'image' | 'summary' | 'organize' | 'text';

interface ChatMsg {
  id: number;
  role: 'user' | 'ai';
  text: string;
  action?: Action;
  payload?: string[] | string;
}

let seq = 0;

export default function GenAIChat() {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: seq++,
      role: 'ai',
      text: 'Soy un asistente de IA generativa. Puedo crear imágenes, resumir textos u organizar tus archivos. Escribe un comando para empezar.',
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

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
    } else if (c.includes('resume') || c.includes('resumen') || c.includes('resume texto')) {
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
    } else if (c.includes('organiza') || c.includes('ordena') || c.includes('archivos') || c.includes('organiza archivos')) {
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

  const suggestions = ['genera una imagen', 'resume texto', 'organiza archivos', 'quién eres'];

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
          <span className="text-white text-[13px] font-semibold">IA Generativa</span>
        </div>
        <span className="text-[10px] text-white/40 uppercase tracking-wider">Copilot</span>
      </div>

      {/* messages */}
      <div ref={scrollRef} className="flex flex-col gap-3 px-4 py-4 overflow-y-auto flex-1" style={{ scrollbarWidth: 'thin' }}>
        {messages.map((m) => (
          <Msg key={m.id} msg={m} />
        ))}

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
            disabled={busy}
            className="text-[11px] px-2.5 py-1 rounded-full bg-white/8 text-white/70 hover:bg-white/15 transition border border-white/10 disabled:opacity-40"
          >
            {s}
          </button>
        ))}
      </div>

      {/* input */}
      <form onSubmit={send} className="flex items-center gap-2 px-4 pb-3 shrink-0">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe un prompt..."
          disabled={busy}
          className="flex-1 px-4 py-2.5 rounded-full text-[13px] outline-none border border-white/15 placeholder:text-gray-500 focus:border-white/30 transition disabled:opacity-50"
          style={{ color: '#000000', backgroundColor: '#F3F4F6', caretColor: '#6366F1' }}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="w-[40px] h-[40px] rounded-full flex items-center justify-center text-white transition active:scale-90 disabled:opacity-30"
          style={{ background: 'linear-gradient(135deg, #6366F1, #A855F7)' }}
          aria-label="Enviar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
    </div>
  );
}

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
          {/* abstract shapes */}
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
  const categories: Record<string, string[]> = {
    Documentos: [],
    Imágenes: [],
    Audio: [],
    Video: [],
  };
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
