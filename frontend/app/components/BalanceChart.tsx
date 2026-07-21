'use client';

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

type Expense = { id: number; amount: number; category: string; note?: string; date: string };
type Income = { id: number; amount: number; note?: string; date: string };

export default function BalanceChart({ expenses, income }: { expenses: Expense[]; income: Income[] }) {
  const events = [
    ...expenses.map((e) => ({ date: e.date, delta: -e.amount, type: 'expense' as const })),
    ...income.map((i) => ({ date: i.date, delta: i.amount, type: 'income' as const })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Group by day, tracking that day's net change and running balance
  const byDate = new Map<string, { balance: number; dayExpense: number; dayIncome: number }>();
  let running = 0;

  events.forEach((e) => {
    const label = new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    running += e.delta;
    const existing = byDate.get(label) || { balance: running, dayExpense: 0, dayIncome: 0 };
    existing.balance = running;
    if (e.type === 'expense') existing.dayExpense += Math.abs(e.delta);
    else existing.dayIncome += e.delta;
    byDate.set(label, existing);
  });

  const data = Array.from(byDate.entries()).map(([date, v]) => ({ date, ...v }));

  if (data.length === 0) {
    return (
      <div className="rounded-2xl p-6 text-center text-sm" style={{ backgroundColor: 'var(--ink2)', color: 'var(--muted)', border: '1px solid rgba(255,255,255,.06)' }}>
        Add a transaction to see your balance trend 📈
      </div>
    );
  }

  function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload || !payload.length) return null;
    const point = payload[0].payload;
    return (
      <div style={{ backgroundColor: '#1e1c3f', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
        <p style={{ color: '#f7f4ff', marginBottom: 4, fontWeight: 700 }}>{label}</p>
        <p style={{ color: '#C4FF3D' }}>Balance: ₹{point.balance}</p>
        {point.dayExpense > 0 && <p style={{ color: '#FF3D8A' }}>Spent: -₹{point.dayExpense}</p>}
        {point.dayIncome > 0 && <p style={{ color: '#2f9e44' }}>Added: +₹{point.dayIncome}</p>}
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
          <Tooltip content={<CustomTooltip />} />
          <Area
           type="monotone"
           dataKey="balance"
           stroke="#C4FF3D"
           strokeWidth={2}
           fill="url(#balanceFill)"
           dot={{ r: 4, fill: '#C4FF3D', stroke: '#14132b', strokeWidth: 2 }}
           activeDot={{ r: 6, fill: '#C4FF3D', stroke: '#fff', strokeWidth: 2 }}
            />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}