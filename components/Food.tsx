'use client';
// Food tracker: a quick add on Today, and the full log on the Food tab.
// Saved as tools.food = { 'YYYY-MM-DD': [entry, …] }, kept with no time limit; foods you've logged are remembered in
// tools.foodMine (per serving) so they can be added again in one tap. tools.foodSet holds daily targets, whether to
// show numbers, and the email address last used to share a report. The Rainbow Plate shares tools.rainbow with the worksheet.
import { useMemo, useState } from 'react';
import { addDays, fmtDate, fromKey, key, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { GUIDE, GUIDE_GROUPS, GuideFood, withFlavor, hasLabel } from '@/lib/foods';
import { CHECKED, findRestaurant, matchRestaurants, MenuItem } from '@/lib/restaurants';
import { RAINBOW } from '@/lib/rainbow';
import { BarcodeScanner, Scanned } from './Barcode';
import { useWW } from './store';
import { WeightCard, useWeight } from './Weight';

type Nut = { cal?: number; fat?: number; sat?: number; trans?: number; unsat?: number; carbs?: number; fiber?: number; sugar?: number; protein?: number; sodium?: number };
export type FoodEntry = Nut & { id: string; name: string; meal: string; servings: number; size?: string; at?: string; code?: string };
type Mine = Nut & { name: string; size?: string; n?: number; rb?: string; code?: string };
type FoodSet = { hide?: boolean; noWeight?: boolean; goals?: Partial<Record<keyof Nut, number>>; shareTo?: string };
// [field, label, unit, standard Daily Value on a 2,000-calorie label (0 = no Daily Value), is a limit]
const NUTS: [keyof Nut, string, string, number, boolean][] = [
  ['cal', 'Calories', '', 2000, false],
  ['fat', 'Total fat', 'g', 78, true],
  ['sat', 'Saturated fat', 'g', 20, true],
  ['trans', 'Trans fat', 'g', 0, true],
  ['unsat', 'Unsaturated fat', 'g', 0, false],
  ['carbs', 'Carbs', 'g', 275, false],
  ['fiber', 'Fiber', 'g', 28, false],
  ['sugar', 'Sugars', 'g', 0, true],
  ['protein', 'Protein', 'g', 50, false],
  ['sodium', 'Sodium', 'mg', 2300, true],
];
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h < 21 ? 'Dinner' : 'Snack'; };
const n1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString(loc());
const n0 = (v: number) => Math.round(v).toLocaleString(loc());
const numOr = (v: any) => (v === '' || v == null || isNaN(+v) ? undefined : Math.max(0, +v));
const total = (l: FoodEntry[], f: keyof Nut) => l.reduce((a, e) => a + (e[f] || 0) * (e.servings || 1), 0);
const sizeOf = (f: GuideFood) => `${t(f.serving)} (${f.g} ${f.ml ? 'ml' : 'g'})`;
// Protein drinks are logged with their flavor, e.g. “Premier Protein shake (Chocolate)”
const nameOf = (f: GuideFood, flavor?: string) => (flavor ? `${t(f.name)} (${t(flavor)})` : t(f.name));
const guideNums = (f: GuideFood): Nut => ({ cal: f.cal, fat: f.fat, sat: f.sat, unsat: f.unsat, carbs: f.carbs, fiber: f.fiber ?? undefined, sugar: f.sugar, protein: f.protein, sodium: f.sodium });

const useFood = () => {
  const { S, act } = useWW();
  const log = (S.tools.food || {}) as Record<string, FoodEntry[]>;
  const mine = (S.tools.foodMine || []) as Mine[];
  const set = (S.tools.foodSet || {}) as FoodSet;
  const rainbow = (S.tools.rainbow || {}) as { days?: Record<string, string[]>; own?: Record<string, string[]> };
  // Remember a food (per serving) so it can be added again quickly; most-used first
  const remember = (e: FoodEntry & { rb?: string }) => {
    const k = e.name.trim().toLowerCase(), old = mine.find((m) => m.name.toLowerCase() === k);
    const { id, meal, servings, at, ...per } = e; void id; void meal; void servings; void at;
    const next = [{ ...per, n: (old?.n || 0) + 1 }, ...mine.filter((m) => m.name.toLowerCase() !== k)].sort((a, b) => (b.n || 0) - (a.n || 0)).slice(0, 200);
    act.saveTool('foodMine', next);
  };
  const saveDay = (k: string, l: FoodEntry[]) => { const next = { ...log }; if (l.length) next[k] = l; else delete next[k]; act.saveTool('food', next); };
  // Fruits and vegetables color in the Rainbow Plate for that day
  const rbList = (k: string) => (rainbow.days || {})[k] || [];
  const setRb = (k: string, l: string[]) => act.saveTool('rainbow', { ...rainbow, days: { ...(rainbow.days || {}), [k]: l } });
  const tickRb = (k: string, name?: string) => { if (name && !rbList(k).includes(name)) setRb(k, [...rbList(k), name]); };
  return { log, mine, set, rainbow, remember, saveDay, rbList, setRb, tickRb, act };
};

