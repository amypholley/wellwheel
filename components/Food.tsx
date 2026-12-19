'use client';
// Food tracker: a quick add on Today, and the full log on the Food tab.
// Saved as tools.food = { 'YYYY-MM-DD': [entry, …] }; foods you've logged are remembered in tools.foodMine
// (per serving) so they can be added again in one tap. tools.foodSet holds daily targets and whether to show numbers.
import { useState } from 'react';
import { addDays, fmtDate, fromKey, key, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { useWW } from './store';

type Nut = { cal?: number; fat?: number; sat?: number; trans?: number; unsat?: number; carbs?: number; fiber?: number; protein?: number; sodium?: number };
export type FoodEntry = Nut & { id: string; name: string; meal: string; servings: number; size?: string; at?: string };
type Mine = Nut & { name: string; size?: string; n?: number };
// [field, label, unit, standard Daily Value on a 2,000-calorie label (0 = no Daily Value), is a limit]
const NUTS: [keyof Nut, string, string, number, boolean][] = [
  ['cal', 'Calories', '', 2000, false],
  ['fat', 'Total fat', 'g', 78, true],
  ['sat', 'Saturated fat', 'g', 20, true],
  ['trans', 'Trans fat', 'g', 0, true],
  ['unsat', 'Unsaturated fat', 'g', 0, false],
  ['carbs', 'Carbs', 'g', 275, false],
  ['fiber', 'Fiber', 'g', 28, false],
  ['protein', 'Protein', 'g', 50, false],
  ['sodium', 'Sodium', 'mg', 2300, true],
];
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 21 ? 'Dinner' : 'Snack'; };
const n1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString(loc());
const numOr = (v: any) => (v === '' || v == null || isNaN(+v) ? undefined : Math.max(0, +v));
const total = (l: FoodEntry[], f: keyof Nut) => l.reduce((a, e) => a + (e[f] || 0) * (e.servings || 1), 0);
const useFood = () => {
  const { S, act } = useWW();
  const log = (S.tools.food || {}) as Record<string, FoodEntry[]>;
  const mine = (S.tools.foodMine || []) as Mine[];
  const set = (S.tools.foodSet || {}) as { hide?: boolean; goals?: Partial<Record<keyof Nut, number>> };
  // Remember a food (per serving) so it can be added again quickly; most-used first
  const remember = (e: FoodEntry) => {
    const k = e.name.trim().toLowerCase(), old = mine.find((m) => m.name.toLowerCase() === k);
    const { id, meal, servings, at, ...per } = e; void id; void meal; void servings; void at;
    const next = [{ ...per, n: (old?.n || 0) + 1 }, ...mine.filter((m) => m.name.toLowerCase() !== k)].sort((a, b) => (b.n || 0) - (a.n || 0)).slice(0, 60);
    act.saveTool('foodMine', next);
  };
  const saveDay = (k: string, l: FoodEntry[]) => { const next = { ...log }; if (l.length) next[k] = l; else delete next[k]; act.saveTool('food', next); };
  return { log, mine, set, remember, saveDay, act };
};

