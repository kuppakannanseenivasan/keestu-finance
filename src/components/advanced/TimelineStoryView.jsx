import { formatCurrency } from '../../lib/format';

function pickMilestones(points = []) {
  if (!points.length) {
    return [];
  }

  const last = points[points.length - 1] || { label: 'End', value: 0 };
  const unique = [];

  const pushUnique = (item) => {
    const key = `${item.label}-${Math.round(item.value)}`;
    if (!unique.some((entry) => `${entry.label}-${Math.round(entry.value)}` === key)) {
      unique.push(item);
    }
  };

  pushUnique({
    stage: 'Start',
    label: points[0]?.label || 'Now',
    value: points[0]?.value || 0
  });

  pushUnique({
    stage: 'Middle',
    label: points[Math.floor(points.length / 2)]?.label || last.label,
    value: points[Math.floor(points.length / 2)]?.value || last.value
  });

  pushUnique({
    stage: 'Target',
    label: last.label,
    value: last.value
  });

  return unique;
}

function TimelineStoryView({ points, title = 'Progress Checkpoints' }) {
  const milestones = pickMilestones(points);

  if (milestones.length < 2) {
    return null;
  }

  return (
    <section className="space-y-2 rounded-2xl border border-slate-200 bg-white/90 p-3">
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      <div className={`grid gap-2 ${milestones.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        {milestones.map((item) => (
          <div key={`${item.stage}-${item.label}`} className="rounded-xl border border-slate-200 bg-blue-50 p-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">
              {item.stage}
            </p>
            <p className="mt-1 text-xs text-slate-600">{item.label}</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">{formatCurrency(item.value)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TimelineStoryView;