/* ---------- The form (used on Today in short form, and on the Food tab in full) ---------- */
function FoodForm({ day, edit, onDone, compact }: { day: string; edit?: FoodEntry | null; onDone?: () => void; compact?: boolean }) {
  const { log, mine, set, remember, saveDay, tickRb } = useFood();
  const { toast } = useWW();
  const blank = { name: '', meal: mealNow(), servings: '1', size: '' } as Record<string, string>;
  const [v, setV] = useState<Record<string, string>>(() => edit ? { name: edit.name, meal: edit.meal, servings: String(edit.servings), size: edit.size || '', ...Object.fromEntries(NUTS.map(([f]) => [f, edit[f] == null ? '' : String(edit[f])])) } : blank);
  const [more, setMore] = useState(!!edit || !compact);
  const [pick, setPick] = useState<GuideFood | null>(null);
  const [sel, setSel] = useState('');
  const [flavor, setFlavor] = useState('');
  const [scan, setScan] = useState(false);
  // Eating out: the restaurant chosen or typed, and the menu item picked there ("section:item")
  const [out, setOut] = useState(false);
  const [place, setPlace] = useState('');
  const [dish, setDish] = useState('');
  const rest = out ? findRestaurant(place) : undefined;
  const dishOf = (val: string): MenuItem | undefined => { if (!rest || !val) return undefined; const [a, b] = val.split(':').map(Number); return rest.sections[a]?.items[b]; };
  const picked = dishOf(dish);
  const pickPlace = (x: string) => { setPlace(x); setDish(''); };
  const pickDish = (val: string) => {
    setDish(val); const m = dishOf(val); if (!m || !rest) return;
    setPick(null); setSel(''); setFlavor(''); setCode('');
    fill({ ...m, name: `${m.name} (${rest.name})`, size: m.serving }); up('servings', '1');
  };
  const [code, setCode] = useState(edit?.code || '');
  const up = (k: string, x: string) => setV((o) => ({ ...o, [k]: x }));
  const fill = (o: Nut & { name: string; size?: string }) => setV((p) => ({ ...p, name: o.name, size: o.size || '', ...Object.fromEntries(NUTS.map(([f]) => [f, o[f] == null ? '' : String(o[f])])) }));
  // Picking a food you've logged before fills in its numbers
  const pickName = (name: string) => {
    up('name', name); if (code && !v.name) setCode('');
    if (picked && rest && name !== `${picked.name} (${rest.name})`) setDish('');
    if (pick && name !== nameOf(pick, flavor)) { setPick(null); setSel(''); }
    const m = mine.find((x) => x.name.toLowerCase() === name.trim().toLowerCase());
    if (m) fill(m);
  };
  // Picking from the list of common foods fills in its approximate numbers
  const pickGuide = (val: string) => {
    setSel(val); setDish('');
    if (!val) { setPick(null); return; }
    setCode('');
    if (val.startsWith('m:')) { const m = mine[+val.slice(2)]; setPick(null); setFlavor(''); if (m) { fill(m); up('servings', '1'); if (m.code) setCode(m.code); } return; }
    const [c, i] = val.split(':').map(Number), f = GUIDE[c].foods[i];
    const fl = f.flavors?.[0] || ''; setFlavor(fl);
    setPick(f); fill({ name: nameOf(f, fl), size: sizeOf(f), ...guideNums(withFlavor(f, fl)) }); up('servings', '1');
  };
  // A new flavor brings that flavor's own label numbers
  const pickFlavor = (fl: string) => { if (!pick) return; setFlavor(fl); fill({ name: nameOf(pick, fl), size: sizeOf(pick), ...guideNums(withFlavor(pick, fl)) }); };
  const shown = pick ? withFlavor(pick, flavor) : null;
  // A scanned barcode: foods scanned before come straight from My foods
  const scanLocal = (c: string): Scanned | null => { const m = mine.find((x) => x.code === c); return m ? { ...m, code: c } : null; };
  const onScan = (s: Scanned) => {
    setScan(false); setDish(''); setPick(null); setSel(''); setFlavor(''); setCode(s.code);
    fill(s); up('servings', '1'); setMore(true);
    toast(s.per100 ? t('Found {x}. Numbers are per 100 g, so set your servings to match.', { x: s.name }) : t('Found {x}', { x: s.name }));
  };
  const save = (e?: any) => {
    e?.preventDefault();
    if (!v.name.trim()) { toast(t('What did you eat?')); return; }
    // At a restaurant we don't have a menu for, keep its name with the food
    const at = out && !edit && !picked ? (rest?.name || place.trim()) : '';
    const name = at && !v.name.toLowerCase().includes(at.toLowerCase()) ? `${v.name.trim()} (${at})` : v.name.trim();
    const entry: FoodEntry = { id: edit?.id || uid(), ...(code ? { code } : {}), name: name.slice(0, 80), meal: v.meal, servings: Math.max(0.1, +v.servings || 1), size: v.size.trim().slice(0, 40), at: edit?.at || new Date().toISOString(), ...Object.fromEntries(NUTS.map(([f]) => [f, numOr(v[f])])) };
    const l = log[day] || [];
    saveDay(day, edit ? l.map((x) => (x.id === edit.id ? entry : x)) : [...l, entry]);
    const known = mine.find((m) => m.name.toLowerCase() === entry.name.toLowerCase());
    const rb = pick?.rb || known?.rb;
    remember({ ...entry, rb }); if (!edit) tickRb(day, rb);
    setV({ ...blank, meal: v.meal }); setCode(''); setPick(null); setSel(''); setFlavor(''); setDish(''); if (compact) setMore(false);
    toast(edit ? t('Food updated') : known || pick ? t('Added {x}', { x: entry.name }) : t('Added {x}. Saved to My foods for next time.', { x: entry.name }));
    onDone?.();
  };
  const numField = (f: keyof Nut, label: string, unit: string) => (
    <label key={f}><span>{t(label)}{unit && <span className="sub"> ({unit})</span>}</span><input type="number" min="0" step="any" inputMode="decimal" value={v[f] || ''} placeholder="0" onChange={(e) => up(f, e.target.value)} /></label>);
  return (
    <form className="food-form" onSubmit={save}>
      {!edit && <button type="button" className="btn scan-btn" onClick={() => setScan(true)}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13 8v8M16.5 8v8"/></svg>{t('Scan a barcode')}</button>}
      {scan && <BarcodeScanner onFound={onScan} onClose={() => setScan(false)} local={scanLocal} />}
      {!edit && <button type="button" className="btn scan-btn" aria-expanded={out} onClick={() => { setOut(!out); setDish(''); }}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 3v18M17 21v-7h-3V8c0-3 1.5-5 3-5z"/></svg>{out ? t('Hide restaurants') : t('Eating out? Choose a restaurant')}</button>}
      {!edit && out && (
        <div className="food-out">
          <label>{t('Restaurant')}<input type="text" maxLength={40} value={place} autoComplete="off" placeholder={t('Tap one below, or type it in')} onChange={(e) => pickPlace(e.target.value)} /></label>
          {!rest && [false, true].map((un) => { const l = matchRestaurants(place).filter((r) => !!r.unchecked === un); return l.length > 0 && <div key={String(un)} className="out-group">
            {un && <span className="unchecked">{t('Not checked with the restaurant yet.')}</span>}
            <div className="chips" data-notr>{l.map((r) => <button type="button" key={r.id} className="chip" onClick={() => pickPlace(r.name)}>{r.name}</button>)}</div></div>; })}
          {!rest && place.trim() && !matchRestaurants(place).length && <p className="hint">{t('We don’t have this menu yet. Type what you ate below, and we’ll save it with the restaurant’s name.')}</p>}
          {rest && <>
            <label>{t('Menu')}<select value={dish} onChange={(e) => pickDish(e.target.value)}>
              <option value="">{t('Choose what you had')}</option>
              {rest.sections.map((s, a) => <optgroup key={s.name} label={t(s.name)}>{s.items.map((m, b) => <option key={m.name} value={`${a}:${b}`}>{m.name}{m.unchecked && !rest.unchecked ? ` (${t('Not checked with the restaurant yet.').replace(/[.。।]$/, '')})` : ''}</option>)}</optgroup>)}
            </select></label>
            {rest.note && <p className="hint">{t(rest.note)}</p>}
            {picked && <div className="food-info"><b data-notr>{picked.name}</b> · <span data-notr>{picked.serving}</span>{picked.unchecked && <> <span className="unchecked">{t('Not checked with the restaurant yet.')}</span></>}
              {!set.hide && <><div>{picked.cal == null ? '—' : n0(picked.cal)} {t('calories')} · <b>{picked.protein == null ? '—' : n1(picked.protein) + ' g'}</b> {t('protein')} · <b>{picked.sugar == null ? '—' : n1(picked.sugar) + ' g'}</b> {t('sugar')} · {picked.fiber == null ? '—' : n1(picked.fiber) + ' g'} {t('fiber')}</div>
                {(['cal', 'fat', 'sat', 'carbs', 'fiber', 'sugar', 'protein', 'sodium'] as const).some((k) => picked[k] == null) && <div className="sub">{t('A dash or blank means the guide says “less than 1,” or we don’t have that number yet.')}</div>}</>}</div>}
            {(picked ? picked.unchecked : rest.unchecked) ? (!picked && <p className="hint"><span className="unchecked">{t('Not checked with the restaurant yet.')}</span></p>) : <p className="hint"><a href={rest.src} target="_blank" rel="noopener noreferrer">{t('From the restaurant’s own nutrition information.')}</a>{rest.dated && <> {t('Their guide is dated {d}.', { d: rest.dated.length > 7 ? fmtDate(rest.dated, { month: 'short', day: 'numeric', year: 'numeric' }) : fmtDate(rest.dated + '-01', { month: 'long', year: 'numeric' }) })}</>} {t('Numbers checked {d}.', { d: fmtDate(CHECKED, { month: 'short', day: 'numeric', year: 'numeric' }) })}</p>}
            <p className="hint">{t('Restaurants change their recipes, so check with them if you have allergies or a medical diet.')}</p>
            <button type="button" className="linkish" onClick={() => pickPlace('')}>{t('Choose a different restaurant')}</button>
          </>}
        </div>)}
      {!edit && !out && (
        <label className="food-pick"><span>{t('Choose a common food')} <span className="sub">{t('(optional)')}</span></span>
          <select value={sel} onChange={(e) => pickGuide(e.target.value)}>
            <option value="">{t('Pick from the list, or type your own below')}</option>
            {mine.length > 0 && <optgroup label={t('My foods')}>{[...mine].map((m, i) => ({ m, i })).sort((a, b) => a.m.name.localeCompare(b.m.name)).map(({ m, i }) => <option key={'m' + m.name} value={`m:${i}`}>{m.name}</option>)}</optgroup>}
            {GUIDE.map((c, ci) => <optgroup key={c.id} label={t(c.name)}>{c.foods.map((f, fi) => <option key={f.name} value={`${ci}:${fi}`}>{t(f.name)}</option>)}</optgroup>)}
          </select></label>)}
      {pick && (
        <div className="food-info"><b>{t(pick.name)}</b> · {sizeOf(pick)}
          {!set.hide && shown && <div>{n0(shown.cal)} {t('calories')} · <b>{n1(shown.protein)} g</b> {t('protein')} · <b>{n1(shown.sugar)} g</b> {t('sugar')}{shown.fiber != null && <> · {n1(shown.fiber)} g {t('fiber')}</>}</div>}
          {pick.flavors && <label className="food-flavor">{t('Flavor')}<select value={flavor} onChange={(e) => pickFlavor(e.target.value)}>{pick.flavors.map((x) => <option key={x} value={x}>{t(x)}</option>)}<option value="">{t('Other flavor')}</option></select></label>}
          <div className="sub">{!pick.flavors ? t('Approximate, for one typical serving. Change any number to match your label.') : hasLabel(pick, flavor) ? t('From the label for this flavor.') : t('We don’t have this flavor’s label yet, so these are this drink’s usual numbers. Check your bottle.')}</div></div>)}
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
      ) : !set.hide && <button type="button" className="linkish" style={{ marginTop: 6 }} onClick={() => setMore(true)}>{t('+ Fats, carbs, sugar, protein, sodium, fiber')}</button>}
      <div className="row" style={{ gap: 8, marginTop: 10 }}>
        <button className="btn primary" type="submit">{edit ? t('Save changes') : t('Add food')}</button>
        {edit && <button type="button" className="btn" onClick={onDone}>{t('Cancel')}</button>}
      </div>
    </form>
  );
}