/* ---------- The form (used on Today in short form, and on the Food tab in full) ---------- */
function FoodForm({ day, edit, onDone, compact }: { day: string; edit?: FoodEntry | null; onDone?: () => void; compact?: boolean }) {
  const { log, mine, set, remember, saveDay } = useFood();
  const { toast } = useWW();
  const blank = { name: '', meal: mealNow(), servings: '1', size: '' } as Record<string, string>;
  const [v, setV] = useState<Record<string, string>>(() => edit ? { name: edit.name, meal: edit.meal, servings: String(edit.servings), size: edit.size || '', ...Object.fromEntries(NUTS.map(([f]) => [f, edit[f] == null ? '' : String(edit[f])])) } : blank);
  const [more, setMore] = useState(!!edit || !compact);
  const up = (k: string, x: string) => setV((o) => ({ ...o, [k]: x }));
  // Picking a food you've logged before fills in its numbers
  const pickName = (name: string) => {
    up('name', name);
    const m = mine.find((x) => x.name.toLowerCase() === name.trim().toLowerCase());
    if (m) setV((o) => ({ ...o, name: m.name, size: m.size || '', ...Object.fromEntries(NUTS.map(([f]) => [f, m[f] == null ? '' : String(m[f])])) }));
  };
  const save = (e?: any) => {
    e?.preventDefault();
    if (!v.name.trim()) { toast(t('What did you eat?')); return; }
    const entry: FoodEntry = { id: edit?.id || uid(), name: v.name.trim().slice(0, 80), meal: v.meal, servings: Math.max(0.1, +v.servings || 1), size: v.size.trim().slice(0, 40), at: edit?.at || new Date().toISOString(), ...Object.fromEntries(NUTS.map(([f]) => [f, numOr(v[f])])) };
    const l = log[day] || [];
    saveDay(day, edit ? l.map((x) => (x.id === edit.id ? entry : x)) : [...l, entry]);
    remember(entry);
    setV({ ...blank, meal: v.meal }); if (compact) setMore(false); toast(edit ? t('Food updated') : t('Added {x}', { x: entry.name }));
    onDone?.();
  };
  const numField = (f: keyof Nut, label: string, unit: string) => (
    <label key={f}><span>{t(label)}{unit && <span className="sub"> ({unit})</span>}</span><input type="number" min="0" step="any" inputMode="decimal" value={v[f] || ''} placeholder="0" onChange={(e) => up(f, e.target.value)} /></label>);
  return (
    <form className="food-form" onSubmit={save}>
      <input type="text" list="food-mine" maxLength={80} value={v.name} placeholder={t('What did you eat? e.g. Oatmeal with berries')} aria-label={t('Food')} onChange={(e) => pickName(e.target.value)} />
      <datalist id="food-mine">{mine.map((m) => <option key={m.name} value={m.name} />)}</datalist>
      <div className="food-row">
        <label>{t('Meal')}<select value={v.meal} onChange={(e) => up('meal', e.target.value)}>{MEALS.map((m) => <option key={m} value={m}>{t(m)}</option>)}</select></label>
        <label>{t('Servings')}<input type="number" min="0.1" step="any" inputMode="decimal" value={v.servings} onChange={(e) => up('servings', e.target.value)} /></label>
        {!set.hide && numField('cal', 'Calories', '')}
      </div>
      {more ? (
        <>
          <label className="food-size"><span>{t('Serving size')} <span className="sub">{t('(optional, e.g. 1 cup or 2 slices)')}</span></span><input type="text" maxLength={40} value={v.size} onChange={(e) => up('size', e.target.value)} /></label>
          {!set.hide && <><p className="hint" style={{ margin: '4px 0 6px' }}>{t('Numbers are per serving, like on a nutrition label. Leave any blank.')}</p>
            <div className="food-nuts">{NUTS.slice(1).map(([f, l, u]) => numField(f, l, u))}</div></>}
        </>
      ) : !set.hide && <button type="button" className="linkish" style={{ marginTop: 6 }} onClick={() => setMore(true)}>{t('+ Fats, carbs, protein, sodium, fiber')}</button>}
      <div className="row" style={{ gap: 8, marginTop: 10 }}>
        <button className="btn primary" type="submit">{edit ? t('Save changes') : t('Add food')}</button>
        {edit && <button type="button" className="btn" onClick={onDone}>{t('Cancel')}</button>}
      </div>
    </form>
  );
}

/* ---------- Today: quick add ---------- */
export function FoodQuickAdd() {
  const { setView } = useWW();
  const { log, mine, set, remember, saveDay } = useFood();
  const { toast } = useWW();
  const { T } = today();
  const day = log[T] || [];
  const again = (m: Mine) => { const e: FoodEntry = { ...m, id: uid(), meal: mealNow(), servings: 1, at: new Date().toISOString() } as FoodEntry; delete (e as any).n; saveDay(T, [...day, e]); remember(e); toast(t('Added {x}', { x: m.name })); };
  return (
    <section className="card food-quick">
      <div className="card-head"><h2>{t('Food')}</h2><button className="linkish" onClick={() => setView('food')}>{t('Food log')} ›</button></div>
      {day.length > 0 && <p className="sub" style={{ margin: '0 0 8px' }}>{day.length === 1 ? t('1 item today') : t('{n} items today', { n: day.length })}{!set.hide && <> · <b>{Math.round(total(day, 'cal')).toLocaleString(loc())}</b> {t('calories')}{total(day, 'protein') > 0 && <> · {n1(total(day, 'protein'))} g {t('protein')}</>}</>}</p>}
      {mine.length > 0 && <div className="chips" style={{ marginBottom: 8 }}>{mine.slice(0, 5).map((m) => <button key={m.name} className="chip" onClick={() => again(m)} data-notr>+ {m.name}</button>)}</div>}
      <FoodForm day={T} compact />
    </section>
  );
}

