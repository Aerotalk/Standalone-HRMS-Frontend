export const DEFAULT_CURRENCY = 'INR';
export const CURRENCY_SYMBOL = '₹';

/**
 * Formats a numeric value in Indian Rupees (INR / ₹) consistently across Payroll,
 * Expense Claims, Advances, and Reports.
 */
export function formatCurrency(
  amount: number | string | null | undefined,
  options?: string | { minimumFractionDigits?: number; maximumFractionDigits?: number; currency?: string }
): string {
  const numeric = typeof amount === 'string' ? parseFloat(amount) : Number(amount ?? 0);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  const opts = typeof options === 'string' ? { currency: options } : options;
  const currency = opts?.currency || DEFAULT_CURRENCY;

  if (currency.toUpperCase() === 'INR') {
    return `${CURRENCY_SYMBOL}${safeValue.toLocaleString('en-IN', {
      minimumFractionDigits: opts?.minimumFractionDigits ?? 0,
      maximumFractionDigits: opts?.maximumFractionDigits ?? 2,
    })}`;
  }

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: opts?.minimumFractionDigits ?? 0,
      maximumFractionDigits: opts?.maximumFractionDigits ?? 2,
    }).format(safeValue);
  } catch {
    return `${CURRENCY_SYMBOL}${safeValue.toLocaleString('en-IN')}`;
  }
}