/* ---------- Today: quick add ---------- */
export function FoodQuickAdd() {
  const { setView, toast } = useWW();
  const { log, mine, set, remember, saveDay, tickRb } = useFood();
  const { T } = today();
  const day = log[T] || [];
  const again = (m: Mine) => { const e = { ...m, id: uid(), meal: mealNow(), servings: 1, at: new Date().toISOString() } as FoodEntry & Mine; delete e.n; delete e.rb; saveDay(T, [...day, e]); remember({ ...e, rb: m.rb }); tickRb(T, m.rb); toast(t('Added {x}', { x: m.name })); };
  return (
    <section className="card food-quick">
      <div className="card-head"><h2>{t('Food')}</h2><button className="linkish" onClick={() => { try { localStorage.setItem('ww-phys-tab', 'food'); } catch {} setView('food'); }}>{t('Food log')} ›</button></div>
      {day.length > 0 && <p className="sub" style={{ margin: '0 0 8px' }}>{day.length === 1 ? t('1 item today') : t('{n} items today', { n: day.length })}{!set.hide && <> · <b>{n0(total(day, 'cal'))}</b> {t('calories')}{total(day, 'protein') > 0 && <> · {n1(total(day, 'protein'))} g {t('protein')}</>}</>}</p>}
      {mine.length > 0 && <div className="chips" style={{ marginBottom: 8 }}>{mine.slice(0, 5).map((m) => <button key={m.name} className="chip" onClick={() => again(m)} data-notr>+ {m.name}</button>)}</div>}
      <FoodForm day={T} compact />
    </section>
  );
}