/* ---------- Food tab ---------- */
export function FoodPage() {
  const { log, mine, set, remember, saveDay, act } = useFood();
  const { toast } = useWW();
  const { T, TODAY } = today();
  const [day, setDay] = useState(T);
  const [editing, setEditing] = useState<FoodEntry | null>(null);
  const list = log[day] || [];
  const goals = { ...Object.fromEntries(NUTS.map(([f, , , dv]) => [f, dv])), ...(set.goals || {}) } as Record<keyof Nut, number>;
  const shift = (d: number) => { const k = key(addDays(fromKey(day), d)); if (k <= T) { setDay(k); setEditing(null); } };
  const del = (id: string) => { if (!confirm(t('Delete this food?'))) return; saveDay(day, list.filter((x) => x.id !== id)); };
  const again = (m: Mine) => { const e: FoodEntry = { ...m, id: uid(), meal: mealNow(), servings: 1, at: new Date().toISOString() } as FoodEntry; delete (e as any).n; saveDay(day, [...list, e]); remember(e); toast(t('Added {x}', { x: m.name })); };
  const week = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const wkCal = week.map((d) => total(log[key(d)] || [], 'cal')), wkMax = Math.max(goals.cal || 0, ...wkCal, 1);
  const logged = wkCal.filter((_, i) => (log[key(week[i])] || []).length);
  const setGoal = (f: keyof Nut, x: string) => act.saveTool('foodSet', { ...set, goals: { ...(set.goals || {}), [f]: numOr(x) } });
  const nutLine = (e: FoodEntry) => NUTS.slice(1).filter(([f]) => e[f] != null).map(([f, l, u]) => `${t(l)} ${n1((e[f] || 0) * e.servings)}${u}`).join(' · ');
  return (
    <div className="food-page">
      <header className="top"><div><div className="brand">{t('Food')}</div><h1>{t('Food log')}</h1>
        <div className="food-daynav"><button className="btn small" onClick={() => shift(-1)} aria-label={t('Previous day')}>‹</button>
          <b>{day === T ? t('Today') : fmtDate(day, { weekday: 'long', month: 'short', day: 'numeric' })}</b>
          <button className="btn small" onClick={() => shift(1)} disabled={day >= T} aria-label={t('Next day')}>›</button>
          {day !== T && <button className="linkish" onClick={() => setDay(T)}>{t('Back to today')}</button>}</div></div></header>
      <div className="stack">
        {!set.hide && (
          <section className="card">
            <div className="food-big"><b>{Math.round(total(list, 'cal')).toLocaleString(loc())}</b><span>{t('calories')}{goals.cal ? ` / ${Math.round(goals.cal).toLocaleString(loc())}` : ''}</span></div>
            <div className="food-bars">{NUTS.slice(1).map(([f, l, u, , limit]) => { const v = total(list, f), g = goals[f] || 0, pct = g ? Math.min(100, (v / g) * 100) : 0, over = limit && g && v > g;
              return <div key={f}><span>{t(l)}</span><span className="hb-t"><span style={{ width: `${pct}%`, background: over ? '#B4432F' : 'var(--plum)' }} /></span><b>{n1(v)}{u}{g ? <span className="sub"> / {n1(g)}{u}</span> : ''}</b></div>; })}</div>
            <p className="hint" style={{ margin: '10px 0 0' }}>{t('Targets start at the standard nutrition-label Daily Values for 2,000 calories. Change them below to fit you.')}</p>
          </section>
        )}
        <section className="card"><h2>{editing ? t('Edit food') : t('Add food')}</h2><div className="rule" />
          <FoodForm key={editing?.id || 'new' + day} day={day} edit={editing} onDone={() => setEditing(null)} />
          {mine.length > 0 && !editing && <><div className="lbl" style={{ marginTop: 14 }}>{t('Add again')}</div><div className="chips">{mine.slice(0, 12).map((m) => <button key={m.name} className="chip" onClick={() => again(m)} data-notr>+ {m.name}</button>)}</div></>}
        </section>
        <section className="card"><h2>{day === T ? t('Today’s food') : t('Food for this day')}</h2><div className="rule" />
          {list.length ? MEALS.map((m) => { const l = list.filter((e) => e.meal === m); if (!l.length) return null; return (
            <div key={m} className="food-meal"><div className="card-head" style={{ margin: '0 0 4px' }}><b>{t(m)}</b>{!set.hide && <span className="sub">{Math.round(total(l, 'cal')).toLocaleString(loc())} {t('calories')}</span>}</div>
              {l.map((e) => (
                <div key={e.id} className="food-item">
                  <div className="food-item-main"><div><b data-notr>{e.name}</b> <span className="sub">{e.size ? `${e.servings !== 1 ? `${n1(e.servings)} × ` : ''}${e.size}` : e.servings === 1 ? t('1 serving') : t('{n} servings', { n: n1(e.servings) })}</span></div>
                    {!set.hide && <div className="sub">{e.cal != null ? `${Math.round(e.cal * e.servings).toLocaleString(loc())} ${t('calories')}` : ''}{e.cal != null && nutLine(e) ? ' · ' : ''}{nutLine(e)}</div>}</div>
                  <div className="row" style={{ gap: 6 }}><button className="linkish" onClick={() => { setEditing(e); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('Edit')}</button><button className="x" onClick={() => del(e.id)} aria-label={t('Delete this food?')}>×</button></div>
                </div>))}
            </div>); }) : <p className="empty" style={{ margin: 0 }}>{t('Nothing logged yet. Add what you eat above, or from the Today page.')}</p>}
        </section>
        {!set.hide && (
          <section className="card"><h2>{t('Last 7 days')}</h2><div className="rule" />
            <div className="food-week">{week.map((d, i) => { const k = key(d); return (
              <button key={k} className={k === day ? 'on' : ''} onClick={() => { setDay(k); setEditing(null); }} aria-label={`${fmtDate(k, { weekday: 'long' })}: ${Math.round(wkCal[i])} ${t('calories')}`}>
                <span className="fw-bar"><span style={{ height: `${(wkCal[i] / wkMax) * 100}%` }} /></span><b>{wkCal[i] ? Math.round(wkCal[i]).toLocaleString(loc()) : '–'}</b><span>{d.toLocaleDateString(loc(), { weekday: 'narrow' })}</span></button>); })}</div>
            {logged.length > 0 && <p className="hint" style={{ margin: '8px 0 0' }}>{t('Average on days you logged: {n} calories', { n: Math.round(logged.reduce((a, b) => a + b, 0) / logged.length).toLocaleString(loc()) })}</p>}
          </section>
        )}
        {mine.length > 0 && (
          <details className="card fold"><summary><b>{t('My foods')}</b><span className="sub">{mine.length}</span></summary>
            <p className="sub" style={{ marginTop: 8 }}>{t('Foods you’ve logged are saved here with their numbers, so adding them again is one tap.')}</p>
            {mine.map((m) => <div key={m.name} className="food-item"><div className="food-item-main"><b data-notr>{m.name}</b>{!set.hide && m.cal != null && <span className="sub"> · {Math.round(m.cal)} {t('calories')}</span>}{m.size && <span className="sub"> · {m.size}</span>}</div>
              <div className="row" style={{ gap: 6 }}><button className="btn small" onClick={() => again(m)}>{t('Add')}</button><button className="x" onClick={() => act.saveTool('foodMine', mine.filter((x) => x.name !== m.name))} aria-label={t('Remove')}>×</button></div></div>)}
          </details>
        )}
        <details className="card fold"><summary><b>{t('Settings')}</b></summary>
          <label className="ck" style={{ marginTop: 10 }}><input type="checkbox" checked={!!set.hide} onChange={(e) => act.saveTool('foodSet', { ...set, hide: e.target.checked })} /><span>{t('Hide calories and nutrition numbers (just log what I eat)')}</span></label>
          <p className="hint">{t('Helpful if counting numbers isn’t good for you right now, for example during eating disorder recovery.')}</p>
          {!set.hide && <><div className="lbl" style={{ marginTop: 12 }}>{t('My daily targets')}</div>
            <div className="food-nuts">{NUTS.map(([f, l, u]) => <label key={f}><span>{t(l)}{u && <span className="sub"> ({u})</span>}</span><input type="number" min="0" step="any" inputMode="decimal" defaultValue={set.goals?.[f] ?? ''} placeholder={goals[f] ? String(NUTS.find((x) => x[0] === f)![3] || '') : '—'} onBlur={(e) => setGoal(f, e.target.value)} /></label>)}</div>
            <p className="hint">{t('Leave a box empty to use the standard value. Talk with a doctor or dietitian about what’s right for you.')}</p></>}
        </details>
      </div>
    </div>
  );
}
