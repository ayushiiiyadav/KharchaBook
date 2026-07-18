'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TAGLINES = [
  `Tracking every rupee since your last "sirf ek chai" lie.`,
  `Where "thoda sa udhaar" finally gets a spreadsheet.`,
];

const PANELS = [
  { tag: 'KharchaBook', title: 'Your money.' },
  { title: 'Your drama.', text: 'Every chai, every Maggi run, every "bhai udhaar de" — it all shows up here.' },
  {
    title: 'Your rules.',
    text: "Set a budget. Watch the mood ring react. Don't let it hit 💀.",
    cue: true,
  },
];

export default function ScrollHero() {
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [taglineIndex, setTaglineIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTaglineIndex((prev) => (prev + 1) % TAGLINES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function update() {
      const vh = window.innerHeight;
      panelRefs.current.forEach((p) => {
        if (!p) return;
        const rect = p.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const progress = 1 - Math.min(1, Math.abs(center - vh / 2) / (vh * 0.7));
        p.style.opacity = String(0.15 + progress * 0.85);
        p.style.transform = `translateZ(${(progress - 1) * 260}px) rotateX(${(1 - progress) * 24}deg) scale(${0.85 + progress * 0.15})`;
      });
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div style={{ perspective: '1200px' }} className="relative z-10">
      {PANELS.map((p, i) => (
        <div
          key={i}
          ref={(el) => { panelRefs.current[i] = el; }}
          className="min-h-[52vh] flex flex-col items-center justify-center text-center px-4"
          style={{ transformStyle: 'preserve-3d', willChange: 'transform, opacity' }}
        >
          {p.tag && (
            <motion.div
              initial={{ opacity: 0, scale: 0, y: 150, rotateX: -90 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 70, 
                damping: 12, 
                delay: 0.1,
                mass: 1.5
              }}
              className="text-[48px] md:text-[96px] font-black tracking-tight mb-2 uppercase"
              style={{ 
                color: 'var(--lime)',
                textShadow: '0 20px 40px rgba(196,255,61,0.6), 0 0 100px rgba(196,255,61,0.3)',
                lineHeight: 1
              }}
            >
              {p.tag}
            </motion.div>
          )}
          <h2
            className="font-display"
            style={{ fontSize: 'clamp(32px,9vw,54px)', color: 'var(--paper)', lineHeight: 1.02 }}
          >
            {p.title}
          </h2>
          {p.tag && (
            <AnimatePresence mode="wait">
              <motion.p
                key={taglineIndex}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.4 }}
                className="italic mt-2"
                style={{ fontSize: 'clamp(13px,2.5vw,16px)', color: 'var(--muted)' }}
              >
                {TAGLINES[taglineIndex]}
              </motion.p>
            </AnimatePresence>
          )}
          {p.text && (
            <p className="mt-3 max-w-[320px] mx-auto text-sm" style={{ color: 'var(--muted)' }}>
              {p.text}
            </p>
          )}
          {p.cue && (
            <motion.div 
              className="mt-6 text-xs animate-bounce" 
              style={{ color: 'var(--muted)' }}
            >
              ↓ scroll to enter ↓
            </motion.div>
          )}
        </div>
      ))}
    </div>
  );
}