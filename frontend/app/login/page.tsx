'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { login, signup } from '../lib/api';
import SceneCanvas from '../components/SceneCanvas';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        await signup(username, password);
        // after signup, log them in right away
        await login(username, password);
      } else {
        await login(username, password);
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    if (!isHovered) setIsHovered(true);
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1000px) rotateX(${-py * 20}deg) rotateY(${px * 25}deg)`;
  }

  function handleMouseLeave() {
    setIsHovered(false);
    if (cardRef.current) {
      cardRef.current.style.transform = '';
    }
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'rgba(0,0,0,.25)',
    border: '1.5px solid rgba(255,255,255,.15)',
    color: 'var(--paper)',
  };

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{
        backgroundColor: 'var(--ink)',
        backgroundImage:
          'radial-gradient(circle at 15% 10%, rgba(91,60,196,.35), transparent 40%), radial-gradient(circle at 85% 85%, rgba(255,61,138,.25), transparent 45%)',
      }}
    >
      <SceneCanvas moodColor="#5B3CC4" />

      <div className="relative z-10 flex flex-col items-center">
        {/* ID card */}
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={`w-full max-w-sm rounded-3xl p-7 relative ${!isHovered ? 'animate-float-3d' : ''}`}
          style={{
            background: 'linear-gradient(160deg, var(--violet) 0%, #3e2a8f 100%)',
            boxShadow: '0 30px 60px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.15)',
            transition: isHovered ? 'transform .1s ease-out' : 'transform .5s ease-in-out',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* tape effect */}
          <div
            className="absolute left-1/2 -translate-x-1/2"
            style={{
              top: -14,
              width: 70,
              height: 26,
              background: 'rgba(255,255,255,.55)',
              border: '1px solid rgba(255,255,255,.6)',
              transform: 'translateX(-50%) rotate(-2deg) translateZ(15px)',
            }}
          />

          <div style={{ transform: 'translateZ(20px)', transformStyle: 'preserve-3d' }}>
            <p
              className="text-[11px] tracking-[2px] uppercase mb-1"
              style={{ color: 'var(--lime)', transform: 'translateZ(10px)' }}
            >
              Student ID • Money Edition
            </p>
            <h1 className="font-display text-3xl leading-none mb-1" style={{ color: 'var(--paper)', transform: 'translateZ(40px)' }}>
              Kharcha
              <br />
              Book
            </h1>
            <p className="text-[13px] mb-5" style={{ color: 'var(--muted)', transform: 'translateZ(20px)' }}>
              Your money, your drama. Track it like a boss.
            </p>
          </div>

          {/* tabs */}
          <div
            className="flex gap-1.5 mb-4 p-1 rounded-xl"
            style={{ backgroundColor: 'rgba(0,0,0,.25)', transform: 'translateZ(30px)' }}
          >
            <button
              type="button"
              onClick={() => setMode('login')}
              className="flex-1 text-center py-2 text-[13px] font-bold rounded-lg transition-colors"
              style={{
                backgroundColor: mode === 'login' ? 'var(--lime)' : 'transparent',
                color: mode === 'login' ? 'var(--ink)' : 'var(--muted)',
              }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className="flex-1 text-center py-2 text-[13px] font-bold rounded-lg transition-colors"
              style={{
                backgroundColor: mode === 'signup' ? 'var(--lime)' : 'transparent',
                color: mode === 'signup' ? 'var(--ink)' : 'var(--muted)',
              }}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ transform: 'translateZ(25px)', transformStyle: 'preserve-3d' }}>
            <div className="mb-3.5" style={{ transform: 'translateZ(10px)' }}>
              <label
                className="block text-[11px] uppercase tracking-wide mb-1.5"
                style={{ color: 'var(--muted)' }}
              >
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="off"
                className="w-full rounded-lg px-3.5 py-3 text-[15px] outline-none"
                style={inputStyle}
                placeholder="e.g. your_username"
              />
            </div>
            <div className="mb-3.5">
              <label
                className="block text-[11px] uppercase tracking-wide mb-1.5"
                style={{ color: 'var(--muted)' }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg px-3.5 py-3 text-[15px] outline-none"
                style={inputStyle}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-xs mb-2" style={{ color: 'var(--pink)' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg py-3.5 font-bold text-[15px] disabled:opacity-60 transition-transform active:scale-[.97]"
              style={{ backgroundColor: 'var(--lime)', color: 'var(--ink)' }}
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Login →' : 'Create account →'}
            </button>
          </form>
        </div>

        <p
          className="text-[11.5px] text-center max-w-85 mt-5"
          style={{ color: 'var(--muted)' }}
        >
          Your data stays with your account — track expenses, income, and savings goals, all in
          one place.
        </p>
      </div>
    </main>
  );
}