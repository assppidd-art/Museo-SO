import { useState, useRef, useEffect } from 'react';
import { Mic, Square } from 'lucide-react';

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
}

const PREGUNTAS = [
  '¿Qué hora es?',
  '¿Qué tiempo hace?',
  'Cuéntame un chiste',
  'Pon música',
  '¿Quién eres?',
  'Hola',
];

const CHISTES = [
  '¿Por qué los programadores confunden Halloween con Navidad? Porque OCT 31 == DEC 25.',
  '¿Cuántos programadores hacen falta para cambiar una bombilla? Ninguno, es un problema de hardware.',
  'Van dos programadores por la calle y uno dice: "¡Mira, un bug!" Y el otro responde: "No, es una feature".',
  '¿Por qué los desarrolladores odian la naturaleza? Tiene demasiados bugs.',
  '¿Qué hace un programador cuando llueve? Se moja.',
];

function obtenerRespuesta(pregunta: string): string {
  const p = pregunta.trim().toLowerCase();
  if (p.includes('hola')) {
    return 'Hola. ¿En qué puedo ayudarte?';
  }
  if (p.includes('hora')) {
    const ahora = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
    return `Son las ${ahora}.`;
  }
  if (p.includes('tiempo') || p.includes('clima')) {
    return 'Hoy hace 24°C y está soleado. (Datos simulados.)';
  }
  if (p.includes('chiste')) {
    return CHISTES[Math.floor(Math.random() * CHISTES.length)];
  }
  if (p.includes('música') || p.includes('musica') || p.includes('pon')) {
    return 'Reproduciendo tu lista de favoritos. 🎵';
  }
  if (p.includes('quién eres') || p.includes('quien eres') || p.includes('qué eres') || p.includes('que eres')) {
    return 'Soy un asistente virtual. Parte de la historia de los sistemas operativos.';
  }
  return 'Lo siento, aún estoy aprendiendo.';
}

let msgSeq = 0;

