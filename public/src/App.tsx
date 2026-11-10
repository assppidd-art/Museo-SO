import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Room from '@/components/Room';
import FutureRoom from '@/components/FutureRoom';
import Footer from '@/components/Footer';
import GlossaryModal from '@/components/GlossaryModal';
import { rooms } from '@/museumData';

export default function App() {
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  // ESTO ES LO QUE EVITA QUE SALTE A LA SALA 1
  useEffect(() => {
    // 1. Le decimos al navegador que no restaure el scroll automáticamente al recargar
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    
    // 2. Si la URL trae un hash (ej: #texto), lo borramos silenciosamente
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname);
    }
    
    // 3. Forzamos el scroll al inicio de la página
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar onGlossary={() => setGlossaryOpen(true)} />
      <main>
        <Hero />
        {rooms.map((room, i) => (
          <Room key={room.id} room={room} index={i} />
        ))}
        <FutureRoom />
      </main>
      <Footer />
      <GlossaryModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}