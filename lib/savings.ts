// Savings goals (free), payment plans (Plus) and the high-yield savings estimate (Plus).
// Everything is stored in the person's own "savings" tool row.
import { paydaysBetween } from './spending';

export type Freq = 'weekly' | 'biweekly' | 'twice' | 'monthly';
export type SavingsGoal = { id: string; name: string; amount: number; date: string; saved: number; created: string; apy?: number };
export type Payment = { id: string; date: string; amt: number; paid?: boolean };
export type PayPlan = { id: string; name: string; total: number; deposit: number; due: string; payments: Payment[]; created: string };
export type SavingsData = { goals?: SavingsGoal[]; plans?: PayPlan[]; freq?: Freq };

export const PER_YEAR: Record<Freq, number> = { weekly: 52, biweekly: 26, twice: 24, monthly: 12 };
const DAY = 864e5;
const pk = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const dk = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The pay schedule from the Budget, if one is entered there
export function budgetFreq(tools: Record<string, any>): Freq | null {
  const pays: any[] = Array.isArray(tools.monthly?.pays) && tools.monthly.pays.length ? tools.monthly.pays : tools.monthly?.pay ? [tools.monthly.pay] : [];
  const f = pays.find((p) => p?.freq && (p.next || p.d1))?.freq;
  return f && f in PER_YEAR ? f : null;
}

// How many paychecks from today up to and including the date.
// Uses the real paydays from the Budget when there are any, otherwise the chosen schedule.
export function paychecksUntil(tools: Record<string, any>, freq: Freq, date: string, todayKey: string): number {
  if (!date || date < todayKey) return 0;
  if (budgetFreq(tools)) { const n = paydaysBetween(tools, todayKey, date).size; if (n) return n; }
  const days = (+pk(date) - +pk(todayKey)) / DAY + 1;
  return Math.max(1, Math.floor((days / 365.25) * PER_YEAR[freq]));
}

// Per-paycheck amount to reach `amount` starting from `saved`, with an optional yearly rate (APY, %)
export function perPaycheck(amount: number, saved: number, n: number, freq: Freq, apy = 0) {
  const left = Math.max(0, amount - saved);
  if (!left) return { per: 0, interest: 0 };
  if (n <= 0) return { per: left, interest: 0 };
  if (!apy || apy <= 0) return { per: left / n, interest: 0 };
  const r = Math.pow(1 + apy / 100, 1 / PER_YEAR[freq]) - 1, g = Math.pow(1 + r, n);
  const per = Math.max(0, ((amount - saved * g) * r) / (g - 1));
  return { per, interest: Math.max(0, amount - saved - per * n) };
}

export const planPaid = (p: PayPlan) => p.deposit + p.payments.filter((x) => x.paid).reduce((a, x) => a + x.amt, 0);
export const planLeft = (p: PayPlan) => Math.max(0, p.total - planPaid(p));
export const nextPayment = (p: PayPlan) => [...p.payments].filter((x) => !x.paid).sort((a, b) => a.date.localeCompare(b.date))[0];
export const planEnd = (p: PayPlan) => p.due || [...p.payments].map((x) => x.date).sort().pop() || '';

// Split what's left into n payments, every month / 2 weeks / week, from a start date
export function splitPayments(left: number, n: number, every: 'month' | '2weeks' | 'week', start: string, mkId: () => string): Payment[] {
  n = Math.max(1, Math.min(120, Math.round(n)));
  const cents = Math.round(left * 100), base = Math.floor(cents / n), extra = cents - base * n;
  const s = pk(start), day = s.getDate();
  return Array.from({ length: n }, (_, i) => {
    let d: Date;
    if (every === 'month') { d = new Date(s.getFullYear(), s.getMonth() + i, 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
    else d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + i * (every === 'week' ? 7 : 14));
    return { id: mkId(), date: dk(d), amt: (base + (i === n - 1 ? extra : 0)) / 100 };
  });
}
