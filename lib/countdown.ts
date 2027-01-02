// Countdowns ("6 days to vacation") shown at the top of the app. Stored in the person's own "countdown" tool row.
import type { PayPlan, SavingsData, SavingsGoal } from './savings';
import { planEnd, planLeft } from './savings';

export type Countdown = { id: string; name: string; date: string; link?: { kind: 'goal' | 'plan'; id: string } };
export type CountdownData = { list?: Countdown[]; show?: string; off?: boolean };

const pk = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const daysUntil = (date: string, todayKey: string) => Math.round((+pk(date) - +pk(todayKey)) / 864e5);

// What a countdown links to, if it still exists
export function linked(c: Countdown, sv: SavingsData): { goal?: SavingsGoal; plan?: PayPlan } {
  if (c.link?.kind === 'goal') { const goal = (sv.goals || []).find((g) => g.id === c.link!.id); return goal ? { goal } : {}; }
  if (c.link?.kind === 'plan') { const plan = (sv.plans || []).find((p) => p.id === c.link!.id); return plan ? { plan } : {}; }
  return {};
}
// A linked countdown follows its goal's or plan's date
export function dateOf(c: Countdown, sv: SavingsData): string {
  const { goal, plan } = linked(c, sv);
  return (goal?.date || (plan && planEnd(plan)) || c.date || '');
}
// Money still to go on the linked goal or plan
export function toGo(c: Countdown, sv: SavingsData): { kind: 'goal' | 'plan'; amt: number } | null {
  const { goal, plan } = linked(c, sv);
  if (goal) { const a = Math.max(0, goal.amount - goal.saved); return a ? { kind: 'goal', amt: a } : null; }
  if (plan) { const a = planLeft(plan); return a ? { kind: 'plan', amt: a } : null; }
  return null;
}

// The countdown to show at the top: the chosen one while it's upcoming, otherwise the nearest upcoming one
export function shown(data: CountdownData, sv: SavingsData, todayKey: string): Countdown | null {
  if (data.off) return null;
  const up = (data.list || []).filter((c) => { const d = dateOf(c, sv); return d && d >= todayKey; });
  if (!up.length) return null;
  const pick = data.show && up.find((c) => c.id === data.show);
  return pick || [...up].sort((a, b) => dateOf(a, sv).localeCompare(dateOf(b, sv)))[0];
}
