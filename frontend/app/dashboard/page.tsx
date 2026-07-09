'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getExpenses, getIncome, getGoal, logout } from '../lib/api';

type Expense = { id: number; amount: number; category: string; note?: string; date: string };
type Income = { id: number; amount: number; note?: string; date: string };
type Goal = { name: string; target: number; saved: number };

export default function DashboardPage() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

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

    loadData();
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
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

        {/* Goal */}
        {goal && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 mb-8">
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium">{goal.name}</p>
              <p className="text-sm text-zinc-400">
                ₹{goal.saved.toFixed(2)} / ₹{goal.target.toFixed(2)}
              </p>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-2">
              <div
                className="bg-emerald-500 h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min((goal.saved / goal.target) * 100, 100)}%`,
                }}
              />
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
    </main>
  );
}