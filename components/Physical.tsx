'use client';
// Physical Tracker: food, exercise, water and sleep together on one tab of the app.
//   Food     – the food log (tools.food)
//   Exercise – tools.walk = { unit, goal, entries: [{ id, d, type, min, steps, dist, note }] } (named "walk" from when it was walking only)
//   Water    – tools.water = { unit, goal, log: { [date]: oz[] } }   (amounts stored in US fluid ounces)
//   Sleep    – the Sleep Journal worksheet (tools.sleep), drawn by the worksheet engine
import { useEffect, useState } from 'react';
import { addDays, fmtDate, fromKey, key, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { P } from '@/lib/data';
import { useWW } from './store';
import { FoodPage } from './Food';
import { EngineView } from './resources/Resources';

export type PhysTab = 'food' | 'move' | 'water' | 'sleep';
const TABS: [PhysTab, string][] = [['food', 'Food'], ['move', 'Exercise'], ['water', 'Water'], ['sleep', 'Sleep']];
export const PHYS_TAB_KEY = 'ww-phys-tab';
const readTab = (): PhysTab => { try { const v = localStorage.getItem(PHYS_TAB_KEY); return v === 'move' || v === 'water' || v === 'sleep' ? v : v === 'walk' ? 'move' : 'food'; } catch { return 'food'; } };
export const openPhysTab = (tab: PhysTab) => { try { localStorage.setItem(PHYS_TAB_KEY, tab); } catch {} };

const n = (x: string) => { const v = parseFloat(x); return isFinite(v) && v > 0 ? v : undefined; };
const fmt = (x: number, d = 0) => x.toLocaleString(loc(), { maximumFractionDigits: d });
const week7 = (TODAY: Date) => Array.from({ length: 7 }, (_, i) => key(addDays(TODAY, i - 6)));
const dayLetter = (d: string) => fromKey(d).toLocaleDateString(loc(), { weekday: 'narrow' });

function Bars({ days, vals, max, goal, label }: { days: string[]; vals: number[]; max: number; goal?: number; label: (v: number) => string }) {
  return <div className="sbars wk-bars">{days.map((d, i) => <div key={d}><span style={{ height: `${Math.min(100, (vals[i] / max) * 100)}%`, background: goal && vals[i] < goal ? 'var(--gold)' : P.physical.color }} title={label(vals[i])} /><em>{vals[i] ? label(vals[i]) : ''}</em><small>{dayLetter(d)}</small></div>)}</div>;
}

/* ---------- Exercise ---------- */
const KINDS = ['Walking', 'Running', 'Cycling', 'Swimming', 'Strength training', 'Yoga or stretching', 'Dancing', 'Sports', 'Hiking', 'Other'];
type Move = { id: string; d: string; type?: string; min?: number; steps?: number; dist?: number; note?: string };
type MoveData = { unit?: 'mi' | 'km'; goal?: number; entries?: Move[] };

function ExerciseTracker() {
  const { S, act, toast } = useWW();
  const { T, TODAY } = today();
  const data = (S.tools.walk || {}) as MoveData;
  const unit = data.unit || 'mi', uLabel = t(unit === 'km' ? 'km' : 'miles');
  const entries = [...(data.entries || [])].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const saveData = (d: MoveData) => act.saveTool('walk', d);
  const blank = { d: T, type: 'Walking', min: '', steps: '', dist: '', note: '' };
  const [f, setF] = useState(blank);
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const [showAll, setShowAll] = useState(false);

  const week = week7(TODAY);
  const inWeek = entries.filter((e) => week.includes(e.d));
  const tot = (k: 'min' | 'steps' | 'dist') => inWeek.reduce((a, e) => a + (e[k] || 0), 0);
  const wk = { min: tot('min'), steps: tot('steps'), dist: tot('dist'), n: inWeek.length };
  const vals = week.map((d) => entries.filter((e) => e.d === d).reduce((a, e) => a + (e.min || 0), 0));
  const goal = data.goal || 0;
  const showSteps = f.type === 'Walking' || f.type === 'Running' || f.type === 'Hiking';
  const showDist = showSteps || f.type === 'Cycling' || f.type === 'Swimming';

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const m: Move = { id: uid(), d: f.d || T, type: f.type, min: n(f.min), steps: showSteps && n(f.steps) ? Math.round(n(f.steps)!) : undefined, dist: showDist ? n(f.dist) : undefined, note: f.note.trim().slice(0, 140) || undefined };
    if (!m.min && !m.steps && !m.dist) { toast(t('Add minutes, steps, or distance')); return; }
    saveData({ ...data, entries: [...(data.entries || []), m] });
    setF({ ...blank, type: f.type }); toast(t('Exercise saved'));
  };
  const del = (id: string) => { if (!confirm(t('Delete this entry?'))) return; saveData({ ...data, entries: (data.entries || []).filter((x) => x.id !== id) }); };
  const line = (m: Move) => [m.min && `${fmt(m.min)} ${t('min')}`, m.steps && `${fmt(m.steps)} ${t('steps')}`, m.dist && `${fmt(m.dist, 2)} ${uLabel}`].filter(Boolean).join(' · ');
  const shown = showAll ? entries : entries.slice(0, 10);

  return (
    <div className="stack">
      <section className="card">
        <h2>{t('This week')}</h2><div className="rule" />
        <div className="wk-stats">
          <div><b>{fmt(wk.min)}</b><span>{t('minutes')}</span></div>
          <div><b>{wk.n}</b><span>{t('workouts')}</span></div>
          <div><b>{fmt(wk.steps)}</b><span>{t('steps')}</span></div>
          <div><b>{fmt(wk.dist, 1)}</b><span>{uLabel}</span></div>
        </div>
        {goal > 0 && <div className="wk-goal"><div className="sub">{t('Weekly goal: {m} minutes', { m: fmt(goal) })} · {Math.min(100, Math.round((wk.min / goal) * 100))}%</div><div className="wk-bar"><span style={{ width: `${Math.min(100, (wk.min / goal) * 100)}%` }} /></div></div>}
        <Bars days={week} vals={vals} max={Math.max(...vals, 30)} label={(v) => fmt(v)} />
        <p className="hint">{t('Minutes of exercise each day, last 7 days.')}</p>
      </section>

      <section className="card">
        <h2>{t('Log exercise')}</h2><div className="rule" />
        <form className="wk-form" onSubmit={add}>
          <label>{t('Activity')}<select value={f.type} onChange={up('type')}>{KINDS.map((k) => <option key={k} value={k}>{t(k)}</option>)}</select></label>
          <label>{t('Date')}<input type="date" value={f.d} max={T} onChange={up('d')} /></label>
          <label>{t('Minutes')}<input type="number" min="0" step="any" inputMode="decimal" placeholder="30" value={f.min} onChange={up('min')} /></label>
          {showSteps && <label>{t('Steps')}<input type="number" min="0" step="1" inputMode="numeric" placeholder="3000" value={f.steps} onChange={up('steps')} /></label>}
          {showDist && <label>{t(unit === 'km' ? 'Distance (km)' : 'Distance (miles)')}<input type="number" min="0" step="any" inputMode="decimal" placeholder="1.5" value={f.dist} onChange={up('dist')} /></label>}
          <label className="wk-note"><span>{t('Notes')} <span className="sub">{t('(optional)')}</span></span><input type="text" maxLength={140} placeholder={t('e.g. Walked the dog around the park')} value={f.note} onChange={up('note')} /></label>
          <button className="btn primary wide" type="submit">{t('Save exercise')}</button>
        </form>
        <p className="hint">{t('Fill in whatever you know. Minutes are enough.')}</p>
      </section>

      <section className="card">
        <h2>{t('My exercise')}</h2><div className="rule" />
        {entries.length ? shown.map((m) => (
          <div key={m.id} className="food-item"><div className="food-item-main"><b>{t(m.type || 'Walking')}</b><span className="sub"> · {fmtDate(m.d, { weekday: 'short', month: 'short', day: 'numeric', year: fromKey(m.d).getFullYear() !== TODAY.getFullYear() ? 'numeric' : undefined })} · {line(m)}</span>{m.note && <div className="sub" data-notr>{m.note}</div>}</div>
            <button className="x" onClick={() => del(m.id)} aria-label={t('Delete')}>×</button></div>
        )) : <p className="empty">{t('Your workouts will show up here.')}</p>}
        {entries.length > 10 && <button className="linkish" style={{ marginTop: 8 }} onClick={() => setShowAll(!showAll)}>{showAll ? t('Show fewer') : t('Show all {n}', { n: entries.length })}</button>}
      </section>

      <details className="card fold"><summary><b>{t('Exercise settings')}</b></summary>
        <label className="lbl" htmlFor="wk-goal">{t('Weekly goal in minutes (optional)')}</label>
        <input id="wk-goal" type="number" min="0" step="5" inputMode="numeric" placeholder="150" defaultValue={goal || ''} onBlur={(e) => saveData({ ...data, goal: n(e.target.value) })} style={{ maxWidth: 160 }} />
        <div className="lbl" style={{ marginTop: 12 }}>{t('Distance in')}</div>
        <div className="seg" style={{ maxWidth: 220 }}>{(['mi', 'km'] as const).map((u) => <button key={u} aria-pressed={unit === u} onClick={() => saveData({ ...data, unit: u })}>{t(u === 'mi' ? 'Miles' : 'Kilometers')}</button>)}</div>
      </details>
    </div>
  );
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
      {tab === 'food' ? <FoodPage embedded /> : tab === 'move' ? <ExerciseTracker /> : tab === 'water' ? <WaterTracker /> : <EngineView key="sleep" intent={{ tool: 'sleep' }} home="sleep" embed />}
    </>
  );
}
