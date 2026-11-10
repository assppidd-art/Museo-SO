import { useState, useCallback } from 'react';
import { LEVELS } from './levels';
import PlatformEngine from './engine/PlatformEngine';
import CodeSortGame from './games/CodeSortGame';
import MouseAimGame from './games/MouseAimGame';
import PopupGame from './games/PopupGame';
import GravityFlipGame from './games/GravityFlipGame';
import SJFGame from './games/SJFGame';

type Screen = 'menu' | 'intro' | 'playing' | 'win' | 'dead' | 'complete';

export default function TimeJourney() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [levelIdx, setLevelIdx] = useState(0);
  const [score, setScore] = useState(0);

  const TOTAL = LEVELS.length + 1; 
  const isDos = levelIdx === 0;
  const level = isDos ? null : LEVELS[levelIdx - 1];

  const handleWin = useCallback(() => { setScore(s => s + 100); setScreen('win'); }, []);
  const handleLose = useCallback(() => setScreen('dead'), []);
  const nextLevel = () => {
    if (levelIdx < TOTAL - 1) { setLevelIdx(levelIdx + 1); setScreen('intro'); }
    else setScreen('complete');
  };

  if (screen === 'menu') {
    return (
      <div className="w-full max-w-3xl mx-auto rounded-2xl border-4 border-black shadow-2xl overflow-hidden bg-black text-center p-8 font-mono mt-10">
        <h2 className="text-4xl sm:text-5xl font-bold text-white mb-3">EL VIAJE DEL PÍXEL</h2>
        <p className="text-[#33FF33] mb-2 text-sm">8 juegos · 8 eras</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] mb-6">
          <div className="p-2 rounded border border-[#33FF33] bg-black text-[#33FF33]"><div className="font-bold">MS-DOS</div><div className="opacity-70">Puzzle código</div></div>
          {LEVELS.map(l => (
            <div key={l.key} className="p-2 rounded border" style={{ borderColor: l.groundLine, background: l.skyColors[0], color: l.fg }}>
              <div className="font-bold">{l.name}</div><div className="opacity-70">{l.gameLabel.split('·')[0]}</div>
            </div>
          ))}
        </div>
        <button onClick={() => { setLevelIdx(0); setScore(0); setScreen('intro'); }} className="px-10 py-4 bg-[#33FF33] text-black font-bold text-lg tracking-widest hover:bg-[#66FF66] hover:scale-105 transition rounded">▶ COMENZAR</button>
      </div>
    );
  }

  if (screen === 'intro') {
    const meta = isDos ? { name: 'MS-DOS', year: '1981', subtitle: 'La era del texto', gameLabel: 'PUZZLE', intro: 'Arma cada comando tocando los bloques.', bg: '#000', fg: '#33FF33', border: '#33FF33' }
      : { name: level!.name, year: level!.year, subtitle: level!.subtitle, gameLabel: level!.gameLabel, intro: level!.intro, bg: level!.skyColors[0], fg: level!.fg, border: level!.groundLine };
    return (
      <div className="w-full max-w-3xl mx-auto rounded-2xl border-4 shadow-2xl font-mono p-10 text-center mt-10" style={{ borderColor: meta.border, background: meta.bg, color: meta.fg }}>
        <div className="text-xs tracking-widest opacity-70 mb-3">▸ NIVEL {levelIdx + 1} DE {TOTAL}</div>
        <h2 className="text-4xl font-bold mb-1">{meta.name}</h2>
        <p className="text-sm opacity-80 mb-4">{meta.year} · {meta.subtitle}</p>
        <p className="text-base max-w-lg mx-auto mb-8">{meta.intro}</p>
        <button onClick={() => setScreen('playing')} className="px-8 py-3 font-bold rounded hover:scale-105 transition" style={{ background: meta.border, color: meta.bg }}>JUGAR →</button>
      </div>
    );
  }

  if (screen === 'playing') {
    if (isDos) {
      return (
        <div className="w-full max-w-3xl mx-auto rounded-2xl border-4 border-[#33FF33] bg-black overflow-hidden mt-10">
          <div className="flex justify-between px-4 py-2 font-mono text-sm font-bold bg-[#33FF33] text-black"><span>▸ MS-DOS · PUZZLE</span><span>{levelIdx + 1}/{TOTAL}</span></div>
          <CodeSortGame onWin={handleWin} />
        </div>
      );
    }
    const key = level!.key;
    // AQUÍ ESTÁ LA MAGIA: Si es Mac, Win95, Móvil o Procesos usa su juego. Si no, usa el motor.
    const Game = key === 'mac' ? MouseAimGame : key === 'win95' ? PopupGame : key === 'mobile' ? GravityFlipGame : key === 'process' ? SJFGame : null;
    return (
      <div className="w-full max-w-3xl mx-auto rounded-2xl border-4 shadow-2xl overflow-hidden mt-10" style={{ borderColor: level!.groundLine, background: level!.skyColors[1] }}>
        {Game ? <Game onWin={handleWin} onLose={handleLose} /> : <PlatformEngine level={level!} onWin={handleWin} onLose={handleLose} />}
      </div>
    );
  }

  if (screen === 'win') {
    const bg = isDos ? '#000' : level!.skyColors[0];
    const fg = isDos ? '#33FF33' : level!.fg;
    const border = isDos ? '#33FF33' : level!.groundLine;
    return (
      <div className="w-full max-w-3xl mx-auto rounded-2xl border-4 shadow-2xl text-center font-mono p-10 mt-10" style={{ borderColor: border, background: bg, color: fg }}>
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-3xl font-bold mb-2">¡NIVEL SUPERADO!</h2>
        <p className="text-2xl font-bold mb-8">+100 puntos</p>
        <button onClick={nextLevel} className="px-8 py-3 font-bold rounded hover:scale-105 transition" style={{ background: border, color: bg }}>{levelIdx < TOTAL - 1 ? 'SIGUIENTE →' : 'VER RESULTADO →'}</button>
      </div>
    );
  }

  if (screen === 'dead') {
    return (
      <div className="w-full max-w-3xl mx-auto rounded-2xl border-4 border-red-800 bg-black text-center font-mono p-10 mt-10">
        <div className="text-6xl mb-4">💾</div>
        <h2 className="text-4xl font-bold text-red-400 mb-2">GAME OVER</h2>
        <button onClick={() => setScreen('playing')} className="mt-6 px-8 py-3 bg-white text-black font-bold rounded">REINTENTAR</button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto rounded-2xl border-4 border-black bg-gradient-to-br from-slate-900 via-purple-900 to-black text-center font-mono p-10 mt-10">
      <div className="text-6xl mb-4">🏆</div>
      <h2 className="text-3xl font-bold text-white mb-2">¡ATRAVESASTE EL TIEMPO!</h2>
      <div className="inline-block bg-black/40 rounded-lg p-6 mb-6"><p className="text-slate-400 text-xs">PUNTUACIÓN</p><p className="text-5xl font-bold text-[#33FF33]">{score}</p></div>
      <button onClick={() => { setLevelIdx(0); setScore(0); setScreen('menu'); }} className="px-8 py-3 bg-white text-black font-bold rounded">↻ JUGAR DE NUEVO</button>
    </div>
  );
}