/* ---------- Rainbow Plate (the same data as the worksheet in Resources) ---------- */
function RainbowCard({ day }: { day: string }) {
  const { rainbow, rbList, setRb } = useFood();
  const { setIntent, setView } = useWW();
  const { T } = today();
  const eaten = rbList(day), own = rainbow.own || {};
  const foodsOf = (c: typeof RAINBOW[number]) => [...c.foods, ...(own[c.id] || [])];
  const done = RAINBOW.filter((c) => eaten.some((f) => foodsOf(c).includes(f)));
  const toggle = (f: string) => setRb(day, eaten.includes(f) ? eaten.filter((x) => x !== f) : [...eaten, f]);
  const C = 70, R = 64, r0 = 22, n = RAINBOW.length, P0 = (rad: number, a: number) => [C + rad * Math.sin(a), C - rad * Math.cos(a)];
  const slice = (i: number) => { const a0 = (i / n) * 2 * Math.PI + 0.02, a1 = ((i + 1) / n) * 2 * Math.PI - 0.02; const [x0, y0] = P0(R, a0), [x1, y1] = P0(R, a1), [x2, y2] = P0(r0, a1), [x3, y3] = P0(r0, a0); return `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`; };
  return (
    <section className="card">
      <div className="card-head"><h2>{day === T ? t('Today’s plate') : t('Rainbow Plate')}</h2><button className="linkish" onClick={() => { setIntent({ tool: 'rainbow' }); setView('resources'); }}>{t('Full Rainbow Plate')} ›</button></div>
      <div className="rule" />
      <div className="rb-top">
        <svg className="rb-plate small" viewBox="0 0 140 140" role="img" aria-label={t('{n} of 6 colors', { n: done.length })}>
          <circle cx={C} cy={C} r={69} fill="var(--surface)" stroke="var(--line)" strokeWidth={2} />
          {RAINBOW.map((c, i) => <path key={c.id} d={slice(i)} fill={c.color} opacity={done.includes(c) ? 1 : 0.16} />)}
          <text x={C} y={C + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="var(--ink)">{done.length}/6</text>
        </svg>
        <div><p className="sub" style={{ margin: '0 0 8px' }}>{t('Different colors in fruits and vegetables bring different nutrients. Tap a food when you eat it. Fruits and vegetables you add from the food list color in your plate on their own.')}</p>
          <div className="rb-legend">{RAINBOW.map((c) => <div key={c.id} className={done.includes(c) ? 'on' : ''}><i style={{ background: c.color }} /><span>{t(c.name)}</span>{done.includes(c) && <b>✓</b>}</div>)}</div></div>
      </div>
      {RAINBOW.map((c) => { const on = done.includes(c); return (
        <details key={c.id} className="rb-fold" style={{ ['--c' as any]: c.color }}>
          <summary><i className="rb-sw" />{t(c.name)}{on && <span className="tag used">✓</span>}</summary>
          <p className="sub" style={{ margin: '4px 0 8px' }}>{t(c.why)}</p>
          <div className="chips">{foodsOf(c).map((f) => <button key={f} className="chip" aria-pressed={eaten.includes(f)} onClick={() => toggle(f)}>{t(f)}</button>)}</div>
        </details>); })}
    </section>
  );
}

/* ---------- Food guide: approximate numbers for common foods ---------- */
function FoodGuide({ onAdd, hide }: { onAdd: (f: GuideFood, flavor?: string) => void; hide?: boolean }) {
  const [cat, setCat] = useState('meat');
  const [fl, setFl] = useState<Record<string, string>>({});
  const [sort, setSort] = useState('az');
  const c = GUIDE.find((x) => x.id === cat)!;
  const foods = [...c.foods].sort((a, b) => sort === 'protein' ? b.protein - a.protein : sort === 'sugar' ? a.sugar - b.sugar : sort === 'fiber' ? (b.fiber || 0) - (a.fiber || 0) : t(a.name).localeCompare(t(b.name), loc()));
  return (
    <section className="card"><h2>{t('Food guide')}</h2><div className="rule" />
      <p className="sub" style={{ margin: '0 0 10px' }}>{t('Not sure what’s in something? Here are approximate numbers for one typical serving of common foods. Tap Add to log it.')}</p>
      {GUIDE_GROUPS.map(([g, ids]) => (
        <div key={g} className="fg-group"><span className="lbl">{t(g)}</span>
          <div className="chips">{ids.map((id) => <button key={id} className="chip" aria-pressed={cat === id} onClick={() => setCat(id)}>{t(GUIDE.find((x) => x.id === id)!.name)}</button>)}</div></div>))}
      {!hide && <label className="fg-sort">{t('Sort by')}<select value={sort} onChange={(e) => setSort(e.target.value)}>
        <option value="az">{t('Name')}</option><option value="protein">{t('Most protein')}</option><option value="sugar">{t('Least sugar')}</option><option value="fiber">{t('Most fiber')}</option></select></label>}
      <div className="fg-list">{foods.map((f0) => { const sel = f0.flavors ? (fl[f0.name] ?? f0.flavors[0]) : undefined, f = withFlavor(f0, sel); return (
        <div key={f.name} className="food-item">
          <div className="food-item-main"><div><b>{t(f.name)}</b> <span className="sub">{sizeOf(f)}</span></div>
            {!hide && <div className="sub">{n0(f.cal)} {t('calories')} · <b>{n1(f.protein)} g</b> {t('protein')} · <b>{n1(f.sugar)} g</b> {t('sugar')}{f.fiber != null && <> · {n1(f.fiber)} g {t('fiber')}</>}</div>}</div>
          <div className="fg-add">{f.flavors && <select value={sel} onChange={(e) => setFl({ ...fl, [f.name]: e.target.value })} aria-label={t('Flavor')}>{f.flavors.map((x) => <option key={x} value={x}>{t(x)}</option>)}</select>}
            <button className="btn small" onClick={() => onAdd(f0, sel)}>+ {t('Add')}</button></div>
        </div>); })}</div>
      {cat === 'drinks' ? <p className="hint" style={{ margin: '10px 0 0' }}>{t('Numbers come from each flavor’s nutrition label (via the Open Food Facts database), rounded. Brands sometimes change recipes, so check your bottle.')}</p> : <p className="hint" style={{ margin: '10px 0 0' }}>{t('Values are rounded from USDA nutrition data. Meat, fish, beans and grains are cooked. Brands and recipes vary, and canned foods often have more sodium unless labeled “no salt added.”')}</p>}
    </section>
  );
}

/* ---------- Report: print, save as PDF, download, or email to a doctor ---------- */
const RANGES: [string, string, number][] = [['7', 'Last 7 days', 7], ['30', 'Last 30 days', 30], ['90', 'Last 3 months', 91], ['182', 'Last 6 months', 182], ['365', 'Last year', 365], ['custom', 'Choose dates', 0]];
function FoodReport({ goals }: { goals: Record<keyof Nut, number> }) {
  const { log, set, act } = useFood();
  const { profile, toast } = useWW();
  const { w: wt, entries: wAll, unit: wUnit } = useWeight();
  const { T, TODAY } = today();
  const [range, setRange] = useState('30');
  const [from, setFrom] = useState(key(addDays(TODAY, -29)));
  const [to, setTo] = useState(T);
  const [each, setEach] = useState(true);
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState(set.shareTo || '');
  const r = RANGES.find((x) => x[0] === range)!;
  const a = range === 'custom' ? (from <= to ? from : to) : key(addDays(TODAY, 1 - r[2])), b = range === 'custom' ? (from <= to ? to : from) : T;
  const days = useMemo(() => Object.keys(log).filter((k) => k >= a && k <= b && log[k].length).sort(), [log, a, b]);
  const can = days.length > 0 || (!set.hide && !set.noWeight && wAll.some((x) => x.d >= a && x.d <= b));
  const nDays = Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 864e5) + 1;
  const hide = !!set.hide;
  const wIn = hide || set.noWeight ? [] : wAll.filter((x) => x.d >= a && x.d <= b);
  const avg = (f: keyof Nut) => days.length ? days.reduce((s, k) => s + total(log[k], f), 0) / days.length : 0;
  const unitOf = (f: keyof Nut) => NUTS.find((x) => x[0] === f)![2];
  const fmtV = (f: keyof Nut, v: number) => f === 'cal' || f === 'sodium' ? n0(v) : n1(v);
  const period = `${fmtDate(a)} – ${fmtDate(b)}`;
  const who = profile?.display_name || '';
  const fname = `wellwheel-food-${a}-to-${b}`;

  const csvText = () => {
    const q = (x: any) => { const s = String(x ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const head = [t('Date'), t('Meal'), t('Food'), t('Servings'), t('Serving size'), ...(hide ? [] : NUTS.map(([, l, u]) => `${t(l)}${u ? ` (${u})` : ''}`))];
    const rows: any[][] = [head];
    days.forEach((k) => {
      log[k].forEach((e) => rows.push([k, t(e.meal), e.name, e.servings, e.size || '', ...(hide ? [] : NUTS.map(([f]) => e[f] == null ? '' : Math.round(e[f]! * e.servings * 10) / 10))]));
      if (!hide) rows.push([k, '', t('Daily total'), '', '', ...NUTS.map(([f]) => Math.round(total(log[k], f) * 10) / 10)]);
    });
    wIn.forEach((x) => rows.push([x.d, '', t('Weight'), '', `${x.w} ${wUnit}`]));
    return '\uFEFF' + rows.map((x) => x.map(q).join(',')).join('\r\n');
  };
  const csvBlob = () => new Blob([csvText()], { type: 'text/csv;charset=utf-8' });
  const download = () => { const el = document.createElement('a'); el.href = URL.createObjectURL(csvBlob()); el.download = fname + '.csv'; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(el.href), 2000); };
  const print = () => { setShow(true); setTimeout(() => window.print(), 150); };
  const summary = () => {
    const L: string[] = [t('Food report from WellWheel'), ...(who ? [`${t('Name')}: ${who}`] : []), `${t('Dates')}: ${period}`, t('{n} of {x} days logged', { n: days.length, x: nDays }), ''];
    if (!hide && days.length) {
      L.push(t('Daily average on days logged:'));
      NUTS.forEach(([f, l]) => { if (days.some((k) => log[k].some((e) => e[f] != null))) L.push(`  ${t(l)}: ${fmtV(f, avg(f))}${unitOf(f) ? ' ' + unitOf(f) : ''}`); });
      L.push('', t('Day by day:'));
    }
    if (wIn.length) {
      L.push(t('Weight:'));
      if (wt.start != null) L.push(`  ${t('Start')}: ${n1(wt.start)} ${wUnit} (${fmtDate(wt.startDate || '')})${wt.goal != null ? ` · ${t('Goal')}: ${n1(wt.goal)} ${wUnit}` : ''}`);
      wIn.forEach((x) => L.push(`  ${fmtDate(x.d)}: ${n1(x.w)} ${wUnit}`));
      L.push('');
    }
    const rest: string[] = [];
    [...days].reverse().forEach((k) => {
      const l = log[k], d = fmtDate(k, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      rest.push(hide ? `${d}: ${l.map((e) => e.name).join(', ')}` : `${d}: ${n0(total(l, 'cal'))} ${t('calories')} · ${t('protein')} ${n1(total(l, 'protein'))} g · ${t('sugar')} ${n1(total(l, 'sugar'))} g · ${t('Sodium')} ${n0(total(l, 'sodium'))} mg`);
    });
    let body = L.join('\r\n'), i = 0;
    for (; i < rest.length && body.length + rest[i].length < 1600; i++) body += '\r\n' + rest[i];
    if (i < rest.length) body += '\r\n' + t('…and {n} more days. The full report is in the attached PDF or spreadsheet.', { n: rest.length - i });
    return body + '\r\n\r\n' + t('Sent from WellWheel');
  };
  const openEmail = () => {
    const to = email.trim();
    if (to !== (set.shareTo || '')) act.saveTool('foodSet', { ...set, shareTo: to });
    window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(t('My food log: {x}', { x: period }))}&body=${encodeURIComponent(summary())}`;
  };
  const file = typeof File !== 'undefined' ? () => new File([csvBlob()], fname + '.csv', { type: 'text/csv' }) : null;
  const canShareFile = typeof navigator !== 'undefined' && !!(navigator as any).canShare && !!file && (() => { try { return (navigator as any).canShare({ files: [file()] }); } catch { return false; } })();
  const shareFile = async () => { try { await navigator.share({ title: t('My food log: {x}', { x: period }), text: summary(), files: [file!()] } as any); } catch (e: any) { if (e?.name !== 'AbortError') toast(t('Sharing didn’t work on this device. Try Download instead.')); } };

  return (
    <>
      <section className="card no-print"><h2>{t('Share with your doctor')}</h2><div className="rule" />
        <p className="sub" style={{ margin: '0 0 10px' }}>{t('Everything you log is kept, so you can look back a year or more. Make a report for any time period to print, save as a PDF, or email to a doctor, dietitian or anyone you choose.')}</p>
        <div className="food-row two">
          <label>{t('Time period')}<select value={range} onChange={(e) => setRange(e.target.value)}>{RANGES.map(([id, l]) => <option key={id} value={id}>{t(l)}</option>)}</select></label>
          {range === 'custom' && <><label>{t('From')}<input type="date" value={from} max={T} onChange={(e) => setFrom(e.target.value)} /></label><label>{t('To')}<input type="date" value={to} max={T} onChange={(e) => setTo(e.target.value)} /></label></>}
        </div>
        {!hide && <label className="ck" style={{ marginTop: 8 }}><input type="checkbox" checked={each} onChange={(e) => setEach(e.target.checked)} /><span>{t('List each food, not just daily totals')}</span></label>}
        <p className="sub" style={{ margin: '8px 0' }}><b>{t('{n} of {x} days logged', { n: days.length, x: nDays })}</b> · {period}</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn primary small" onClick={print} disabled={!can}>🖨 {t('Print or save as PDF')}</button>
          <button className="btn small" onClick={download} disabled={!can}>⬇ {t('Download spreadsheet (CSV)')}</button>
          <button className="btn small" onClick={() => setShow(!show)} disabled={!can}>{show ? t('Hide report') : t('Show report')}</button>
        </div>
        <div className="lbl" style={{ marginTop: 14 }}>{t('Email it')}</div>
        <div className="row wrap" style={{ gap: 8 }}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('Doctor’s email (optional)')} aria-label={t('Doctor’s email (optional)')} style={{ flex: '1 1 220px' }} />
          <button className="btn small" onClick={openEmail} disabled={!can}>✉ {t('Open email')}</button>
          {canShareFile && <button className="btn small" onClick={shareFile} disabled={!can}>{t('Share the spreadsheet…')}</button>}
        </div>
        <p className="hint">{t('Your email app opens with a summary written in. To send the full report, save it as a PDF or download the spreadsheet, then attach it. WellWheel never sends your information anywhere on its own.')}</p>
        <p className="hint" style={{ marginBottom: 0 }}>{t('Using MyChart or another patient portal? Portals don’t let other apps send messages for you, but you can save the report as a PDF and attach it to a message to your care team in the portal.')}</p>
      </section>
      {show && can && (
        <section className="card food-report">
          <h2>{t('Food report')}</h2>
          <p className="sub" style={{ margin: '2px 0 10px' }}>{who && <><b data-notr>{who}</b> · </>}{period} · {t('{n} of {x} days logged', { n: days.length, x: nDays })}</p>
          {!hide && days.length > 0 && <>
            <div className="lbl">{t('Daily average on days logged:')}</div>
            <div className="fr-scroll"><table className="fr-table"><thead><tr><th></th><th>{t('Average')}</th><th>{t('Target')}</th></tr></thead>
              <tbody>{NUTS.map(([f, l, u]) => <tr key={f}><td>{t(l)}</td><td>{fmtV(f, avg(f))}{u && ` ${u}`}</td><td>{goals[f] ? `${fmtV(f, goals[f])}${u ? ` ${u}` : ''}` : '—'}</td></tr>)}</tbody></table></div>
            <div className="lbl" style={{ marginTop: 14 }}>{t('Day by day:')}</div>
            <div className="fr-scroll"><table className="fr-table wide"><thead><tr><th>{t('Date')}</th>{NUTS.map(([f, l, u]) => <th key={f}>{t(l)}{u && <span className="sub"> ({u})</span>}</th>)}</tr></thead>
              <tbody>{days.map((k) => <tr key={k}><td>{fmtDate(k, { weekday: 'short', month: 'short', day: 'numeric' })}</td>{NUTS.map(([f]) => <td key={f}>{fmtV(f, total(log[k], f))}</td>)}</tr>)}</tbody></table></div>
          </>}
          {wIn.length > 0 && <>
            <div className="lbl" style={{ marginTop: 14 }}>{t('Weight')}</div>
            <p className="sub" style={{ margin: '2px 0 4px' }}>{wt.start != null && <>{t('Start')}: {n1(wt.start)} {wUnit} ({fmtDate(wt.startDate || '')})</>}{wt.goal != null && <> · {t('Goal')}: {n1(wt.goal)} {wUnit}</>}</p>
            <div className="fr-scroll"><table className="fr-table"><tbody>{wIn.map((x) => <tr key={x.id}><td>{fmtDate(x.d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</td><td>{n1(x.w)} {wUnit}</td></tr>)}</tbody></table></div>
          </>}
          {(each || hide) && days.length > 0 && <>
            <div className="lbl" style={{ marginTop: 14 }}>{t('Foods by day')}</div>
            {days.map((k) => (
              <div key={k} className="fr-day"><b>{fmtDate(k, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</b>
                <ul>{MEALS.flatMap((m) => log[k].filter((e) => e.meal === m).map((e) => (
                  <li key={e.id}><span className="sub">{t(m)}:</span> <span data-notr>{e.name}</span>{e.size ? ` · ${e.servings !== 1 ? `${n1(e.servings)} × ` : ''}${e.size}` : e.servings !== 1 ? ` · ${t('{n} servings', { n: n1(e.servings) })}` : ''}{!hide && e.cal != null ? ` · ${n0(e.cal * e.servings)} ${t('calories')}` : ''}</li>)))}</ul></div>))}
          </>}
          <p className="hint" style={{ marginBottom: 0 }}>{t('Made with WellWheel. Numbers are what the person entered or approximate values, not a medical record.')}</p>
        </section>
      )}
    </>
  );
}

/* ---------- Food tab ---------- */
export function FoodPage({ embedded = false }: { embedded?: boolean } = {}) {
  const { log, mine, set, remember, saveDay, tickRb, act } = useFood();
  const { toast } = useWW();
  const { T, TODAY } = today();
  const [day, setDay] = useState(T);
  const [editing, setEditing] = useState<FoodEntry | null>(null);
  const list = log[day] || [];
  const goals = { ...Object.fromEntries(NUTS.map(([f, , , dv]) => [f, dv])), ...(set.goals || {}) } as Record<keyof Nut, number>;
  const go = (k: string) => { if (k && k <= T) { setDay(k); setEditing(null); } };
  const shift = (d: number) => go(key(addDays(fromKey(day), d)));
  const del = (id: string) => { if (!confirm(t('Delete this food?'))) return; saveDay(day, list.filter((x) => x.id !== id)); };
  const add = (e: FoodEntry, rb?: string) => { saveDay(day, [...list, e]); remember({ ...e, rb }); tickRb(day, rb); toast(t('Added {x}', { x: e.name })); };
  const again = (m: Mine) => { const e = { ...m, id: uid(), meal: mealNow(), servings: 1, at: new Date().toISOString() } as FoodEntry & Mine; delete e.n; delete e.rb; add(e, m.rb); };
  const addGuide = (f: GuideFood, flavor?: string) => add({ id: uid(), name: nameOf(f, flavor), meal: mealNow(), servings: 1, size: sizeOf(f), at: new Date().toISOString(), ...guideNums(withFlavor(f, flavor)) }, f.rb);
  const week = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6));
  const wkCal = week.map((d) => total(log[key(d)] || [], 'cal')), wkMax = Math.max(goals.cal || 0, ...wkCal, 1);
  const logged = wkCal.filter((_, i) => (log[key(week[i])] || []).length);
  const setGoal = (f: keyof Nut, x: string) => act.saveTool('foodSet', { ...set, goals: { ...(set.goals || {}), [f]: numOr(x) } });
  const nutLine = (e: FoodEntry) => NUTS.slice(1).filter(([f]) => e[f] != null).map(([f, l, u]) => `${t(l)} ${n1((e[f] || 0) * e.servings)}${u}`).join(' · ');
  return (
    <div className="food-page">
      <header className={`top no-print${embedded ? ' food-embed-head' : ''}`}><div>{!embedded && <><div className="brand">{t('Food')}</div><h1>{t('Food log')}</h1></>}
        <div className="food-daynav"><button className="btn small" onClick={() => shift(-1)} aria-label={t('Previous day')}>‹</button>
          <b>{day === T ? t('Today') : fmtDate(day, { weekday: 'long', month: 'short', day: 'numeric', year: fromKey(day).getFullYear() !== TODAY.getFullYear() ? 'numeric' : undefined })}</b>
          <button className="btn small" onClick={() => shift(1)} disabled={day >= T} aria-label={t('Next day')}>›</button>
          <label className="food-goto"><span className="sub">{t('Go to a date')}</span><input type="date" value={day} max={T} onChange={(e) => go(e.target.value)} /></label>
          {day !== T && <button className="linkish" onClick={() => go(T)}>{t('Back to today')}</button>}</div></div></header>
      <div className="stack">
        {/* Hiding calories hides weight too, so that box shows as on and can't be changed until calories are back */}
        <section className="card food-hide no-print">
          <label className="ck"><input type="checkbox" checked={!!set.hide} onChange={(e) => act.saveTool('foodSet', { ...set, hide: e.target.checked, ...(e.target.checked ? { noWeight: true } : {}) })} /><span>{t('Hide calories and nutrition numbers (just log what I eat)')}</span></label>
          <label className="ck"><input type="checkbox" checked={!!set.hide || !!set.noWeight} disabled={!!set.hide} onChange={(e) => act.saveTool('foodSet', { ...set, noWeight: e.target.checked })} /><span>{t('Hide weight tracking')}</span></label>
          <p className="hint">{t('Turn this on if focusing on weight or your body isn’t good for you right now. Anything you saved stays private and comes back if you turn it off.')}</p>
        </section>
        {!set.hide && (
          <section className="card no-print">
            <div className="food-big"><b>{n0(total(list, 'cal'))}</b><span>{t('calories')}{goals.cal ? ` / ${n0(goals.cal)}` : ''}</span></div>
            <div className="food-bars">{NUTS.slice(1).map(([f, l, u, , limit]) => { const v = total(list, f), g = goals[f] || 0, pct = g ? Math.min(100, (v / g) * 100) : 0, over = limit && g && v > g;
              return <div key={f}><span>{t(l)}</span><span className="hb-t"><span style={{ width: `${pct}%`, background: over ? '#B4432F' : 'var(--plum)' }} /></span><b>{n1(v)}{u}{g ? <span className="sub"> / {n1(g)}{u}</span> : ''}</b></div>; })}</div>
            <p className="hint" style={{ margin: '10px 0 0' }}>{t('Targets start at the standard nutrition-label Daily Values for 2,000 calories. Change them below to fit you.')}</p>
          </section>
        )}
        <section className="card no-print"><h2>{editing ? t('Edit food') : t('Add food')}</h2><div className="rule" />
          <FoodForm key={editing?.id || 'new' + day} day={day} edit={editing} onDone={() => setEditing(null)} />
          {mine.length > 0 && !editing && <><div className="lbl" style={{ marginTop: 14 }}>{t('Add again')}</div><div className="chips">{mine.slice(0, 12).map((m) => <button key={m.name} className="chip" onClick={() => again(m)} data-notr>+ {m.name}</button>)}</div></>}
        </section>
        <section className="card no-print"><h2>{day === T ? t('Today’s food') : t('Food for this day')}</h2><div className="rule" />
          {list.length ? MEALS.map((m) => { const l = list.filter((e) => e.meal === m); if (!l.length) return null; return (
            <div key={m} className="food-meal"><div className="card-head" style={{ margin: '0 0 4px' }}><b>{t(m)}</b>{!set.hide && <span className="sub">{n0(total(l, 'cal'))} {t('calories')}</span>}</div>
              {l.map((e) => (
                <div key={e.id} className="food-item">
                  <div className="food-item-main"><div><b data-notr>{e.name}</b> <span className="sub">{e.size ? `${e.servings !== 1 ? `${n1(e.servings)} × ` : ''}${e.size}` : e.servings === 1 ? t('1 serving') : t('{n} servings', { n: n1(e.servings) })}</span></div>
                    {!set.hide && <div className="sub">{e.cal != null ? `${n0(e.cal * e.servings)} ${t('calories')}` : ''}{e.cal != null && nutLine(e) ? ' · ' : ''}{nutLine(e)}</div>}</div>
                  <div className="row" style={{ gap: 6 }}><button className="linkish" onClick={() => { setEditing(e); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('Edit')}</button><button className="x" onClick={() => del(e.id)} aria-label={t('Delete this food?')}>×</button></div>
                </div>))}
            </div>); }) : <p className="empty" style={{ margin: 0 }}>{t('Nothing logged yet. Add what you eat above, or from the Today page.')}</p>}
        </section>
        {!set.hide && !set.noWeight && <div className="no-print"><WeightCard /></div>}
        <div className="no-print"><RainbowCard day={day} /></div>
        <div className="no-print"><FoodGuide onAdd={addGuide} hide={set.hide} /></div>
        {!set.hide && (
          <section className="card no-print"><h2>{t('Last 7 days')}</h2><div className="rule" />
            <div className="food-week">{week.map((d, i) => { const k = key(d); return (
              <button key={k} className={k === day ? 'on' : ''} onClick={() => go(k)} aria-label={`${fmtDate(k, { weekday: 'long' })}: ${Math.round(wkCal[i])} ${t('calories')}`}>
                <span className="fw-bar"><span style={{ height: `${(wkCal[i] / wkMax) * 100}%` }} /></span><b>{wkCal[i] ? n0(wkCal[i]) : '–'}</b><span>{d.toLocaleDateString(loc(), { weekday: 'narrow' })}</span></button>); })}</div>
            {logged.length > 0 && <p className="hint" style={{ margin: '8px 0 0' }}>{t('Average on days you logged: {n} calories', { n: n0(logged.reduce((a, b) => a + b, 0) / logged.length) })}</p>}
          </section>
        )}
        <FoodReport goals={goals} />
        {mine.length > 0 && (
          <details className="card fold no-print"><summary><b>{t('My foods')}</b><span className="sub">{mine.length}</span></summary>
            <p className="sub" style={{ marginTop: 8 }}>{t('Foods you’ve logged are saved here with their numbers, so adding them again is one tap.')}</p>
            {mine.map((m) => <div key={m.name} className="food-item"><div className="food-item-main"><b data-notr>{m.name}</b>{!set.hide && m.cal != null && <span className="sub"> · {n0(m.cal)} {t('calories')}</span>}{m.size && <span className="sub"> · {m.size}</span>}</div>
              <div className="row" style={{ gap: 6 }}><button className="btn small" onClick={() => again(m)}>{t('Add')}</button><button className="x" onClick={() => act.saveTool('foodMine', mine.filter((x) => x.name !== m.name))} aria-label={t('Remove')}>×</button></div></div>)}
          </details>
        )}
        {!set.hide && (
          <details className="card fold no-print"><summary><b>{t('My daily targets')}</b></summary>
            <div className="food-nuts">{NUTS.map(([f, l, u]) => <label key={f}><span>{t(l)}{u && <span className="sub"> ({u})</span>}</span><input type="number" min="0" step="any" inputMode="decimal" defaultValue={set.goals?.[f] ?? ''} placeholder={goals[f] ? String(NUTS.find((x) => x[0] === f)![3] || '') : '—'} onBlur={(e) => setGoal(f, e.target.value)} /></label>)}</div>
            <p className="hint">{t('Leave a box empty to use the standard value. Talk with a doctor or dietitian about what’s right for you.')}</p>
          </details>
        )}
      </div>
    </div>
  );
}
