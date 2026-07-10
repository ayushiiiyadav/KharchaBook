'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getExpenses,
  getIncome,
  getGoal,
  logout,
  addExpense,
  addIncome,
  updateGoal,
  addToGoal,
} from '../lib/api';

type Expense = { id: number; amount: number; category: string; note?: string; date: string };
type Income = { id: number; amount: number; note?: string; date: string };
type Goal = { name: string; target: number; saved: number };

const CATEGORIES = ['food', 'travel', 'books', 'fun', 'subscriptions', 'other'];

export default function DashboardPage() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // which modal is open, if any
  const [activeModal, setActiveModal] = useState<
    'expense' | 'income' | 'editGoal' | 'addGoal' | null
  >(null);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  function handleLogout() {
    logout();
    router.push('/login');
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncome = income.reduce((sum, i) => sum + i.amount, 0);
  const balance = totalIncome - totalExpenses;

  if (loading) {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p className="text-zinc-400">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold">KharchaBook</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-md px-3 py-1.5 transition-colors"
          >
            Logout
          </button>
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-6 bg-red-950/30 border border-red-900 rounded-md px-4 py-2">
            {error}
          </p>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <p className="text-zinc-400 text-sm mb-1">Balance</p>
            <p className="text-2xl font-semibold">₹{balance.toFixed(2)}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <p className="text-zinc-400 text-sm mb-1">Total Income</p>
            <p className="text-2xl font-semibold text-emerald-400">₹{totalIncome.toFixed(2)}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <p className="text-zinc-400 text-sm mb-1">Total Expenses</p>
            <p className="text-2xl font-semibold text-rose-400">₹{totalExpenses.toFixed(2)}</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <button
            onClick={() => setActiveModal('expense')}
            className="bg-rose-600 hover:bg-rose-500 transition-colors rounded-lg py-3 text-sm font-medium"
          >
            + Add Expense
          </button>
          <button
            onClick={() => setActiveModal('income')}
            className="bg-emerald-600 hover:bg-emerald-500 transition-colors rounded-lg py-3 text-sm font-medium"
          >
            + Add Pocket Money
          </button>
        </div>

        {/* Goal */}
        {goal && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-8">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium">🎯 {goal.name}</p>
              <p className="text-sm text-zinc-400">
                ₹{goal.saved.toFixed(2)} / ₹{goal.target.toFixed(2)}
              </p>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-2 mb-3">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min((goal.saved / goal.target) * 100, 100)}%`,
                }}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveModal('editGoal')}
                className="text-xs text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-md px-3 py-1.5 transition-colors"
              >
                Edit goal
              </button>
              <button
                onClick={() => setActiveModal('addGoal')}
                className="text-xs text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-md px-3 py-1.5 transition-colors"
              >
                + Add to goal
              </button>
            </div>
          </div>
        )}

        {/* Recent expenses + income */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-medium text-zinc-400 mb-3">Recent Expenses</h2>
            <div className="space-y-2">
              {expenses.length === 0 && (
                <p className="text-zinc-600 text-sm">No expenses yet.</p>
              )}
              {expenses.map((e) => (
                <div
                  key={e.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm">{e.category}</p>
                    {e.note && <p className="text-xs text-zinc-500">{e.note}</p>}
                  </div>
                  <p className="text-rose-400 text-sm">-₹{e.amount.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-medium text-zinc-400 mb-3">Recent Income</h2>
            <div className="space-y-2">
              {income.length === 0 && (
                <p className="text-zinc-600 text-sm">No income yet.</p>
              )}
              {income.map((i) => (
                <div
                  key={i.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-3 flex items-center justify-between"
                >
                  <p className="text-sm">{i.note || 'Income'}</p>
                  <p className="text-emerald-400 text-sm">+₹{i.amount.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {activeModal === 'expense' && (
        <ExpenseModal
          onClose={() => setActiveModal(null)}
          onSaved={loadData}
        />
      )}
      {activeModal === 'income' && (
        <IncomeModal
          onClose={() => setActiveModal(null)}
          onSaved={loadData}
        />
      )}
      {activeModal === 'editGoal' && goal && (
        <EditGoalModal
          goal={goal}
          onClose={() => setActiveModal(null)}
          onSaved={loadData}
        />
      )}
      {activeModal === 'addGoal' && goal && (
        <AddToGoalModal
          onClose={() => setActiveModal(null)}
          onSaved={loadData}
        />
      )}
    </main>
  );
}

// ---------- Shared modal shell ----------
function ModalShell({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        {children}
        <button
          onClick={onClose}
          className="mt-2 w-full text-sm text-zinc-400 hover:text-zinc-100 py-2"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

// ---------- Add Expense Modal ----------
function ExpenseModal({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [note, setNote] = useState('');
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
      await addExpense(parsedAmount, category, note || undefined);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell title="Add Expense" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Amount (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
            placeholder="e.g. 60"
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Note (optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
            placeholder="e.g. maggi + chai"
          />
        </div>
        {error && <p className="text-rose-400 text-xs">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-rose-600 hover:bg-rose-500 transition-colors rounded-md py-2 text-sm font-medium disabled:opacity-50"
        >
          {submitting ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </ModalShell>
  );
}

// ---------- Add Income Modal ----------
function IncomeModal({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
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
      await addIncome(parsedAmount, note || undefined);
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add income');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ModalShell title="Add Pocket Money" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Amount (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
            placeholder="e.g. 1000"
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Note (optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
            placeholder="e.g. from mom"
          />
        </div>
        {error && <p className="text-rose-400 text-xs">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-600 hover:bg-emerald-500 transition-colors rounded-md py-2 text-sm font-medium disabled:opacity-50"
        >
          {submitting ? 'Adding...' : 'Add Income'}
        </button>
      </form>
    </ModalShell>
  );
}

// ---------- Edit Goal Modal ----------
function EditGoalModal({
  goal,
  onClose,
  onSaved,
}: {
  goal: Goal;
  onClose: () => void;
  onSaved: () => void;
}) {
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
          <label className="text-xs text-zinc-400 block mb-1">Goal name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Target (₹)</label>
          <input
            type="number"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
          />
        </div>
        {error && <p className="text-rose-400 text-xs">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-zinc-100 text-zinc-900 hover:bg-white transition-colors rounded-md py-2 text-sm font-medium disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Save Goal'}
        </button>
      </form>
    </ModalShell>
  );
}

// ---------- Add To Goal Modal ----------
function AddToGoalModal({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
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
          <label className="text-xs text-zinc-400 block mb-1">Amount (₹)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm"
            placeholder="e.g. 200"
            autoFocus
          />
        </div>
        {error && <p className="text-rose-400 text-xs">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-emerald-600 hover:bg-emerald-500 transition-colors rounded-md py-2 text-sm font-medium disabled:opacity-50"
        >
          {submitting ? 'Adding...' : 'Add to Goal'}
        </button>
      </form>
    </ModalShell>
  );
}