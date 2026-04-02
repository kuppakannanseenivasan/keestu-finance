function StatCard({ label, value, accent = 'bg-brand-500' }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-4">
      <div className="mb-2 flex items-center gap-2">
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${accent}`} />
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
      </div>
      <p className="text-xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default StatCard;
