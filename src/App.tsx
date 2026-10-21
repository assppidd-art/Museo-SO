import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Room from '@/components/Room';
import FutureRoom from '@/components/FutureRoom';
import Footer from '@/components/Footer';
import GlossaryModal from '@/components/GlossaryModal';
import { rooms } from '@/museumData';

export default function App() {
  const [glossaryOpen, setGlossaryOpen] = useState(false);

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