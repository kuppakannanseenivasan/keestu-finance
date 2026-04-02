import { useMemo, useState } from 'react';
import { formatCurrency } from '../../lib/format';
import { useLocalStorage } from '../../hooks/useLocalStorage';

function GoalTracker({ scope = 'global', currentValue = 0, defaultName = 'My Goal' }) {
  const [goals, setGoals] = useLocalStorage(`finance-goals-${scope}`, []);
  const [name, setName] = useState(defaultName);
  const [target, setTarget] = useState(1000000);

  const enrichedGoals = useMemo(
    () =>
      goals.map((goal) => {
        const progress = Math.max(0, Math.min(100, (currentValue / Math.max(1, goal.target)) * 100));
        return { ...goal, progress };
      }),
    [goals, currentValue]
  );

  const onSave = () => {
    if (!target || target <= 0) {
      return;
    }

    setGoals((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: name.trim() || defaultName,
        target: Number(target)
      }
    ]);
  };

  const onDelete = (id) => setGoals((prev) => prev.filter((goal) => goal.id !== id));

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white/90 p-4">
      <h3 className="text-sm font-semibold text-slate-900">Goal Tracker (saved locally)</h3>
      <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Goal name"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
        />
        <input
          type="number"
          min={1}
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
          placeholder="Target amount"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none"
        />
        <button
          type="button"
          onClick={onSave}
          className="rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white"
        >
          Save Goal
        </button>
      </div>

      <div className="space-y-2">
        {enrichedGoals.length === 0 && <p className="text-xs text-slate-600">No saved goals yet.</p>}
        {enrichedGoals.map((goal) => (
          <div key={goal.id} className="rounded-xl border border-slate-200 bg-blue-50 p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">{goal.name}</p>
                <p className="text-xs text-slate-600">
                  Target: {formatCurrency(goal.target)} | Progress: {goal.progress.toFixed(1)}%
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDelete(goal.id)}
                className="rounded-lg border border-blue-200 px-2 py-1 text-xs text-blue-700"
              >
                Remove
              </button>
            </div>
            <div className="mt-2 h-2 rounded-full bg-violet-100">
              <div
                className="h-2 rounded-full bg-brand-600 transition-all"
                style={{ width: `${goal.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default GoalTracker;
