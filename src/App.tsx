import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Room from '@/components/Room';
import FutureRoom from '@/components/FutureRoom';
import KernelQuest from '@/components/KernelQuest';
import Footer from '@/components/Footer';
import GlossaryModal from '@/components/GlossaryModal';
import { rooms } from '@/museumData';

export default function App() {
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  // ESTO EVITA QUE SALTE A LA SALA 1
  useEffect(() => {
    // 1. Desactiva la memoria de scroll del navegador
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    // 2. Borra el hash (#texto) si venía en la URL
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname);
    }
    // 3. Fuerza el scroll al tope (Hero)
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden w-full">
      <Navbar onGlossary={() => setGlossaryOpen(true)} />
      <main>
        <Hero />
        {rooms.map((room, i) => (
          <Room key={room.id} room={room} index={i} />
        ))}
        <FutureRoom />
        <KernelQuest /> { }
      </main>
      <Footer />
      <GlossaryModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}