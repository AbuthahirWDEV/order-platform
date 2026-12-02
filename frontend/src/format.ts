const currencyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

export function formatCurrency(amount: number): string {
  return currencyFormat.format(amount);
}

/** Formats an ISO timestamp for display. Falls back to the raw value if it cannot be parsed. */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

/** Short, readable reference for an ID (the first segment of a UUID). */
export function shortId(id: string): string {
  return id.slice(0, 8);
}
