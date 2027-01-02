// Period tracker (optional, off by default). Extra private: stored only in the person's own
// "cycle" row, never shared with a partner, never in emails, notifications, ads or reports.
export type Flow = 'spotting' | 'light' | 'medium' | 'heavy';
export type Period = { id: string; start: string; end?: string };
export type DayLog = { flow?: Flow; sym?: string[]; mood?: string[]; crave?: string[]; note?: string };
export type CycleData = { on?: boolean; compare?: boolean; periods?: Period[]; days?: Record<string, DayLog> };

export const SYMPTOMS = ['Cramps', 'Headache', 'Bloating', 'Back pain', 'Tired', 'Tender chest', 'Acne', 'Nausea', 'Trouble sleeping'];
export const MOODS = ['Calm', 'Happy', 'Sensitive', 'Irritable', 'Anxious', 'Sad', 'Low energy'];
export const CRAVINGS = ['Sweet', 'Salty', 'Chocolate', 'Carbs', 'Savory'];
export const FLOWS: Flow[] = ['spotting', 'light', 'medium', 'heavy'];

const pk = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const dk = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (k: string, n: number) => { const d = pk(k); d.setDate(d.getDate() + n); return dk(d); };
export const between = (a: string, b: string) => Math.round((+pk(b) - +pk(a)) / 864e5);
export const sorted = (c: CycleData) => [...(c.periods || [])].sort((a, b) => a.start.localeCompare(b.start));

// The period happening on `day`, if any (an open period counts for up to 10 days)
export function current(c: CycleData, day: string): Period | null {
  const p = sorted(c).filter((x) => x.start <= day).pop();
  if (!p) return null;
  if (p.end) return day <= p.end ? p : null;
  return between(p.start, day) < 10 ? p : null;
}

// Averages from the last 6 cycles; cycles outside 15–60 days are left out as unusual
export function stats(c: CycleData) {
  const ps = sorted(c);
  const gaps = ps.slice(1).map((p, i) => between(ps[i].start, p.start)).filter((g) => g >= 15 && g <= 60).slice(-6);
  const lens = ps.filter((p) => p.end).map((p) => between(p.start, p.end!) + 1).filter((l) => l >= 1 && l <= 14).slice(-6);
  const avg = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
  const cycle = avg(gaps), length = avg(lens);
  const spread = gaps.length >= 2 ? Math.max(...gaps) - Math.min(...gaps) : null;
  return { cycle, length, spread, count: gaps.length };
}

// Estimated next start: the last start plus the average cycle (needs 2 or more periods)
export function nextStart(c: CycleData, todayKey: string): string | null {
  const ps = sorted(c), s = stats(c);
  if (!s.cycle || !ps.length) return null;
  let next = addDays(ps[ps.length - 1].start, s.cycle);
  while (next < todayKey) next = addDays(next, s.cycle); // skip past estimates if nothing was logged
  return next;
}

// Days "around your period": 5 days before each start through its end (or start + 4)
function aroundDays(c: CycleData, upTo: string) {
  const set = new Set<string>();
  sorted(c).forEach((p) => { const end = p.end || addDays(p.start, 4); for (let d = addDays(p.start, -5); d <= end && d <= upTo; d = addDays(d, 1)) set.add(d); });
  return set;
}

// Gentle comparisons, only with the person's permission and enough data. Never a diagnosis.
export function compare(c: CycleData, tools: Record<string, any>, todayKey: string) {
  const ps = sorted(c);
  if (ps.length < 2) return { ready: false as const };
  const from = addDays(ps[0].start, -5), near = aroundDays(c, todayKey);
  const days: string[] = []; for (let d = from; d <= todayKey; d = addDays(d, 1)) days.push(d);
  const inD = days.filter((d) => near.has(d)), outD = days.filter((d) => !near.has(d));
  const out: { spend?: 'more' | 'less'; mood?: 'lower' | 'higher' } = {};
  // spending, from receipts
  const spent: Record<string, number> = {};
  Object.keys(tools).filter((k) => /^rcpt-\d{4}-\d{2}$/.test(k)).forEach((k) => (tools[k]?.list || []).forEach((r: any) => { if (r.date >= from && r.date <= todayKey) spent[r.date] = (spent[r.date] || 0) + (+r.total || 0); }));
  const nRc = Object.keys(spent).length;
  if (nRc >= 8 && inD.length && outD.length) {
    const a = inD.reduce((s, d) => s + (spent[d] || 0), 0) / inD.length, b = outD.reduce((s, d) => s + (spent[d] || 0), 0) / outD.length;
    if (b > 0 && a >= b * 1.25) out.spend = 'more'; else if (a > 0 && a <= b * 0.8) out.spend = 'less';
  }
  // mood, from the Mood check-ins (1–5)
  const mood = tools.mood || {};
  const score = (d: string) => { const v = mood[d]; const list = Array.isArray(v) ? v : v ? [v] : []; const xs = list.map((e: any) => +e.v).filter((x: number) => x >= 1 && x <= 5); return xs.length ? xs.reduce((s: number, x: number) => s + x, 0) / xs.length : null; };
  const mi = inD.map(score).filter((x): x is number => x != null), mo = outD.map(score).filter((x): x is number => x != null);
  if (mi.length >= 4 && mo.length >= 4) {
    const a = mi.reduce((s, x) => s + x, 0) / mi.length, b = mo.reduce((s, x) => s + x, 0) / mo.length;
    if (a <= b - 0.5) out.mood = 'lower'; else if (a >= b + 0.5) out.mood = 'higher';
  }
  // the symptom and craving logged most often
  const count = (key: 'sym' | 'crave') => { const m: Record<string, number> = {}; Object.values(c.days || {}).forEach((l) => (l[key] || []).forEach((s) => (m[s] = (m[s] || 0) + 1))); const top = Object.entries(m).sort((x, y) => y[1] - x[1])[0]; return top && top[1] >= 2 ? top[0] : null; };
  return { ready: true as const, ...out, sym: count('sym'), crave: count('crave') };
}
