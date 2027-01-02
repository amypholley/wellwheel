'use client';
// My rules: checked off on Today, shown on Progress, managed in a sheet.
// Kind by design: nothing is ever "missed" or "failed"; open days are just open.
import { useState } from 'react';
import { fmtDate, key, today, uid } from '@/lib/core';
import { PILLARS, P, PillarId } from '@/lib/data';
import { loc, t } from '@/lib/i18n';
import { PRESETS, Rule, RuleFreq, RulesData, done, history, shift, status, toggle, weekCount } from '@/lib/rules';
import { useWW } from './store';

const DAY_SHORT = (i: number) => new Date(2024, 0, 7 + i).toLocaleDateString(loc(), { weekday: 'short' });
const KIND = ['Nice. That counts.', 'Done. Well done.', 'Good for you.', 'One more kept.'];
const UNITS = ['oz', 'cups', 'ml', 'L'];

function useRules() {
  const { S, act } = useWW();
  const data = (S.tools.rules || {}) as RulesData;
  return { data, list: data.list || [], save: (d: RulesData) => act.saveTool('rules', d), tk: key(today().TODAY) };
}
export function ruleTitle(r: Rule) {
  if (r.preset === 'water') return r.amt ? t('Drink {amt} {unit} of water', { amt: r.amt.toLocaleString(loc()), unit: t(r.unit || 'oz') }) : t('Reach my water goal');
  if (r.preset) return t(PRESETS.find((p) => p.id === r.preset)!.title);
  return r.title;
}
function freqText(r: Rule) {
  if (r.freq === 'alt') return t('At least every other day');
  if (r.freq === 'week') return (r.n || 1) === 1 ? t('Once a week') : t('{n} times a week', { n: r.n || 1 });
  if (r.freq === 'days') return (r.days || []).slice().sort().map(DAY_SHORT).join(', ');
  return t('Every day');
}
const Dots = ({ r }: { r: Rule }) => <span className="ru-pills" aria-hidden="true">{r.pillars.map((p) => <span key={p} className="dot" style={{ background: P[p]?.color }} />)}</span>;

/* ---------- Today ---------- */
export function RulesToday() {
  const { toast } = useWW();
  const { data, list, save, tk } = useRules();
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState<'today' | 'yesterday'>('today');
  const d = day === 'today' ? tk : shift(tk, -1);
  const rows = list.map((r) => ({ r, s: status(data, r, d) })).filter((x) => x.s !== 'off');
  const offToday = list.filter((r) => status(data, r, d) === 'off');
  const counted = rows.filter((x) => x.s === 'due' || done(data, x.r.id, d));
  const kept = counted.filter((x) => done(data, x.r.id, d)).length;
  const flip = (r: Rule, on: boolean) => { save(toggle(data, r.id, d, on)); if (on) toast(t(KIND[Math.floor(Math.random() * KIND.length)])); };

  return (
    <section className="card ru-card" aria-label={t('My rules')}>
      <div className="card-head"><h2>{t('My rules')}</h2><button className="linkish" onClick={() => setOpen(true)}>{list.length ? t('Edit rules') : t('+ Add a rule')}</button></div>
      {!list.length ? (<>
        <p className="empty" style={{ marginTop: 0 }}>{t('Small rules you keep for yourself, like drinking water or 5 minutes away from your phone. Check them off here each day.')}</p>
        <button className="btn primary" onClick={() => setOpen(true)}>{t('Choose my rules')}</button>
      </>) : (<>
        <div className="seg ru-day" role="group" aria-label={t('Which day')}>
          <button aria-pressed={day === 'today'} onClick={() => setDay('today')}>{t('Today')}</button>
          <button aria-pressed={day === 'yesterday'} onClick={() => setDay('yesterday')}>{t('Yesterday')}</button>
        </div>
        {counted.length > 0 && <p className="sub" style={{ margin: '8px 0 2px' }}>{kept === counted.length ? t('All kept. Well done.') : t('{k} of {n} kept', { k: kept, n: counted.length })}</p>}
        <div className="ru-list">
          {rows.map(({ r, s }) => {
            const on = done(data, r.id, d);
            const sub = s === 'rest' && !on ? (r.freq === 'alt' ? t('You did this yesterday, so today is optional.') : t('You’ve reached your goal for this week. Extra days are a bonus.'))
              : r.freq === 'week' ? t('{k} of {n} this week', { k: weekCount(data, r, d), n: r.n || 1 })
                : r.preset === 'exercise' ? t('5 minutes counts.') : r.note || freqText(r);
            return (
              <label key={r.id} className={'ru-row' + (on ? ' on' : '') + (s === 'rest' && !on ? ' rest' : '')}>
                <input type="checkbox" checked={on} onChange={(e) => flip(r, e.target.checked)} />
                <span className="ru-main"><b data-notr={r.preset ? undefined : ''}>{ruleTitle(r)}</b><span className="sub">{sub}</span></span>
                <Dots r={r} />
              </label>
            );
          })}
        </div>
        {!rows.length && <p className="empty">{t('Nothing scheduled for this day. Enjoy it.')}</p>}
        {offToday.length > 0 && <p className="hint">{t('Not scheduled this day: {list}', { list: offToday.map(ruleTitle).join(', ') })}</p>}
        <p className="hint">{t('Every day is a fresh start. An open day never undoes what you’ve built.')}</p>
      </>)}
      {open && <RulesSheet onClose={() => setOpen(false)} />}
    </section>
  );
}

