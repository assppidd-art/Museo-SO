import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { navItems } from '@/museumData';

export default function Navbar({ onGlossary }: { onGlossary: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-[#05060a]/85 backdrop-blur-md border-b border-white/5' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2 font-semibold tracking-tight text-white"
        >
          <span className="text-lg">🏛️</span>
          <span className="hidden sm:inline">Museo del SO</span>
        </button>

        <div className="hidden md:flex items-center gap-1 text-sm">
          {navItems.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition"
            >
              {n.label}
            </button>
          ))}
          <button
            onClick={onGlossary}
            className="ml-2 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition"
          >
            📖 Glosario
          </button>
        </div>

        <button
          className="md:hidden p-2 text-white"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menú"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden bg-[#05060a]/95 backdrop-blur-md border-t border-white/5 px-5 py-4">
          <p className="text-xs uppercase tracking-widest text-slate-500 mb-3">Menú</p>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((n) => (
              <button
                key={n.id}
                onClick={() => go(n.id)}
                className="px-3 py-3 rounded-lg text-left text-slate-200 hover:bg-white/5 transition"
              >
                {n.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => { onGlossary(); setOpen(false); }}
            className="mt-3 w-full px-3 py-3 rounded-lg text-left text-slate-200 hover:bg-white/5 transition"
          >
            📖 Glosario
          </button>
        </div>
      )}
    </header>
  );
}