export default function VoiceAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: msgSeq++,
      role: 'assistant',
      text: 'Hola. Soy tu asistente virtual. Escribe un comando o usa el micrófono para empezar.',
    },
  ]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const agregarTimer = (fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking, listening]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const enviarMensaje = (texto: string) => {
    const limpio = texto.trim();
    if (!limpio || thinking || listening) return;
    setMessages((prev) => [...prev, { id: msgSeq++, role: 'user', text: limpio }]);
    setInput('');
    setThinking(true);
    agregarTimer(() => {
      setThinking(false);
      setMessages((prev) => [
        ...prev,
        { id: msgSeq++, role: 'assistant', text: obtenerRespuesta(limpio) },
      ]);
    }, 900);
  };

  const simularVoz = () => {
    if (listening || thinking) return;
    setListening(true);
    setInput('');
    agregarTimer(() => {
      setListening(false);
      const pregunta = PREGUNTAS[Math.floor(Math.random() * PREGUNTAS.length)];
      setInput(pregunta);
      agregarTimer(() => {
        setInput('');
        setMessages((prev) => [...prev, { id: msgSeq++, role: 'user', text: pregunta }]);
        setThinking(true);
        agregarTimer(() => {
          setThinking(false);
          setMessages((prev) => [
            ...prev,
            { id: msgSeq++, role: 'assistant', text: obtenerRespuesta(pregunta) },
          ]);
        }, 900);
      }, 400);
    }, 2000);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    enviarMensaje(input);
  };

  return (
    <div
      className="relative w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-white/10"
      style={{
        background: 'linear-gradient(160deg, #0a0e1a 0%, #121729 100%)',
        height: 460,
      }}
    >
      {/* header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle at 30% 30%, #7BB8FF, #4993FF, #0A5BD0)',
              boxShadow: '0 0 10px rgba(73,147,255,0.5)',
            }}
          />
          <span className="text-white text-[13px] font-semibold">Asistente</span>
        </div>
        <span className="text-[10px] text-white/40 uppercase tracking-wider">IA Integrada</span>
      </div>

      {/* messages */}
      <div
        ref={scrollRef}
        className="flex flex-col gap-3 px-4 py-4 overflow-y-auto"
        style={{ height: 300, scrollbarWidth: 'thin' }}
      >
        {messages.map((m) => (
          <Bubble key={m.id} msg={m} />
        ))}

        {listening && (
          <div className="flex items-start gap-2 self-start max-w-[80%]">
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

        {thinking && (
          <div className="flex items-center gap-2 self-start max-w-[80%]">
            <div className="px-3.5 py-2 rounded-2xl rounded-bl-md bg-white/10 text-white/70 text-[13px] flex items-center gap-1">
              <Dot delay={0} />
              <Dot delay={150} />
              <Dot delay={300} />
            </div>
          </div>
        )}
      </div>

      {/* input — con fixes defensivos para el bug del espacio en PC */}
      <form onSubmit={onSubmit} noValidate className="flex items-center gap-2 px-4 pb-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            // Solo prevenir default en Enter para que no haga submit doble.
            // NO tocar el espacio ni otras teclas.
            if (e.key === 'Enter') {
              e.preventDefault();
              enviarMensaje(input);
            }
          }}
          placeholder={listening ? 'Escuchando...' : 'Escribe o usa el micrófono...'}
          disabled={listening || thinking}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className="flex-1 min-w-0 px-4 py-2.5 rounded-full text-[13px] outline-none border border-white/15 placeholder:text-gray-500 focus:border-white/30 transition disabled:opacity-50 bg-[#F3F4F6] text-black caret-purple-600"
        />

        {/* mic button */}
        <button
          type="button"
          onClick={simularVoz}
          disabled={listening || thinking}
          className="relative w-[40px] h-[40px] rounded-full flex items-center justify-center text-white transition active:scale-90 disabled:opacity-30 shrink-0"
          style={{
            background: listening ? 'transparent' : 'linear-gradient(135deg, #A855F7, #6D28D9)',
            animation: listening ? 'mic-pulse 1.4s ease-in-out infinite' : undefined,
          }}
          aria-label={listening ? 'Escuchando' : 'Usar micrófono'}
        >
          {listening ? (
            <>
              <span
                className="absolute inset-0 rounded-full"
                style={{ background: '#EF4444', animation: 'mic-ring 1.5s ease-out infinite' }}
              />
              <span
                className="absolute inset-0 rounded-full"
                style={{ background: '#EF4444', animation: 'mic-ring 1.5s ease-out 0.5s infinite' }}
              />
              <Square size={14} className="relative" fill="currentColor" />
            </>
          ) : (
            <Mic size={18} />
          )}
        </button>

        {/* send button */}
        <button
          type="submit"
          disabled={thinking || listening || !input.trim()}
          className="w-[40px] h-[40px] rounded-full flex items-center justify-center text-white transition active:scale-90 disabled:opacity-30 shrink-0"
          style={{ background: 'linear-gradient(135deg, #4993FF, #0A5BD0)' }}
          aria-label="Enviar"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
    </div>
  );
}

function Bubble({ msg }: { msg: Message }) {
  if (msg.role === 'user') {
    return (
      <div className="flex justify-end">
        <div
          className="max-w-[80%] px-3.5 py-2 rounded-2xl rounded-br-md text-[13px] text-white leading-relaxed"
          style={{ background: 'linear-gradient(135deg, #4993FF, #0A5BD0)' }}
        >
          {msg.text}
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2 self-start max-w-[85%]">
      <div
        className="w-6 h-6 rounded-full shrink-0"
        style={{
          background: 'radial-gradient(circle at 30% 30%, #7BB8FF, #4993FF, #0A5BD0)',
          boxShadow: '0 0 6px rgba(73,147,255,0.4)',
        }}
      />
      <div className="px-3.5 py-2 rounded-2xl rounded-bl-md bg-white/10 text-white/90 text-[13px] leading-relaxed">
        {msg.text}
      </div>
    </div>
  );
}

function Dot({ delay }: { delay: number }) {
  return (
    <span
      className="inline-block w-[5px] h-[5px] rounded-full bg-white/60"
      style={{ animation: `pulse 1.4s ease-in-out ${delay}ms infinite` }}
    />
  );
}