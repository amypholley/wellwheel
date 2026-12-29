'use client';
// Physical Tracker (a resource): food, walking and sleep under one roof, as three tabs.
// Food is the Food tab's tracker; Walking is saved as tools.walk = { unit, goal, entries: [...] };
// Sleep is the Sleep Journal worksheet (tools.sleep), drawn by the worksheet engine.
import { useState } from 'react';
import { addDays, fmtDate, fromKey, key, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { P } from '@/lib/data';
import { Icon } from './ui';
import { useWW } from './store';
import { FoodPage } from './Food';

export type PhysTab = 'food' | 'walk' | 'sleep';
const TABS: [PhysTab, string][] = [['food', 'Food'], ['walk', 'Walking'], ['sleep', 'Sleep']];

type Walk = { id: string; d: string; min?: number; steps?: number; dist?: number; note?: string };
type WalkData = { unit?: 'mi' | 'km'; goal?: number; entries?: Walk[] };
const n = (x: string) => { const v = parseFloat(x); return isFinite(v) && v > 0 ? v : undefined; };
const fmt = (x: number, d = 0) => x.toLocaleString(loc(), { maximumFractionDigits: d });

function WalkTracker() {
  const { S, act, toast } = useWW();
  const { T, TODAY } = today();
  const data = (S.tools.walk || {}) as WalkData;
  const unit = data.unit || 'mi';
  const entries = [...(data.entries || [])].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const saveData = (d: WalkData) => act.saveTool('walk', d);
  const [f, setF] = useState({ d: T, min: '', steps: '', dist: '', note: '' });
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const [showAll, setShowAll] = useState(false);

  const week = Array.from({ length: 7 }, (_, i) => key(addDays(TODAY, i - 6)));
  const sum = (d: string, k: 'min' | 'steps' | 'dist') => entries.filter((e) => e.d === d).reduce((a, e) => a + (e[k] || 0), 0);
  const wk = { min: week.reduce((a, d) => a + sum(d, 'min'), 0), steps: week.reduce((a, d) => a + sum(d, 'steps'), 0), dist: week.reduce((a, d) => a + sum(d, 'dist'), 0), walks: entries.filter((e) => week.includes(e.d)).length };
  // Bars show minutes; if someone only logs steps, they show steps
  const by: 'min' | 'steps' = wk.min || !wk.steps ? 'min' : 'steps';
  const vals = week.map((d) => sum(d, by)), max = Math.max(...vals, by === 'min' ? 30 : 5000);
  const goal = data.goal || 0;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const w: Walk = { id: uid(), d: f.d || T, min: n(f.min), steps: n(f.steps) && Math.round(n(f.steps)!), dist: n(f.dist), note: f.note.trim().slice(0, 140) || undefined };
    if (!w.min && !w.steps && !w.dist) { toast(t('Add minutes, steps, or distance')); return; }
    saveData({ ...data, entries: [...(data.entries || []), w] });
    setF({ d: T, min: '', steps: '', dist: '', note: '' }); toast(t('Walk saved'));
  };
  const del = (id: string) => { if (!confirm(t('Delete this walk?'))) return; saveData({ ...data, entries: (data.entries || []).filter((x) => x.id !== id) }); };
  const line = (w: Walk) => [w.min && `${fmt(w.min)} ${t('min')}`, w.steps && `${fmt(w.steps)} ${t('steps')}`, w.dist && `${fmt(w.dist, 2)} ${t(unit === 'km' ? 'km' : 'miles')}`].filter(Boolean).join(' · ');
  const shown = showAll ? entries : entries.slice(0, 10);

  return (
    <div className="stack">
      <section className="card">
        <h2>{t('This week')}</h2><div className="rule" />
        <div className="wk-stats">
          <div><b>{fmt(wk.min)}</b><span>{t('minutes')}</span></div>
          <div><b>{fmt(wk.steps)}</b><span>{t('steps')}</span></div>
          <div><b>{fmt(wk.dist, 1)}</b><span>{t(unit === 'km' ? 'km' : 'miles')}</span></div>
          <div><b>{wk.walks}</b><span>{t('walks')}</span></div>
        </div>
        {goal > 0 && <div className="wk-goal"><div className="sub">{t('Weekly goal: {m} minutes', { m: fmt(goal) })} · {Math.min(100, Math.round((wk.min / goal) * 100))}%</div><div className="wk-bar"><span style={{ width: `${Math.min(100, (wk.min / goal) * 100)}%` }} /></div></div>}
        <div className="sbars wk-bars" aria-label={t('Last 7 days')}>{week.map((d, i) => <div key={d}><span style={{ height: `${Math.min(100, (vals[i] / max) * 100)}%`, background: P.physical.color }} title={`${fmt(vals[i])}`} /><em>{vals[i] ? fmt(vals[i]) : ''}</em><small>{fromKey(d).toLocaleDateString(loc(), { weekday: 'narrow' })}</small></div>)}</div>
        <p className="hint">{by === 'min' ? t('Minutes walked each day, last 7 days.') : t('Steps each day, last 7 days.')}</p>
      </section>

      <section className="card">
        <h2>{t('Log a walk')}</h2><div className="rule" />
        <form className="wk-form" onSubmit={add}>
          <label>{t('Date')}<input type="date" value={f.d} max={T} onChange={up('d')} /></label>
          <label>{t('Minutes')}<input type="number" min="0" step="any" inputMode="decimal" placeholder="30" value={f.min} onChange={up('min')} /></label>
          <label>{t('Steps')}<input type="number" min="0" step="1" inputMode="numeric" placeholder="3000" value={f.steps} onChange={up('steps')} /></label>
          <label>{t(unit === 'km' ? 'Distance (km)' : 'Distance (miles)')}<input type="number" min="0" step="any" inputMode="decimal" placeholder="1.5" value={f.dist} onChange={up('dist')} /></label>
          <label className="wk-note"><span>{t('Notes')} <span className="sub">{t('(optional)')}</span></span><input type="text" maxLength={140} placeholder={t('e.g. Walked the dog around the park')} value={f.note} onChange={up('note')} /></label>
          <button className="btn primary wide" type="submit">{t('Save walk')}</button>
        </form>
        <p className="hint">{t('Fill in whatever you know. Any one of minutes, steps, or distance is enough.')}</p>
      </section>

      <section className="card">
        <h2>{t('My walks')}</h2><div className="rule" />
        {entries.length ? shown.map((w) => (
          <div key={w.id} className="food-item"><div className="food-item-main"><b>{fmtDate(w.d, { weekday: 'short', month: 'short', day: 'numeric', year: fromKey(w.d).getFullYear() !== TODAY.getFullYear() ? 'numeric' : undefined })}</b><span className="sub"> · {line(w)}</span>{w.note && <div className="sub" data-notr>{w.note}</div>}</div>
            <button className="x" onClick={() => del(w.id)} aria-label={t('Delete')}>×</button></div>
        )) : <p className="empty">{t('Your walks will show up here.')}</p>}
        {entries.length > 10 && <button className="linkish" style={{ marginTop: 8 }} onClick={() => setShowAll(!showAll)}>{showAll ? t('Show fewer') : t('Show all {n} walks', { n: entries.length })}</button>}
      </section>

      <details className="card fold"><summary><b>{t('Walking settings')}</b></summary>
        <label className="lbl" htmlFor="wk-goal">{t('Weekly goal in minutes (optional)')}</label>
        <input id="wk-goal" type="number" min="0" step="5" inputMode="numeric" placeholder="150" defaultValue={goal || ''} onBlur={(e) => saveData({ ...data, goal: n(e.target.value) })} style={{ maxWidth: 160 }} />
        <div className="lbl" style={{ marginTop: 12 }}>{t('Distance in')}</div>
        <div className="seg" style={{ maxWidth: 220 }}>{(['mi', 'km'] as const).map((u) => <button key={u} aria-pressed={unit === u} onClick={() => saveData({ ...data, unit: u })}>{t(u === 'mi' ? 'Miles' : 'Kilometers')}</button>)}</div>
      </details>
    </div>
  );
}

export function PhysicalTracker({ tab, setTab, onBack, sleep }: { tab: PhysTab; setTab: (t: PhysTab) => void; onBack: () => void; sleep: React.ReactNode }) {
  const p = P.physical;
  return (
    <>
      <header className="top no-print"><div>
        <button className="linkish" onClick={onBack}>← {t('Resources')}</button>
        <div className="brand" style={{ marginTop: 10, color: `color-mix(in srgb,${p.color} 75%,var(--ink))`, display: 'flex', alignItems: 'center', gap: 6 }}><Icon id="physical" size={16} />{t(p.name)}</div>
        <h1>{t('Physical Tracker')}</h1><div className="sub">{t('Food, walking, and sleep in one place.')}</div>
      </div></header>
      <div className="seg phys-tabs no-print" role="tablist" aria-label={t('Physical Tracker')}>
        {TABS.map(([id, l]) => <button key={id} role="tab" aria-selected={tab === id} aria-pressed={tab === id} onClick={() => { setTab(id); window.scrollTo(0, 0); }}>{t(l)}</button>)}
      </div>
      {tab === 'food' ? <FoodPage embedded /> : tab === 'walk' ? <WalkTracker /> : sleep}
    </>
  );
}
