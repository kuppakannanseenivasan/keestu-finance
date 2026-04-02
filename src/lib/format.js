export const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

export function formatCurrency(value) {
  if (!Number.isFinite(value)) {
    return '₹0';
  }
  return INR.format(Math.max(0, value));
}

export function clampPositive(value, fallback = 0) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return fallback;
  }
  return Math.max(0, numeric);
}

export function formatPercent(value) {
  return `${Number(value).toFixed(2)}%`;
}
