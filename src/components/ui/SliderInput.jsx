import { useEffect, useState } from 'react';
import { clampPositive } from '../../lib/format';

function SliderInput({
  label,
  value,
  onChange,
  min,
  max,
  step,
  hint,
  tooltip,
  suffix = ''
}) {
  const [draftValue, setDraftValue] = useState(String(value ?? ''));

  useEffect(() => {
    setDraftValue(String(value ?? ''));
  }, [value]);

  const handleChange = (nextValue) => {
    onChange(clampPositive(nextValue));
  };

  const normalizeDraft = (raw) => {
    const cleaned = String(raw).replace(/[^\d.]/g, '');
    if (!cleaned) {
      return '';
    }

    const [whole = '', decimal = ''] = cleaned.split('.');
    const normalizedWhole = whole.replace(/^0+(?=\d)/, '');
    return decimal ? `${normalizedWhole || '0'}.${decimal.slice(0, 2)}` : normalizedWhole || '0';
  };

  const commitDraft = () => {
    const normalized = normalizeDraft(draftValue);
    if (normalized === '') {
      setDraftValue(String(value ?? 0));
      return;
    }

    const parsed = Number(normalized);
    handleChange(parsed);
    setDraftValue(String(parsed));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-sm font-semibold text-slate-800" title={tooltip}>
          {label}
        </label>
        <span className="text-xs text-slate-500">{hint}</span>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-3">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          className="h-2 w-full cursor-pointer rounded-full bg-white/20"
        />
        <div className="flex items-center rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm">
          <input
            type="text"
            inputMode="decimal"
            value={draftValue}
            min={0}
            onChange={(e) => setDraftValue(normalizeDraft(e.target.value))}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            className="w-24 bg-transparent text-right text-slate-900 outline-none placeholder:text-slate-400"
          />
          {suffix && <span className="ml-1 text-xs text-slate-500">{suffix}</span>}
        </div>
      </div>
    </div>
  );
}

export default SliderInput;