/* ---------- Progress ---------- */
export function RulesProgress() {
  const { data, list, tk } = useRules();
  const [open, setOpen] = useState(false);
  const total = list.reduce((a, r) => a + history(data, r, tk).filter((x) => x.s === 'kept').length, 0);
  return (
    <section className="card ru-card" aria-label={t('My rules')}>
      <div className="card-head"><h2>{t('My rules')}</h2><button className="linkish" onClick={() => setOpen(true)}>{list.length ? t('Edit rules') : t('+ Add a rule')}</button></div>
      {!list.length ? <p className="empty" style={{ marginTop: 0 }}>{t('Add a few rules you want to live by, and see them build up here over time.')}</p> : (<>
        <p style={{ marginTop: 0 }}>{total === 1 ? t('You kept a rule once in the last 4 weeks.') : t('You kept your rules {n} times in the last 4 weeks.', { n: total })} {total > 0 ? t('Every one of those counts.') : t('Whenever you’re ready, today is a good day to start.')}</p>
        <div className="ru-hist">
          {list.map((r) => { const h = history(data, r, tk), k = h.filter((x) => x.s === 'kept').length; return (
            <div key={r.id} className="ru-hrow">
              <div className="ru-htop"><b data-notr={r.preset ? undefined : ''}>{ruleTitle(r)}</b><span className="sub">{k === 0 ? t('ready when you are') : k === 1 ? t('kept once') : t('kept {n} times', { n: k })}</span></div>
              <div className="ru-dots" role="img" aria-label={t('Kept {n} times in the last 4 weeks', { n: k })}>
                {h.map((x) => <span key={x.k} className={'ru-d ' + x.s} title={fmtDate(x.k, { month: 'short', day: 'numeric' })} />)}
              </div>
            </div>
          ); })}
        </div>
        <p className="hint"><span className="ru-d kept" /> {t('Each green dot is a day you kept a rule. The last 4 weeks, oldest first.')}</p>
      </>)}
      {open && <RulesSheet onClose={() => setOpen(false)} />}
    </section>
  );
}

