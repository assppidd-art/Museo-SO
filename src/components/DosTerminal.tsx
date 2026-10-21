import { useEffect, useRef, useState, useCallback } from 'react';

interface Line {
  kind: 'input' | 'output';
  text: string;
}

interface DirEntry {
  name: string;
  ext: string;
  size: string | null;
  date: string;
  time: string;
  isDir?: boolean;
}

const ROOT_ENTRIES: DirEntry[] = [
  { name: 'DOS', ext: '', size: null, date: '04-12-87', time: '10:15a', isDir: true },
  { name: 'COMMAND', ext: 'COM', size: '25307', date: '03-11-87', time: '3:30p' },
  { name: 'AUTOEXEC', ext: 'BAT', size: '36', date: '11-30-85', time: '12:00p' },
  { name: 'CONFIG', ext: 'SYS', size: '128', date: '11-30-85', time: '12:00p' },
  { name: 'GAMES', ext: '', size: null, date: '08-22-86', time: '9:05a', isDir: true },
];

const GAMES_ENTRIES: DirEntry[] = [
  { name: 'DONKEY', ext: 'BAT', size: '1024', date: '07-14-86', time: '4:12p' },
  { name: 'GORILLA', ext: 'BAS', size: '18432', date: '07-14-86', time: '4:14p' },
  { name: 'NIBBLES', ext: 'BAS', size: '12288', date: '09-03-86', time: '11:20a' },
];

const HELP_TEXT = [
  'Comandos disponibles:',
  '  DIR      Lista archivos y carpetas',
  '  CD       Cambia de carpeta  (CD GAMES, CD ..)',
  '  ECHO     Repite el texto escrito',
  '  CLS      Limpia la pantalla',
  '  VER      Muestra la version de MS-DOS',
  '  HELP     Lista los comandos disponibles',
  '  EXIT     Intenta salir al entorno grafico',
];

function formatEntry(e: DirEntry): string {
  const name = e.isDir ? e.name.padEnd(8) : e.name.padEnd(8);
  const ext = e.ext ? e.ext.padEnd(3) : '   ';
  const size = e.isDir ? '<DIR>     ' : (e.size ?? '').padStart(9) + ' ';
  return `${name} ${ext} ${size} ${e.date}  ${e.time}`;
}

