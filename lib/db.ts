// Reads and writes the signed-in person's data in Supabase.
import { supabase } from './supabase';
import { Goal, Gratitude, JournalEntry, State, blankState } from './core';

export type Profile = { id: string; username: string; display_name: string; couple_code: string; seed_examples: boolean; created_at: string };

const goalToRow = (g: Goal) => ({
  id: g.id, pillar: g.pillar, title: g.title, type: g.type, count: g.count, per: g.per, unit: g.unit,
  amt: !!g.amt, step: g.step ?? null, step_label: g.stepLabel ?? null, target: g.target ?? null,
  why: g.why || '', deadline: g.deadline || null, sure: g.sure, example: !!g.example,
  ...(g.coupleId ? { couple_id: g.coupleId } : {}), // only once Phase 4 is set up and the goal is shared
});
const rowToGoal = (r: any): Goal => ({
  id: r.id, pillar: r.pillar, title: r.title, type: r.type, count: Number(r.count ?? 1), per: r.per || 'day', unit: r.unit,
  amt: r.amt, step: r.step == null ? undefined : Number(r.step), stepLabel: r.step_label ?? undefined,
  target: r.target == null ? undefined : Number(r.target), why: r.why || '', deadline: r.deadline || '', sure: r.sure ?? 7, example: r.example,
  coupleId: r.couple_id || null, ownerId: r.owner_id, created: r.created_at ? String(r.created_at).slice(0, 10) : undefined,
});

let currentUserId = '';

// The database only takes tool names in lowercase letters, so these three are stored under a lowercase name.
// (They used to be refused, so "Hide calories", "Hide weight", My foods and custom moods didn't stay saved.)
const STORED: Record<string, string> = { foodSet: 'foodset', foodMine: 'foodmine', moodOwn: 'moodown' };
const APP_NAME: Record<string, string> = Object.fromEntries(Object.entries(STORED).map(([app, db]) => [db, app]));
// Receipt months ('rcpt-2027-01') are stored with their digits written as letters ('rcptcachab')
const D2L = (d: string) => d.replace(/\d/g, (c) => 'abcdefghij'[+c]);
const L2D = (l: string) => l.replace(/[a-j]/g, (c) => String(c.charCodeAt(0) - 97));
const storedName = (tool: string) => { const m = /^rcpt-(\d{4})-(\d{2})$/.exec(tool); return m ? 'rcpt' + D2L(m[1] + m[2]) : STORED[tool] || tool; };
const appName = (db: string) => { const m = /^rcpt([a-j]{6})$/.exec(db); if (m) { const d = L2D(m[1]); return `rcpt-${d.slice(0, 4)}-${d.slice(4)}`; } return APP_NAME[db] || db; };
function check<T extends { error: any }>(res: T): T { if (res.error) throw res.error; return res; }

export async function loadProfile(): Promise<Profile | null> {
  const { data: u } = await supabase!.auth.getUser();
  if (!u.user) return null;
  currentUserId = u.user.id;
  const { data } = check(await supabase!.from('profiles').select('*').eq('id', u.user.id).maybeSingle());
  return data as Profile;
}

export async function loadState(): Promise<State> {
  const s = blankState();
  const [goals, logs, grat, jr, tl] = await Promise.all([
    supabase!.from('goals').select('*').order('created_at'),
    supabase!.from('goal_logs').select('goal_id,user_id,day,amount'),
    supabase!.from('gratitude').select('*').order('created_at'),
    supabase!.from('journal').select('*'),
    supabase!.from('tool_data').select('tool,data,updated_at').order('updated_at'),
  ]);
  [goals, logs, grat, jr, tl].forEach(check);
  // Oldest first, so if a setting was ever stored under both names, the newest one is used. Nothing is deleted.
  (tl.data || []).forEach((r: any) => (s.tools[appName(r.tool)] = r.data));
  s.goals = (goals.data || []).map(rowToGoal);
  s.goals.forEach((g) => (s.logs[g.id] = {}));
  (logs.data || []).forEach((r: any) => {
    const m = (s.logs[r.goal_id] = s.logs[r.goal_id] || {});
    m[r.day] = (m[r.day] || 0) + Number(r.amount);
    const b = (s.by[r.goal_id] = s.by[r.goal_id] || {});
    b[r.user_id] = (b[r.user_id] || 0) + Number(r.amount);
  });
  s.me = currentUserId;
  // Couple: my partner, what we share, and my partner's travel-map places
  const ci = await supabase!.rpc('my_couple_info');
  if (!ci.error && ci.data) {
    s.couple = ci.data as any;
    const [cd, pp] = await Promise.all([supabase!.from('couple_data').select('key,data'), supabase!.rpc('partner_places')]);
    check(cd); (cd.data || []).forEach((r: any) => (s.coupleData[r.key] = r.data));
    if (!pp.error) s.partnerPlaces = (pp.data as any) || {};
  }
  s.gratitude = (grat.data || []).map((r: any) => ({ id: r.id, date: r.day, text: r.text, example: r.example }));
  (jr.data || []).forEach((r: any) => (s.journal[r.day] = { pillar: r.pillar, prompt: r.prompt, label: r.label, text: r.text, example: r.example }));
  return s;
}

