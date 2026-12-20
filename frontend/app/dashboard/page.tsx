'use client';

import {
  Plus,
  TrendingDown,
  TrendingUp,
  Target,
  ArrowRight,
  Pencil,
  X,
  Utensils,
  Bus,
  ShoppingBag,
  PartyPopper,
  Smartphone,
  Receipt,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  getExpenses,
  getIncome,
  getGoal,
  logout,
  addExpense,
  addIncome,
  updateGoal,
  addToGoal,
  updateExpense,
  deleteExpense,
  updateIncome,
  deleteIncome,
} from '../lib/api';

type Expense = { id: number; amount: number; category: string; note?: string; date: string };
type Income = { id: number; amount: number; note?: string; date: string };
type Goal = { name: string; target: number; saved: number };

const CATEGORIES = ['food', 'travel', 'shopping', 'fun', 'subscriptions', 'other'];

const CATEGORY_ICON: Record<string, LucideIcon> = {
  food: Utensils,
  travel: Bus,
  shopping: ShoppingBag,
  fun: PartyPopper,
  subscriptions: Smartphone,
  other: Receipt,
};

function CategoryIcon({ category, size = 16 }: { category: string; size?: number }) {
  const Icon = CATEGORY_ICON[category] || Receipt;
  return <Icon size={size} />;
}

const STATES = [
  { min: 66, label: 'THRIVING', face: '😎', color: '#34d399', msg: 'Paisa bach raha hai — full boss mode!' },
  { min: 33, label: 'MANAGING', face: '🙂', color: '#fbbf24', msg: 'Sab control mein hai. Thoda careful raho.' },
  { min: 10, label: 'STRUGGLING', face: '😬', color: '#f87171', msg: 'Uh oh... chai budget bhi khatam hone wala hai.' },
  { min: -9999, label: 'BROKE', face: '💀', color: '#f87171', msg: 'Maggi mode activated. Ghar call karo. 📞' },
];

function getState(pct: number) {
  return STATES.find((s) => pct >= s.min)!;
}

const RING_CIRC = 2 * Math.PI * 68;

type ModalState =
  | { type: 'expense' }
  | { type: 'income' }
  | { type: 'editGoal' }
  | { type: 'addGoal' }
  | { type: 'editExpense'; expense: Expense }
  | { type: 'editIncome'; income: Income }
  | null;

