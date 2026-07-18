'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getExpenses, getIncome } from '../lib/api';
import BalanceChart from '../components/BalanceChart';

type Expense = { id: number; amount: number; category: string; note?: string; date: string };
type Income = { id: number; amount: number; note?: string; date: string };

export default function InsightsPage() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    Promise.all([getExpenses(), getIncome()])
      .then(([e, i]) => {
        setExpenses(e);
        setIncome(i);
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--ink)' }}>
        <p style={{ color: 'var(--muted)' }}>Loading...</p>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen p-6 md:p-10"
      style={{
        backgroundColor: 'var(--ink)',
        color: 'var(--paper)',
        backgroundImage:
          'radial-gradient(circle at 15% 10%, rgba(91,60,196,.25), transparent 40%), radial-gradient(circle at 85% 85%, rgba(255,61,138,.18), transparent 45%)',
      }}
    >
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-xl" style={{ color: 'var(--paper)' }}>
              Insights
            </h1>
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
              Your money, plotted.
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-xs rounded-full px-4 py-2"
            style={{ border: '1px solid rgba(255,255,255,.15)', color: 'var(--muted)' }}
          >
            ← back
          </button>
        </div>

        <BalanceChart expenses={expenses} income={income} />
      </div>
    </main>
  );
}