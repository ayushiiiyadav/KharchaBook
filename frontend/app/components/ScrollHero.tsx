'use client';

import { useEffect, useRef } from 'react';

const PANELS = [
  { tag: 'Kharcha Book', title: 'Your money.' },
  { title: 'Your drama.', text: 'Every chai, every Maggi run, every "bhai udhaar de" — it all shows up here.' },
  {
    title: 'Your rules.',
    text: "Set a budget. Watch the mood ring react. Don't let it hit 💀.",
    cue: true,
  },
];

export default function ScrollHero() {
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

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
            <div
              className="text-[11px] tracking-[3px] uppercase mb-2"
              style={{ color: 'var(--lime)' }}
            >
              {p.tag}
            </div>
          )}
          <h2
            className="font-display"
            style={{ fontSize: 'clamp(32px,9vw,54px)', color: 'var(--paper)', lineHeight: 1.02 }}
          >
            {p.title}
          </h2>
          {p.text && (
            <p className="mt-3 max-w-[320px] mx-auto text-sm" style={{ color: 'var(--muted)' }}>
              {p.text}
            </p>
          )}
          {p.cue && (
            <div className="mt-6 text-xs animate-bounce" style={{ color: 'var(--muted)' }}>
              ↓ scroll to enter ↓
            </div>
          )}
        </div>
      ))}
    </div>
  );
}