export default function DosTerminal() {
  const [cwd, setCwd] = useState<string>('C:\\');
  const [history, setHistory] = useState<Line[]>([
    { kind: 'output', text: 'Microsoft(R) MS-DOS(R)  Version 3.30' },
    { kind: 'output', text: '(C)Copyright Microsoft Corp 1981-1987' },
    { kind: 'output', text: '' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const prompt = `${cwd}>`;

  const pushTyped = useCallback((lines: string[]) => {
    setBusy(true);
    let lineIdx = 0;
    let charIdx = 0;
    const timer = setInterval(() => {
      if (lineIdx >= lines.length) {
        clearInterval(timer);
        setBusy(false);
        return;
      }
      const full = lines[lineIdx];
      charIdx++;
      setHistory((prev) => {
        const next = [...prev];
        const revealed = full.slice(0, charIdx);
        const last = next[next.length - 1];
        const expectedKey = `__typed_${lineIdx}`;
        if (last && (last as Line & { key?: string }).key === expectedKey) {
          next[next.length - 1] = { kind: 'output', text: revealed, ...({ key: expectedKey } as object) } as Line;
        } else {
          next.push({ kind: 'output', text: revealed, ...({ key: expectedKey } as object) } as Line);
        }
        return next;
      });
      if (charIdx >= full.length) {
        lineIdx++;
        charIdx = 0;
        if (lineIdx < lines.length && lines[lineIdx] === '') {
          // emit blank line immediately
          setHistory((prev) => [...prev, { kind: 'output', text: '' }]);
          lineIdx++;
        }
      }
    }, 50);
    return timer;
  }, []);

  const entriesFor = (dir: string): DirEntry[] => {
    if (dir.toUpperCase() === 'C:\\GAMES') return GAMES_ENTRIES;
    return ROOT_ENTRIES;
  };

  const runCommand = useCallback(
    (raw: string) => {
      const cmdLine = raw.trim();
      const echoed: Line = { kind: 'input', text: `${prompt} ${cmdLine}` };
      setHistory((prev) => [...prev, echoed]);

      if (cmdLine === '') return;

      const [cmd, ...args] = cmdLine.split(/\s+/);
      const upper = cmd.toUpperCase();

      switch (upper) {
        case 'DIR': {
          const entries = entriesFor(cwd);
          const total = entries.reduce((s, e) => s + (e.size ? parseInt(e.size, 10) : 0), 0);
          const out = [
            ` Volume in drive C is MS-DOS`,
            ` Directory of ${cwd}`,
            '',
            ...entries.map(formatEntry),
            '',
            `        ${entries.length} file(s)   ${total.toLocaleString()} bytes`,
            `                     2048000 bytes free`,
          ];
          pushTyped(out);
          break;
        }
        case 'CD': {
          const target = args.join(' ').toUpperCase().replace(/\//g, '\\');
          if (!target || target === '.') {
            pushTyped([cwd]);
            break;
          }
          if (target === '..' || target === '\\') {
            setCwd('C:\\');
            break;
          }
          const exists = entriesFor('C:\\').some(
            (e) => e.isDir && e.name.toUpperCase() === target
          );
          if (exists) {
            setCwd(`C:\\${target}`);
          } else {
            pushTyped(['Invalid directory']);
          }
          break;
        }
        case 'ECHO': {
          const text = cmdLine.slice(4).trim();
          pushTyped([text === '' ? 'ECHO is on' : text]);
          break;
        }
        case 'CLS': {
          setHistory([]);
          break;
        }
        case 'VER': {
          pushTyped(['MS-DOS Version 3.30']);
          break;
        }
        case 'HELP': {
          pushTyped(HELP_TEXT);
          break;
        }
        case 'EXIT': {
          pushTyped(['No hay ventanas para cerrar. Solo texto.']);
          break;
        }
        default:
          pushTyped(['Bad command or file name']);
      }
    },
    [cwd, prompt, pushTyped]
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const focusInput = () => inputRef.current?.focus();

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !busy) {
      const value = input;
      setInput('');
      runCommand(value);
    }
  };

  return (
    <div
      onClick={focusInput}
      className="relative w-full rounded-xl border border-emerald-500/30 bg-black overflow-hidden shadow-2xl shadow-emerald-900/40 cursor-text select-none"
      style={{ fontFamily: '"IBM Plex Mono", "Courier New", monospace' }}
    >
      {/* CRT scanlines overlay */}
      <div className="pointer-events-none absolute inset-0 crt-lines opacity-60" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_60%,rgba(0,0,0,0.55)_100%)]" />

      <div
        ref={scrollRef}
        className="relative h-[360px] sm:h-[420px] overflow-y-auto p-4 text-[13px] sm:text-sm leading-[1.5] text-[#33FF33]"
        style={{ textShadow: '0 0 6px rgba(51,255,51,0.55)' }}
      >
        {history.map((line, i) => {
          const isTyped = (line as Line & { key?: string }).key?.startsWith('__typed_');
          if (line.kind === 'input') {
            return (
              <div key={i} className="whitespace-pre-wrap break-words">
                <span className="text-[#33FF33]">{line.text}</span>
              </div>
            );
          }
          return (
            <div
              key={i}
              className={`whitespace-pre-wrap break-words ${isTyped ? 'min-h-[1.5em]' : ''}`}
            >
              {line.text || '\u00A0'}
            </div>
          );
        })}

        {/* active input line */}
        <div className="flex items-center whitespace-pre-wrap">
          <span>{prompt}&nbsp;</span>
          <span className="relative">
            {input}
            <span className="cursor-blink inline-block w-[8px] h-[14px] sm:h-[16px] bg-[#33FF33] align-middle ml-px" style={{ boxShadow: '0 0 6px rgba(51,255,51,0.7)' }} />
          </span>
        </div>

        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
          autoFocus
          spellCheck={false}
          autoComplete="off"
          className="absolute opacity-0 -z-10 w-px h-px"
          aria-label="Entrada de terminal"
        />
      </div>

      <div className="relative border-t border-emerald-500/20 bg-black/80 px-3 py-1.5 text-[10px] text-emerald-400/70 flex items-center justify-between">
        <span>Escribe HELP para ver los comandos · Enter para ejecutar</span>
        <span className="hidden sm:inline">MS-DOS 3.30</span>
      </div>
    </div>
  );
}
