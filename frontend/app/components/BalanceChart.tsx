'use client';

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

type Expense = { id: number; amount: number; category: string; note?: string; date: string };
type Income = { id: number; amount: number; note?: string; date: string };

export default function BalanceChart({ expenses, income }: { expenses: Expense[]; income: Income[] }) {
  const events = [
    ...expenses.map((e) => ({ date: e.date, delta: -e.amount })),
    ...income.map((i) => ({ date: i.date, delta: i.amount })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let running = 0;
  const data = events.map((e) => {
    running += e.delta;
    return {
      date: new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      balance: running,
    };
  });

  if (data.length === 0) {
    return (
      <div className="rounded-2xl p-6 text-center text-sm" style={{ backgroundColor: 'var(--ink2)', color: 'var(--muted)', border: '1px solid rgba(255,255,255,.06)' }}>
        Add a transaction to see your balance trend 📈
      </div>
    );
  }

  return (
    <div className="rounded-2xl p-6" style={{ backgroundColor: 'var(--ink2)', border: '1px solid rgba(255,255,255,.06)' }}>
      <p className="text-xs uppercase tracking-widest mb-3 px-2" style={{ color: 'var(--muted)' }}>
        Balance over time
      </p>
      <ResponsiveContainer width="100%" height={480}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 20, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C4FF3D" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#C4FF3D" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} />
          <XAxis dataKey="date" stroke="#9C97C4" tick={{ fontSize: 11 }} />
          <YAxis stroke="#9C97C4" tick={{ fontSize: 11 }} width={55} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e1c3f', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, fontSize: 12 }}
            labelStyle={{ color: '#f7f4ff' }}
            formatter={(value) => [`₹${value}`, 'Balance'] as [string, string]}
          />
          <Area type="monotone" dataKey="balance" stroke="#C4FF3D" strokeWidth={2} fill="url(#balanceFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}