/* ---------- manage ---------- */
type Draft = { id?: string; title: string; freq: RuleFreq; n: string; days: number[]; pillars: PillarId[]; preset?: Rule['preset']; amt: string; unit: string; created?: string };
function RulesSheet({ onClose }: { onClose: () => void }) {
  const { data, list, save, tk } = useRules();
  const [edit, setEdit] = useState<Draft | null>(null);
  const [water, setWater] = useState<{ amt: string; unit: string } | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const has = (id: string) => list.some((r) => r.preset === id);
  const add = (r: Rule) => save({ ...data, list: [...list, r] });
  const addPreset = (id: NonNullable<Rule['preset']>, extra: Partial<Rule> = {}) => { const p = PRESETS.find((x) => x.id === id)!; add({ id: uid(), title: p.title, freq: p.freq, pillars: p.pillars, preset: id, created: tk, ...extra }); };
  const blank: Draft = { title: '', freq: 'daily', n: '3', days: [], pillars: [], amt: '', unit: 'oz' };
  const ok = edit && (edit.preset || edit.title.trim()) && edit.pillars.length > 0 && (edit.freq !== 'days' || edit.days.length > 0) && (edit.preset !== 'water' || +edit.amt > 0);
  const saveEdit = () => {
    if (!edit || !ok) return;
    const r: Rule = { id: edit.id || uid(), title: edit.title.trim().slice(0, 60), freq: edit.freq, pillars: edit.pillars, created: edit.created || tk,
      ...(edit.freq === 'week' ? { n: Math.max(1, Math.min(6, parseInt(edit.n) || 1)) } : {}), ...(edit.freq === 'days' ? { days: edit.days } : {}),
      ...(edit.preset ? { preset: edit.preset } : {}), ...(edit.preset === 'water' ? { amt: +edit.amt, unit: edit.unit } : {}) };
    save({ ...data, list: list.some((x) => x.id === r.id) ? list.map((x) => (x.id === r.id ? r : x)) : [...list, r] });
    setEdit(null); setConfirmDel(false);
  };
  const remove = (id: string) => {
    const log: Record<string, string[]> = {};
    Object.entries(data.log || {}).forEach(([k, v]) => { const n = v.filter((x) => x !== id); if (n.length) log[k] = n; });
    save({ list: list.filter((x) => x.id !== id), log }); setEdit(null); setConfirmDel(false);
  };

  return (
    <div className="sheet rc-sheet" role="dialog" aria-modal="true" aria-label={t('My rules')}>
      <div className="app">
        <header className="top"><div><div className="brand">{t('Today')}</div><h1>{t('My rules')}</h1><div className="sub">{t('Rules you choose for yourself. Keep them simple and kind.')}</div></div>
          <button className="linkish" onClick={onClose}>{t('Done')}</button></header>
        <div className="stack">
          {edit ? (
            <section className="card">
              <div className="card-head"><h2>{edit.id ? t('Edit rule') : t('New rule')}</h2></div>
              {edit.preset ? <p style={{ marginTop: 0 }}><b>{ruleTitle({ ...(edit as any), amt: +edit.amt || undefined })}</b></p> : (<>
                <label className="lbl" htmlFor="ru-title">{t('My rule')}</label>
                <input id="ru-title" type="text" maxLength={60} value={edit.title} placeholder={t('e.g. Read 10 pages')} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
              </>)}
              {edit.preset === 'water' && (
                <div className="ru-water"><label className="lbl" htmlFor="ru-amt">{t('My water goal')}</label>
                  <div className="row" style={{ gap: 8 }}><input id="ru-amt" type="number" min="1" inputMode="decimal" value={edit.amt} onChange={(e) => setEdit({ ...edit, amt: e.target.value })} />
                    <select aria-label={t('Unit')} value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })}>{UNITS.map((u) => <option key={u} value={u}>{t(u)}</option>)}</select></div></div>
              )}
              <label className="lbl" htmlFor="ru-freq" style={{ marginTop: 12 }}>{t('How often')}</label>
              <select id="ru-freq" value={edit.freq} onChange={(e) => setEdit({ ...edit, freq: e.target.value as RuleFreq })}>
                <option value="daily">{t('Every day')}</option><option value="alt">{t('At least every other day')}</option>
                <option value="week">{t('A number of times a week')}</option><option value="days">{t('On certain days')}</option>
              </select>
              {edit.freq === 'week' && <div className="row ru-n"><input type="number" min="1" max="6" aria-label={t('Times a week')} value={edit.n} onChange={(e) => setEdit({ ...edit, n: e.target.value })} /><span>{t('times a week')}</span></div>}
              {edit.freq === 'days' && <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 8 }} role="group" aria-label={t('On certain days')}>
                {[0, 1, 2, 3, 4, 5, 6].map((i) => <button key={i} className="chip" aria-pressed={edit.days.includes(i)} onClick={() => setEdit({ ...edit, days: edit.days.includes(i) ? edit.days.filter((x) => x !== i) : [...edit.days, i] })}>{DAY_SHORT(i)}</button>)}</div>}
              <p className="lbl" style={{ marginTop: 12 }}>{t('Which pillars does it help?')} <span className="sub">{t('Pick one or more.')}</span></p>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }} role="group" aria-label={t('Which pillars does it help?')}>
                {PILLARS.map((p) => <button key={p.id} className="chip ru-pchip" aria-pressed={edit.pillars.includes(p.id)} onClick={() => setEdit({ ...edit, pillars: edit.pillars.includes(p.id) ? edit.pillars.filter((x) => x !== p.id) : [...edit.pillars, p.id] })}><span className="dot" style={{ background: p.color }} />{t(p.name)}</button>)}
              </div>
              <div className="row" style={{ gap: 8, marginTop: 14 }}>
                <button className="btn primary" disabled={!ok} onClick={saveEdit}>{t('Save')}</button>
                <button className="btn" onClick={() => { setEdit(null); setConfirmDel(false); }}>{t('Cancel')}</button>
              </div>
              {edit.id && (confirmDel
                ? <div className="rc-warn" style={{ marginTop: 12 }}><b>{t('Remove this rule?')}</b> {t('Its check-offs are removed too.')}<div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={() => remove(edit.id!)}>{t('Remove')}</button><button className="btn small" onClick={() => setConfirmDel(false)}>{t('Keep it')}</button></div></div>
                : <button className="linkish rc-del" style={{ marginTop: 12 }} onClick={() => setConfirmDel(true)}>{t('Remove this rule')}</button>)}
            </section>
          ) : (<>
            <section className="card">
              <div className="card-head"><h2>{t('Ready-made rules')}</h2></div>
              <div className="ru-list">
                {PRESETS.map((p) => (
                  <div key={p.id} className="ru-preset">
                    <span className="ru-main"><b>{t(p.title)}</b><span className="sub">{t(p.note)}</span></span>
                    {has(p.id) ? <span className="sub">{t('Added')}</span>
                      : p.id === 'water' ? (water ? null : <button className="btn small" onClick={() => setWater({ amt: '64', unit: 'oz' })}>{t('Add')}</button>)
                        : <button className="btn small" onClick={() => addPreset(p.id)}>{t('Add')}</button>}
                    {p.id === 'water' && water && !has('water') && (
                      <div className="ru-water" style={{ gridColumn: '1 / -1' }}><label className="lbl" htmlFor="ru-wamt">{t('My water goal')}</label>
                        <div className="row" style={{ gap: 8 }}>
                          <input id="ru-wamt" type="number" min="1" inputMode="decimal" value={water.amt} onChange={(e) => setWater({ ...water, amt: e.target.value })} />
                          <select aria-label={t('Unit')} value={water.unit} onChange={(e) => setWater({ ...water, unit: e.target.value })}>{UNITS.map((u) => <option key={u} value={u}>{t(u)}</option>)}</select>
                          <button className="btn small primary" disabled={!(+water.amt > 0)} onClick={() => { addPreset('water', { amt: +water.amt, unit: water.unit }); setWater(null); }}>{t('Add')}</button>
                        </div></div>
                    )}
                  </div>
                ))}
              </div>
            </section>
            <section className="card">
              <div className="card-head"><h2>{t('Your rules')}</h2></div>
              {!list.length && <p className="empty" style={{ marginTop: 0 }}>{t('No rules yet. Add a ready-made one or make your own.')}</p>}
              <div className="ru-list">
                {list.map((r) => (
                  <div key={r.id} className="ru-preset">
                    <span className="ru-main"><b data-notr={r.preset ? undefined : ''}>{ruleTitle(r)}</b><span className="sub">{freqText(r)} · {r.pillars.map((p) => t(P[p].name)).join(', ')}</span></span>
                    <button className="btn small" onClick={() => setEdit({ id: r.id, title: r.title, freq: r.freq, n: String(r.n || 3), days: r.days || [], pillars: r.pillars, preset: r.preset, amt: String(r.amt || ''), unit: r.unit || 'oz', created: r.created })}>{t('Edit')}</button>
                  </div>
                ))}
              </div>
              <button className="btn primary" style={{ marginTop: 12 }} onClick={() => setEdit(blank)}>{t('+ Make my own rule')}</button>
            </section>
          </>)}
        </div>
      </div>
    </div>
  );
}
