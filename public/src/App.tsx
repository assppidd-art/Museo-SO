import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Room from '@/components/Room';
import FutureRoom from '@/components/FutureRoom';
import Footer from '@/components/Footer';
import GlossaryModal from '@/components/GlossaryModal';
import { rooms } from '@/museumData';
import TimeJourney from './components/Juego/TimeJourney';

export default function App() {
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  // ESTO EVITA QUE SALTE A LA SALA 1
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar onGlossary={() => setGlossaryOpen(true)} />
      <main>
        <Hero />
        
        {/* --- LÍNEA DE TIEMPO --- */}
        {rooms.map((room, i) => (
          <Room key={room.id} room={room} index={i} />
        ))}
        <FutureRoom />

        {/* --- ZONA INTERACTIVA (EL JUEGO) --- */}
        <section className="py-20 bg-slate-950">
          <div className="max-w-6xl mx-auto px-6 mb-10 text-center">
            <h2 className="text-4xl font-bold text-white mb-2">Zona Interactiva</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Pon a prueba lo que aprendiste jugando.
            </p>
          </div>
          <TimeJourney />
        </section>
      </main>
      
      <Footer />
      <GlossaryModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}