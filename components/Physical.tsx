'use client';
// Physical Tracker: food, exercise, water and sleep together on one tab of the app.
//   Food     – the food log (tools.food)
//   Exercise – tools.walk (named "walk" from when it was walking only), drawn by Exercise.tsx
//   Water    – tools.water = { unit, goal, log: { [date]: oz[] } }   (amounts stored in US fluid ounces)
//   Sleep    – the Sleep Journal worksheet (tools.sleep), drawn by the worksheet engine
import { CyclePage } from './Cycle';
import { useEffect, useState } from 'react';
import { addDays, fmtDate, fromKey, key, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { P } from '@/lib/data';
import { useWW } from './store';
import { FoodPage } from './Food';
import { EngineView } from './resources/Resources';
import { ExerciseTracker } from './Exercise';

export type PhysTab = 'food' | 'move' | 'water' | 'sleep' | 'cycle';
const TABS: [PhysTab, string][] = [['food', 'Food'], ['move', 'Exercise'], ['water', 'Water'], ['sleep', 'Sleep'], ['cycle', 'Cycle']];
export const PHYS_TAB_KEY = 'ww-phys-tab';
const readTab = (): PhysTab => { try { const v = localStorage.getItem(PHYS_TAB_KEY); return v === 'move' || v === 'water' || v === 'sleep' || v === 'cycle' ? v : v === 'walk' ? 'move' : 'food'; } catch { return 'food'; } };
export const openPhysTab = (tab: PhysTab) => { try { localStorage.setItem(PHYS_TAB_KEY, tab); } catch {} };

export const n = (x: string) => { const v = parseFloat(x); return isFinite(v) && v > 0 ? v : undefined; };
export const fmt = (x: number, d = 0) => x.toLocaleString(loc(), { maximumFractionDigits: d });
export const week7 = (TODAY: Date) => Array.from({ length: 7 }, (_, i) => key(addDays(TODAY, i - 6)));
const dayLetter = (d: string) => fromKey(d).toLocaleDateString(loc(), { weekday: 'narrow' });

export function Bars({ days, vals, max, goal, label }: { days: string[]; vals: number[]; max: number; goal?: number; label: (v: number) => string }) {
  return <div className="sbars wk-bars">{days.map((d, i) => <div key={d}><span style={{ height: `${Math.min(100, (vals[i] / max) * 100)}%`, background: goal && vals[i] < goal ? 'var(--gold)' : P.physical.color }} title={label(vals[i])} /><em>{vals[i] ? label(vals[i]) : ''}</em><small>{dayLetter(d)}</small></div>)}</div>;
}

/* ---------- Water ---------- */
type WUnit = 'oz' | 'ml' | 'cups';
type WaterData = { unit?: WUnit; goal?: number; log?: Record<string, number[]> };
const ML = 29.5735;
const fromOz = (oz: number, u: WUnit) => (u === 'ml' ? oz * ML : u === 'cups' ? oz / 8 : oz);
const toOz = (x: number, u: WUnit) => (u === 'ml' ? x / ML : u === 'cups' ? x * 8 : x);
const uName = (u: WUnit) => t(u === 'ml' ? 'ml' : u === 'cups' ? 'cups' : 'oz');
const show = (oz: number, u: WUnit) => fmt(fromOz(oz, u), u === 'cups' ? 1 : 0);

function WaterTracker() {
  const { S, act, toast } = useWW();
  const { T, TODAY } = today();
  const data = (S.tools.water || {}) as WaterData;
  const u: WUnit = data.unit || 'oz';
  const goal = data.goal || 64; // ounces
  const [day, setDay] = useState(T);
  const [amt, setAmt] = useState('');
  const list = (data.log || {})[day] || [];
  const total = list.reduce((a, b) => a + b, 0);
  // Also counts toward a "Drink water" goal, if there is one in a unit we can convert
  const wGoal = S.goals.find((g) => /water/i.test(g.title) && /^(oz|ounces?|cups?|glass(es)?|ml|l|liters?|litres?)$/i.test(g.unit || ''));
  const toGoal = (oz: number) => { if (!wGoal) return 0; const gu = (wGoal.unit || '').toLowerCase(); return gu.startsWith('ml') ? oz * ML : /^(l|lit)/.test(gu) ? oz * ML / 1000 : /^(cup|glass)/.test(gu) ? oz / 8 : oz; };
  const setList = (l: number[]) => { const lg = { ...(data.log || {}) }; if (l.length) lg[day] = l; else delete lg[day]; act.saveTool('water', { ...data, log: lg }); };
  const addOz = (oz: number) => {
    if (!(oz > 0)) return;
    setList([...list, Math.round(oz * 10) / 10]);
    if (wGoal) act.log(wGoal.id, Math.round(toGoal(oz) * 10) / 10, day);
    if (total < goal && total + oz >= goal) toast(t('You reached your water goal today!')); else toast(t('Added {x}', { x: `${show(oz, u)} ${uName(u)}` }));
  };
  const undo = () => { const last = list[list.length - 1]; if (last == null) return; setList(list.slice(0, -1)); if (wGoal) act.log(wGoal.id, -Math.round(toGoal(last) * 10) / 10, day); };
  const quick: [string, number][] = u === 'ml' ? [['+250 ml', 250 / ML], ['+500 ml', 500 / ML], ['+1 L', 1000 / ML]] : [[t('+1 cup (8 oz)'), 8], [t('+1 bottle (16.9 oz)'), 16.9], ['+32 oz', 32]];
  const week = week7(TODAY);
  const vals = week.map((d) => ((data.log || {})[d] || []).reduce((a, b) => a + b, 0));
  const pct = Math.min(100, (total / goal) * 100);
  const shift = (k: number) => { const nd = key(addDays(fromKey(day), k)); if (nd <= T) setDay(nd); };

  return (
    <div className="stack">
      <section className="card">
        <div className="food-daynav" style={{ marginTop: 0 }}><button className="btn small" onClick={() => shift(-1)} aria-label={t('Previous day')}>‹</button>
          <b>{day === T ? t('Today') : fmtDate(day, { weekday: 'long', month: 'short', day: 'numeric' })}</b>
          <button className="btn small" onClick={() => shift(1)} disabled={day >= T} aria-label={t('Next day')}>›</button></div>
        <div className="wt-glass" role="img" aria-label={t('{x} of {g}', { x: `${show(total, u)} ${uName(u)}`, g: `${show(goal, u)} ${uName(u)}` })}>
          <div className="wt-fill" style={{ height: `${pct}%` }} />
          <div className="wt-num"><b>{show(total, u)}</b><span>{t('of {g}', { g: `${show(goal, u)} ${uName(u)}` })}</span></div>
        </div>
        <div className="wt-quick">{quick.map(([l, oz]) => <button key={l} className="btn" onClick={() => addOz(oz)}>{l}</button>)}</div>
        <form className="wt-custom" onSubmit={(e) => { e.preventDefault(); const v = n(amt); if (!v) { toast(t('Type an amount first')); return; } addOz(toOz(v, u)); setAmt(''); }}>
          <input type="number" min="0" step="any" inputMode="decimal" placeholder={t('Other amount')} aria-label={t('Other amount')} value={amt} onChange={(e) => setAmt(e.target.value)} />
          <span className="sub">{uName(u)}</span><button className="btn primary" type="submit">{t('Add')}</button>
        </form>
        {list.length > 0 && <button className="linkish" style={{ marginTop: 10 }} onClick={undo}>{t('Undo last ({x})', { x: `${show(list[list.length - 1], u)} ${uName(u)}` })}</button>}
        {wGoal && <p className="hint">{t('This also counts toward your goal “{g}”.', { g: t(wGoal.title) })}</p>}
      </section>
      <section className="card">
        <h2>{t('Last 7 days')}</h2><div className="rule" />
        <Bars days={week} vals={vals} max={Math.max(...vals, goal)} goal={goal} label={(v) => show(v, u)} />
        <p className="hint">{t('Green bars reached your goal of {g}.', { g: `${show(goal, u)} ${uName(u)}` })}</p>
      </section>
      <details className="card fold"><summary><b>{t('Water settings')}</b></summary>
        <label className="lbl" htmlFor="wt-goal">{t('Daily goal ({u})', { u: uName(u) })}</label>
        <input id="wt-goal" key={u} type="number" min="0" step="any" inputMode="decimal" defaultValue={String(Math.round(fromOz(goal, u) * 10) / 10)} onBlur={(e) => { const v = n(e.target.value); if (v) act.saveTool('water', { ...data, goal: toOz(v, u) }); }} style={{ maxWidth: 160 }} />
        <p className="hint">{t('8 cups (64 oz) is a common starting point. Needs vary with your body, activity, and the weather.')}</p>
        <div className="lbl" style={{ marginTop: 12 }}>{t('Measure in')}</div>
        <div className="seg wt-units">{(['oz', 'cups', 'ml'] as WUnit[]).map((x) => <button key={x} aria-pressed={u === x} onClick={() => act.saveTool('water', { ...data, unit: x })}>{uName(x)}</button>)}</div>
      </details>
    </div>
  );
}

/* ---------- The page ---------- */
export function PhysicalPage() {
  const [tab, setTab] = useState<PhysTab>('food');
  useEffect(() => { setTab(readTab()); }, []);
  const go = (x: PhysTab) => { setTab(x); openPhysTab(x); window.scrollTo(0, 0); };
  return (
    <>
      <header className="top no-print"><div>
        <div className="brand">{t('Physical')}</div>
        <h1>{t('Physical Tracker')}</h1><div className="sub">{t('Food, exercise, water, and sleep in one place.')}</div>
      </div></header>
      <div className="seg phys-tabs no-print" role="tablist" aria-label={t('Physical Tracker')}>
        {TABS.map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} aria-pressed={tab === id} onClick={() => go(id)}>{t(l)}</button>)}
      </div>
      {tab === 'food' ? <FoodPage embedded /> : tab === 'move' ? <ExerciseTracker /> : tab === 'water' ? <WaterTracker /> : tab === 'cycle' ? <CyclePage /> : <EngineView key="sleep" intent={{ tool: 'sleep' }} home="sleep" embed />}
    </>
  );
}
