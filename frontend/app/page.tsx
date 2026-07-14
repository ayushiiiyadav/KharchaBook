'use client';

import { useState } from 'react';
import SceneCanvas from './components/SceneCanvas';
import ScrollHero from './components/ScrollHero';
import LoginModal from './components/loginmodal';

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <main
      className="relative min-h-screen"
      style={{
        backgroundColor: 'var(--ink)',
        backgroundImage:
          'radial-gradient(circle at 15% 10%, rgba(91,60,196,.35), transparent 40%), radial-gradient(circle at 85% 85%, rgba(255,61,138,.25), transparent 45%)',
      }}
    >
      <SceneCanvas moodColor="#5B3CC4" />

      {/* Always-visible corner CTA */}
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="fixed top-6 right-6 z-40 rounded-full px-5 py-2.5 text-[13px] font-bold transition-transform active:scale-95"
        style={{
          backgroundColor: 'var(--lime)',
          color: 'var(--ink)',
          boxShadow: '0 8px 24px rgba(196,255,61,.35)',
        }}
      >
        Login →
      </button>

      <ScrollHero />

      {/* Big CTA after the scroll pitch */}
      <div className="relative z-10 flex flex-col items-center pb-24 -mt-10">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="rounded-full px-8 py-4 text-[15px] font-bold transition-transform active:scale-95"
          style={{
            backgroundColor: 'var(--lime)',
            color: 'var(--ink)',
            boxShadow: '0 12px 32px rgba(196,255,61,.4)',
          }}
        >
          Get Started →
        </button>
      </div>

      <LoginModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </main>
  );
}