// WellWheel Plus status (a couples plan paid by either partner covers both)
export async function loadPlus(): Promise<any> {
  const r = await supabase!.rpc('my_plus');
  return r.error || !r.data ? { plus: false } : r.data;
}

// "Share with a friend" totals
export async function loadReferrals(): Promise<{ joined: number; rewarded: number }> {
  const r = await supabase!.rpc('my_referrals');
  return r.error || !r.data ? { joined: 0, rewarded: 0 } : (r.data as any);
}

export const db = {
  async addGoals(goals: Goal[]) { if (goals.length) check(await supabase!.from('goals').insert(goals.map(goalToRow))); },
  async updateGoal(g: Goal) { const { id, example, ...row } = goalToRow(g) as any; check(await supabase!.from('goals').update(row).eq('id', g.id)); },
  async deleteGoal(id: string) { check(await supabase!.from('goals').delete().eq('id', id)); },
  async log(goalId: string, day: string, delta: number) { check(await supabase!.rpc('log_goal', { p_goal: goalId, p_day: day, p_delta: delta })); },
  async setLogs(goalId: string, days: Record<string, number>) {
    const rows = Object.entries(days).map(([day, amount]) => ({ goal_id: goalId, day, amount }));
    if (rows.length) check(await supabase!.from('goal_logs').insert(rows));
  },
  async addGratitude(items: Gratitude[]) {
    if (items.length) check(await supabase!.from('gratitude').insert(items.map((g) => ({ id: g.id, day: g.date, text: g.text, example: !!g.example }))));
  },
  async deleteGratitudeOn(day: string) { check(await supabase!.from('gratitude').delete().eq('day', day)); },
  async saveJournal(day: string, e: JournalEntry) {
    check(await supabase!.from('journal').upsert({ user_id: currentUserId, day, pillar: e.pillar, prompt: e.prompt, label: e.label || '', text: e.text, example: !!e.example, updated_at: new Date().toISOString() }, { onConflict: 'user_id,day' }));
  },
  async saveTool(tool: string, data: any) {
    check(await supabase!.from('tool_data').upsert({ user_id: currentUserId, tool: storedName(tool), data: data ?? {}, updated_at: new Date().toISOString() }, { onConflict: 'user_id,tool' }));
  },
  async deleteTool(tool: string) { check(await supabase!.from('tool_data').delete().eq('user_id', currentUserId).eq('tool', storedName(tool))); },
  async shareGoal(id: string, coupleId: string | null) { check(await supabase!.from('goals').update({ couple_id: coupleId }).eq('id', id)); },
  async saveCouple(coupleId: string, key: string, data: any) {
    check(await supabase!.from('couple_data').upsert({ couple_id: coupleId, key, data: data ?? {}, updated_by: currentUserId, updated_at: new Date().toISOString() }, { onConflict: 'couple_id,key' }));
  },
  async connect(code: string): Promise<string> { const r = await supabase!.rpc('connect_partner', { code }); if (r.error) throw r.error; return (r.data as any)?.partner_name || ''; },
  async redeemCode(code: string) { const r = await supabase!.rpc('redeem_plus_code', { code }); if (r.error) throw r.error; return r.data as any; },
  async disconnect() { check(await supabase!.rpc('disconnect_partner')); },
  async removeExamples() {
    await Promise.all([
      supabase!.from('goals').delete().eq('example', true),
      supabase!.from('gratitude').delete().eq('example', true),
      supabase!.from('journal').delete().eq('example', true),
    ]).then((r) => r.forEach(check));
  },
  async insertState(s: State) {
    await db.addGoals(s.goals);
    for (const g of s.goals) await db.setLogs(g.id, s.logs[g.id] || {});
    await db.addGratitude(s.gratitude);
    // example Adventures data only if the person has none yet
    if (s.tools.adv) { const { data } = await supabase!.from('tool_data').select('tool').eq('tool', 'adv').maybeSingle(); if (!data) await db.saveTool('adv', s.tools.adv); }
    for (const [day, e] of Object.entries(s.journal)) {
      // never overwrite a real entry with an example
      const { data } = await supabase!.from('journal').select('day').eq('day', day).maybeSingle();
      if (!data) await db.saveJournal(day, e);
    }
  },
  async updateProfile(fields: Partial<Pick<Profile, 'display_name' | 'seed_examples'>>, id: string) {
    check(await supabase!.from('profiles').update(fields).eq('id', id));
  },
};