export default function DashboardPage() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeModal, setActiveModal] = useState<ModalState>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadData() {
    try {
      const [expensesData, incomeData, goalData] = await Promise.all([
        getExpenses(),
        getIncome(),
        getGoal(),
      ]);
      setExpenses(expensesData);
      setIncome(incomeData);
      setGoal(goalData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    loadData();
  }, [router]);

  function handleLogout() {
    logout();
    router.push('/login');
  }

  async function handleDeleteExpense(id: number) {
    if (!confirm('Delete this expense?')) return;
    setDeletingId(`expense-${id}`);
    try {
      await deleteExpense(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete expense');
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeleteIncome(id: number) {
    if (!confirm('Delete this income entry?')) return;
    setDeletingId(`income-${id}`);
    try {
      await deleteIncome(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete income');
    } finally {
      setDeletingId(null);
    }
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
  const balance = totalIncome - totalExpenses;

  const pct =
    totalIncome > 0
      ? Math.max(0, Math.min(100, (balance / totalIncome) * 100))
      : totalExpenses > 0
      ? 0
      : 100;
  const state = getState(pct);
  const ringOffset = RING_CIRC - (RING_CIRC * pct) / 100;

  const recentActivity = [
    ...expenses.map((e) => ({ ...e, type: 'expense' as const })),
    ...income.map((i) => ({ ...i, type: 'income' as const })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10);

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
          'radial-gradient(circle at 15% 10%, rgba(99,102,241,.12), transparent 40%), radial-gradient(circle at 85% 85%, rgba(248,113,113,.08), transparent 45%)',
      }}
    >
      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-xl" style={{ color: 'var(--paper)' }}>
              KharchaBook
            </h1>
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
              Your money, your drama.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs rounded-full px-4 py-2 transition-colors"
            style={{ border: '1px solid rgba(255,255,255,.15)', color: 'var(--muted)' }}
          >
            logout
          </button>
        </div>

        {error && (
          <p
            className="text-sm mb-6 rounded-md px-4 py-2"
            style={{ color: 'var(--pink)', background: 'rgba(248,113,113,.1)', border: '1px solid rgba(248,113,113,.3)' }}
          >
            {error}
          </p>
        )}

        {/* Mood gauge hero */}
        <TiltCard
          className="rounded-3xl p-6 text-center mb-6"
          style={{ backgroundColor: 'var(--ink2)', border: '1px solid rgba(255,255,255,.06)' }}
        >
          <div className="relative w-47.5 h-47.5 mx-auto">
            <svg viewBox="0 0 160 160" className="w-full h-full" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="14" />
              <circle
                cx="80"
                cy="80"
                r="68"
                fill="none"
                stroke={state.color}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={RING_CIRC}
                strokeDashoffset={ringOffset}
                style={{ transition: 'stroke-dashoffset .6s ease, stroke .4s' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.div className="text-4xl">
                <motion.span
                  animate={{ y: [0, -6, 0], rotate: [0, -6, 6, 0] }}
                  transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' }}
                  style={{ display: 'inline-block' }}
                >
                  {state.face}
                </motion.span>
              </motion.div>
              <div className="text-xs tracking-widest font-bold mt-1" style={{ color: state.color }}>
                {state.label}
              </div>
            </div>
          </div>
          <p className="font-mono-kk text-3xl mt-4" style={{ color: 'var(--paper)' }}>
            ₹{balance.toFixed(0)}
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
            of ₹{totalIncome.toFixed(0)} earned this cycle
          </p>
          <p className="text-xs italic mt-2" style={{ color: 'var(--muted)' }}>
            {state.msg}
          </p>
        </TiltCard>

        {/* Insights link */}
        <button onClick={() => router.push('/insights')} className="w-full text-left mb-6">
          <div
            className="rounded-2xl p-4 flex items-center justify-between"
            style={{ backgroundColor: 'var(--ink2)', border: '1px solid rgba(255,255,255,.06)' }}
          >
            <span className="text-sm flex items-center gap-2" style={{ color: 'var(--paper)' }}>
              <TrendingUp size={16} /> View balance insights
            </span>
            <ArrowRight size={16} style={{ color: 'var(--muted)' }} />
          </div>
        </button>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={() => setActiveModal({ type: 'expense' })}
            className="rounded-2xl py-3 text-sm font-bold flex items-center justify-center gap-2"
            style={{ backgroundColor: 'var(--pink)', color: '#fff' }}
          >
            <TrendingDown size={16} /> Add Expense
          </button>
          <button
            onClick={() => setActiveModal({ type: 'income' })}
            className="rounded-2xl py-3 text-sm font-bold flex items-center justify-center gap-2"
            style={{ backgroundColor: 'var(--lime)', color: 'var(--ink)' }}
          >
            <Plus size={16} /> Add Pocket Money
          </button>
        </div>

        {/* Goal card */}
        {goal && (
          <TiltCard
            className="rounded-2xl p-5 mb-6"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,.14), rgba(52,211,153,.10))',
              border: '1px solid rgba(99,102,241,.3)',
            }}
          >
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="flex items-center gap-2">
                <Target size={16} /> Goal: <b>{goal.name}</b>
              </span>
              <span className="font-mono-kk">
                {goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0}%
              </span>
            </div>
            <div className="h-2.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,.08)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${goal.target > 0 ? Math.min(100, (goal.saved / goal.target) * 100) : 0}%`,
                  backgroundColor: 'var(--lime)',
                }}
              />
            </div>
            <div className="flex items-center justify-between mt-3">
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                ₹{goal.saved.toFixed(0)} of ₹{goal.target.toFixed(0)}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveModal({ type: 'editGoal' })}
                  className="text-xs rounded-full px-3 py-1.5"
                  style={{ backgroundColor: 'rgba(255,255,255,.1)', color: 'var(--paper)' }}
                >
                  edit
                </button>
                <button
                  onClick={() => setActiveModal({ type: 'addGoal' })}
                  className="text-xs rounded-full px-3 py-1.5 font-bold"
                  style={{ backgroundColor: 'rgba(255,255,255,.1)', color: 'var(--paper)' }}
                >
                  + add
                </button>
              </div>
            </div>
          </TiltCard>
        )}

        {/* Receipt-style recent activity */}
        <p className="text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>
          Recent activity
        </p>
        <div
          className="font-mono-kk rounded-2xl px-5 pt-4 pb-1"
          style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
        >
          {recentActivity.length === 0 && (
            <p className="text-center py-6 text-sm" style={{ color: '#8b87ab' }}>
              No transactions yet — add your first chai expense ☕
            </p>
          )}
          {recentActivity.map((tx) => {
            const rowKey = `${tx.type}-${tx.id}`;
            const isDeleting = deletingId === rowKey;

            if (tx.type === 'income') {
              return (
                <div
                  key={rowKey}
                  className="group flex items-center justify-between py-2 text-sm"
                  style={{ borderBottom: '1px dashed rgba(20,19,43,.2)', opacity: isDeleting ? 0.4 : 1 }}
                >
                  <div className="flex items-center gap-2">
                    <Plus size={16} />
                    <div>
                      Pocket money
                      {tx.note && (
                        <div className="text-[11px]" style={{ color: '#6a678f' }}>
                          {tx.note}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span style={{ color: '#2f9e44' }}>+₹{tx.amount.toFixed(0)}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setActiveModal({ type: 'editIncome', income: tx })}
                        className="px-1.5 py-0.5 rounded"
                        style={{ color: '#6a678f' }}
                        title="Edit"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteIncome(tx.id)}
                        disabled={isDeleting}
                        className="px-1.5 py-0.5 rounded"
                        style={{ color: 'var(--pink)' }}
                        title="Delete"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={rowKey}
                className="group flex items-center justify-between py-2 text-sm"
                style={{ borderBottom: '1px dashed rgba(20,19,43,.2)', opacity: isDeleting ? 0.4 : 1 }}
              >
                <div className="flex items-center gap-2">
                  <CategoryIcon category={tx.category} />
                  <div>
                    {tx.category}
                    {tx.note && (
                      <div className="text-[11px]" style={{ color: '#6a678f' }}>
                        {tx.note}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span style={{ color: 'var(--pink)' }}>-₹{tx.amount.toFixed(0)}</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setActiveModal({ type: 'editExpense', expense: tx })}
                      className="px-1.5 py-0.5 rounded"
                      style={{ color: '#6a678f' }}
                      title="Edit"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => handleDeleteExpense(tx.id)}
                      disabled={isDeleting}
                      className="px-1.5 py-0.5 rounded"
                      style={{ color: 'var(--pink)' }}
                      title="Delete"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modals */}
      {activeModal?.type === 'expense' && (
        <ExpenseModal onClose={() => setActiveModal(null)} onSaved={loadData} />
      )}
      {activeModal?.type === 'income' && (
        <IncomeModal onClose={() => setActiveModal(null)} onSaved={loadData} />
      )}
      {activeModal?.type === 'editExpense' && (
        <ExpenseModal
          onClose={() => setActiveModal(null)}
          onSaved={loadData}
          existing={activeModal.expense}
        />
      )}
      {activeModal?.type === 'editIncome' && (
        <IncomeModal
          onClose={() => setActiveModal(null)}
          onSaved={loadData}
          existing={activeModal.income}
        />
      )}
      {activeModal?.type === 'editGoal' && goal && (
        <EditGoalModal goal={goal} onClose={() => setActiveModal(null)} onSaved={loadData} />
      )}
      {activeModal?.type === 'addGoal' && goal && (
        <AddToGoalModal onClose={() => setActiveModal(null)} onSaved={loadData} />
      )}
    </main>
  );
}

function TiltCard({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const { clientX, clientY } = e;
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = outer.getBoundingClientRect();
      const px = (clientX - rect.left) / rect.width - 0.5;
      const py = (clientY - rect.top) / rect.height - 0.5;
      inner.style.transform = `perspective(800px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
    });
  }

  function handleMouseLeave() {
    if (frame.current) cancelAnimationFrame(frame.current);
    if (innerRef.current) innerRef.current.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
  }

  return (
    <div ref={outerRef} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <div
        ref={innerRef}
        className={className}
        style={{
          ...style,
          transition: 'transform .2s ease-out',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  );
}

function ModalShell({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div
        className="rounded-2xl p-6 w-full max-w-sm"
        style={{ backgroundColor: 'var(--ink2)', border: '1px solid rgba(255,255,255,.08)' }}
      >
        <h3 className="font-display text-base mb-4" style={{ color: 'var(--paper)' }}>
          {title}
        </h3>
        {children}
        <button onClick={onClose} className="mt-2 w-full text-sm py-2" style={{ color: 'var(--muted)' }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  backgroundColor: 'rgba(0,0,0,.25)',
  border: '1.5px solid rgba(255,255,255,.15)',
  color: 'var(--paper)',
};

function ExpenseModal({
  onClose,
  onSaved,
  existing,
}: {
  onClose: () => void;
  onSaved: () => void;
  existing?: Expense;
}) {
  const isEdit = !!existing;
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [category, setCategory] = useState(existing?.category || CATEGORIES[0]);
  const [note, setNote] = useState(existing?.note || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    setSubmitting(true);
    try {
      if (isEdit && existing) {
        await updateExpense(existing.id, parsedAmount, category, note || undefined);
      } else {
        await addExpense(parsedAmount, category, note || undefined);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save expense');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell title={isEdit ? 'Edit Expense' : 'Add Expense'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Amount (₹)
          </label>
          <input
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(Math.max(0, Number(e.target.value)).toString())}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={inputStyle}
            placeholder="e.g. 60"
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Category
          </label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCategory(c)}
                className="rounded-lg py-2 text-[11px] text-center"
                style={{
                  backgroundColor: category === c ? 'rgba(52,211,153,.12)' : 'rgba(255,255,255,.05)',
                  border: category === c ? '1.5px solid var(--lime)' : '1.5px solid transparent',
                  color: category === c ? 'var(--paper)' : 'var(--muted)',
                }}
              >
                <div className="flex justify-center mb-1">
                  <CategoryIcon category={c} size={18} />
                </div>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Note (optional)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={inputStyle}
            placeholder="e.g. maggi + chai"
          />
        </div>
        {error && (
          <p className="text-xs" style={{ color: 'var(--pink)' }}>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md py-2 text-sm font-bold disabled:opacity-50"
          style={{ backgroundColor: 'var(--pink)', color: '#fff' }}
        >
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Expense'}
        </button>
      </form>
    </ModalShell>
  );
}

function IncomeModal({
  onClose,
  onSaved,
  existing,
}: {
  onClose: () => void;
  onSaved: () => void;
  existing?: Income;
}) {
  const isEdit = !!existing;
  const [amount, setAmount] = useState(existing ? String(existing.amount) : '');
  const [note, setNote] = useState(existing?.note || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    setSubmitting(true);
    try {
      if (isEdit && existing) {
        await updateIncome(existing.id, parsedAmount, note || undefined);
      } else {
        await addIncome(parsedAmount, note || undefined);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save income');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell title={isEdit ? 'Edit Income' : 'Add Pocket Money'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Amount (₹)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={inputStyle}
            placeholder="e.g. 1000"
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Note (optional)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={inputStyle}
            placeholder="e.g. from mom"
          />
        </div>
        {error && (
          <p className="text-xs" style={{ color: 'var(--pink)' }}>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md py-2 text-sm font-bold disabled:opacity-50"
          style={{ backgroundColor: 'var(--lime)', color: 'var(--ink)' }}
        >
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Income'}
        </button>
      </form>
    </ModalShell>
  );
}

function EditGoalModal({ goal, onClose, onSaved }: { goal: Goal; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(goal.name);
  const [target, setTarget] = useState(String(goal.target));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const parsedTarget = parseFloat(target);
    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      setError('Enter a valid target amount.');
      return;
    }
    setSubmitting(true);
    try {
      await updateGoal(name || undefined, parsedTarget);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update goal');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell title="Edit Goal" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Goal name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={inputStyle}
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Target (₹)
          </label>
          <input
            type="number"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={inputStyle}
          />
        </div>
        {error && (
          <p className="text-xs" style={{ color: 'var(--pink)' }}>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md py-2 text-sm font-bold disabled:opacity-50"
          style={{ backgroundColor: 'var(--paper)', color: 'var(--ink)' }}
        >
          {submitting ? 'Saving...' : 'Save Goal'}
        </button>
      </form>
    </ModalShell>
  );
}

function AddToGoalModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Enter a valid amount.');
      return;
    }
    setSubmitting(true);
    try {
      await addToGoal(parsedAmount);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add to goal');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell title="Add to Goal" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-xs block mb-1" style={{ color: 'var(--muted)' }}>
            Amount (₹)
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-md px-3 py-2 text-sm"
            style={inputStyle}
            placeholder="e.g. 200"
            autoFocus
          />
        </div>
        {error && (
          <p className="text-xs" style={{ color: 'var(--pink)' }}>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md py-2 text-sm font-bold disabled:opacity-50"
          style={{ backgroundColor: 'var(--lime)', color: 'var(--ink)' }}
        >
          {submitting ? 'Adding...' : 'Add to Goal'}
        </button>
      </form>
    </ModalShell>
  );
}