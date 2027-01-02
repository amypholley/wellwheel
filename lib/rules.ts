// My rules: small personal rules checked off on Today and shown kindly on Progress.
// Stored in the person's own "rules" tool row: { list, log: { 'YYYY-MM-DD': [ruleId, ...] } }.
import type { PillarId } from './data';

export type RuleFreq = 'daily' | 'alt' | 'week' | 'days';
export type Rule = { id: string; title: string; freq: RuleFreq; n?: number; days?: number[]; pillars: PillarId[]; preset?: 'exercise' | 'water' | 'phone' | 'clean'; amt?: number; unit?: string; note?: string; created: string };
export type RulesData = { list?: Rule[]; log?: Record<string, string[]> };

export const PRESETS: { id: NonNullable<Rule['preset']>; title: string; note: string; freq: RuleFreq; pillars: PillarId[] }[] = [
  { id: 'exercise', title: 'Exercise at least every other day', note: '5 minutes counts.', freq: 'alt', pillars: ['physical'] },
  { id: 'water', title: 'Reach my water goal', note: 'You set the amount.', freq: 'daily', pillars: ['physical'] },
  { id: 'phone', title: '5 minutes away from my phone', note: 'Every day.', freq: 'daily', pillars: ['mental'] },
  { id: 'clean', title: '5–10 minutes of cleaning', note: 'Every day.', freq: 'daily', pillars: ['environmental'] },
];

const pk = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const dk = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const shift = (k: string, n: number) => { const d = pk(k); d.setDate(d.getDate() + n); return dk(d); };
export const done = (data: RulesData, id: string, day: string) => (data.log?.[day] || []).includes(id);

// The Sunday-to-Saturday week containing `day` (same weeks as the rest of the app)
const weekOf = (day: string) => { const d = pk(day); const back = d.getDay(); return Array.from({ length: 7 }, (_, i) => shift(day, i - back)); };
export const weekCount = (data: RulesData, r: Rule, day: string) => weekOf(day).filter((k) => k <= day && done(data, r.id, k)).length;

// How a rule stands on a given day
//  due: part of today's list · rest: optional today (kept yesterday / enough this week) · off: not scheduled today
export function status(data: RulesData, r: Rule, day: string): 'due' | 'rest' | 'off' {
  if (r.freq === 'days') return (r.days || []).includes(pk(day).getDay()) ? 'due' : 'off';
  if (r.freq === 'alt') return done(data, r.id, shift(day, -1)) && !done(data, r.id, day) ? 'rest' : 'due';
  if (r.freq === 'week') { const c = weekCount(data, r, day) - (done(data, r.id, day) ? 1 : 0); return c >= (r.n || 1) ? 'rest' : 'due'; }
  return 'due';
}

// Turn a day on or off for a rule; keeps about 400 days of history
export function toggle(data: RulesData, id: string, day: string, on: boolean): RulesData {
  const log = { ...(data.log || {}) };
  const cur = new Set(log[day] || []); on ? cur.add(id) : cur.delete(id);
  if (cur.size) log[day] = [...cur]; else delete log[day];
  const cutoff = shift(day, -400); Object.keys(log).forEach((k) => { if (k < cutoff) delete log[k]; });
  return { ...data, log };
}

// The last 28 days for a rule: kept, open (scheduled but not checked) or off (not scheduled)
export function history(data: RulesData, r: Rule, todayKey: string) {
  const days = Array.from({ length: 28 }, (_, i) => shift(todayKey, i - 27)).filter((k) => k >= (r.created || '0000'));
  return days.map((k) => ({ k, s: done(data, r.id, k) ? 'kept' : status(data, r, k) !== 'due' ? 'off' : 'open' } as const));
}
