'use client';
// Exercise tab: tools.walk = { unit, wu, goal, favs, entries }
//   entry = { id, d, type, ex, min, sec, steps, dist, sets, reps, total, lb, wu, rounds, work, rest, note }
//   type is the older, broad kind ("Walking"); ex is the exact exercise. Older entries have only type.
import { useEffect, useMemo, useRef, useState } from 'react';
import { fmtDate, fromKey, today, uid } from '@/lib/core';
import { t } from '@/lib/i18n';
import { useWW } from './store';
import { Bars, fmt, n, week7 } from './Physical';
import { AZ, Exercise, findExercise, plain, searchExercises, Section, SECTIONS, weights } from '@/lib/exercises';

type WU = 'lb' | 'kg';
type Move = { id: string; d: string; type?: string; ex?: string; min?: number; sec?: number; steps?: number; dist?: number; sets?: number; reps?: number; total?: number; lb?: number; wu?: WU; rounds?: number; work?: number; rest?: number; note?: string };
type MoveData = { unit?: 'mi' | 'km'; wu?: WU; goal?: number; favs?: string[]; entries?: Move[] };
type Track = 'sets' | 'total' | 'timer';
const clock = (s: number) => { const x = Math.max(0, Math.round(s)), h = Math.floor(x / 3600), m = Math.floor((x % 3600) / 60); return `${h ? h + ':' + String(m).padStart(2, '0') : m}:${String(x % 60).padStart(2, '0')}`; };

/* ---------- Timer: count up, count down, or run intervals ---------- */
let actx: AudioContext | null = null;
const wake = () => { try { actx = actx || new AudioContext(); actx.resume(); } catch {} };
const beep = (times = 1) => { try { navigator.vibrate?.(times > 1 ? [200, 100, 200] : 150); } catch {} if (!actx) return; for (let i = 0; i < times; i++) { const o = actx.createOscillator(), g = actx.createGain(), at = actx.currentTime + i * 0.3; o.frequency.value = 880; g.gain.setValueAtTime(0.2, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.22); o.connect(g).connect(actx.destination); o.start(at); o.stop(at + 0.24); } };

function Timer({ plan, onUse }: { plan?: { rounds: number; work: number; rest: number }; onUse: (sec: number, rounds?: number) => void }) {
  const [down, setDown] = useState(false);
  const [mins, setMins] = useState('1'); const [secs, setSecs] = useState('');
  const [on, setOn] = useState(false);
  const [ms, setMs] = useState(0); // time on the clock so far
  const from = useRef(0), phase = useRef('');
  const len = (n(mins) || 0) * 60 + (n(secs) || 0);
  const full = plan ? plan.rounds * plan.work + (plan.rounds - 1) * plan.rest : down ? len : Infinity;
  const sec = Math.min(ms / 1000, full);
  const cycle = plan ? plan.work + plan.rest : 0;
  const round = plan ? Math.min(plan.rounds, Math.floor(sec / cycle) + 1) : 0;
  const into = plan ? sec - (round - 1) * cycle : 0;
  const working = !plan || into < plan.work;
  const done = sec >= full && full > 0;
  useEffect(() => {
    if (!on) return;
    from.current = Date.now() - ms;
    const id = setInterval(() => setMs(Date.now() - from.current), 200);
    return () => clearInterval(id);
  }, [on]);
  useEffect(() => { if (on && done) { setOn(false); setMs(full * 1000); beep(3); } }, [on, done]);
  useEffect(() => { const p = `${round}${working}`; if (on && plan && !done && phase.current && phase.current !== p) beep(working ? 2 : 1); phase.current = p; }, [round, working, on]);
  const reset = () => { setOn(false); setMs(0); phase.current = ''; };
  const face = plan ? (done ? 0 : working ? plan.work - into : cycle - into) : down ? full - sec : sec;
  const doneRounds = plan ? (done ? plan.rounds : round - 1 + (into >= plan.work ? 1 : 0)) : undefined;
  return (
    <div className="ex-timer">
      {!plan && <div className="seg">{[false, true].map((x) => <button type="button" key={String(x)} aria-pressed={down === x} onClick={() => { setDown(x); reset(); }}>{t(x ? 'Count down' : 'Stopwatch')}</button>)}</div>}
      {down && !plan && !ms && <div className="ex-two"><label>{t('Minutes')}<input type="number" min="0" inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} /></label><label>{t('Seconds')}<input type="number" min="0" max="59" inputMode="numeric" placeholder="0" value={secs} onChange={(e) => setSecs(e.target.value)} /></label></div>}
      {plan && <div className="ex-phase" aria-live="polite">{done ? t('Done. Nice work!') : `${t(working ? 'Work' : 'Rest')} · ${t('Round {n} of {m}', { n: round, m: plan.rounds })}`}</div>}
      <div className="ex-clock" role="timer">{clock(down || plan ? Math.ceil(face) : Math.floor(face))}</div>
      <div className="ex-btns">
        <button type="button" className="btn primary" disabled={!on && (done || full <= 0)} onClick={() => { wake(); setOn(!on); }}>{on ? t('Pause') : ms ? t('Resume') : t('Start')}</button>
        <button type="button" className="btn" disabled={!ms} onClick={reset}>{t('Reset')}</button>
        <button type="button" className="btn" disabled={sec < 1} onClick={() => { setOn(false); onUse(Math.round(sec), doneRounds); reset(); }}>{t('Use this time')}</button>
      </div>
    </div>
  );
}

/* ---------- Choosing an exercise ---------- */
const Star = ({ on }: { on: boolean }) => <svg viewBox="0 0 24 24" width="20" height="20" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" /></svg>;
type Tab = 'all' | 'fav' | Section;
function Picker({ favs, mine, onPick, onFav }: { favs: string[]; mine: string[]; onPick: (name: string) => void; onFav: (name: string) => void }) {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<Tab>(favs.length ? 'fav' : 'all');
  const all = useMemo(() => [...AZ, ...mine.map((name) => ({ name, sec: 'out', how: 'body', kind: 'Other' }) as Exercise)].sort((a, b) => a.name.localeCompare(b.name, 'en')), [mine.join()]);
  // Searching looks through everything, whichever section is open
  const list = q.trim() ? searchExercises(q, all) : tab === 'all' ? all : tab === 'fav' ? all.filter((x) => favs.includes(x.name)) : all.filter((x) => x.sec === tab);
  const exact = list.some((x) => plain(x.name) === plain(q));
  let letter = '';
  return (
    <div className="ex-pick">
      <input type="search" value={q} maxLength={60} placeholder={t('Search exercises')} aria-label={t('Search exercises')} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (q.trim() && list[0]) onPick(list[0].name); } }} />
      {!q.trim() && <div className="chips">{([['fav', '★ ' + t('Favorites')], ['all', t('All, A–Z')], ...SECTIONS.map(([k, l]) => [k, t(l)])] as [Tab, string][]).map(([k, l]) => <button type="button" key={k} className="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>}
      {!q.trim() && tab === 'gentle' && <p className="hint">{t('Go slowly and stop if anything hurts. If you’re pregnant, injured, or have a health condition, check with your doctor first.')}</p>}
      <div className="ex-list" tabIndex={0} role="group" aria-label={t('Exercises')}>
        {list.map((x) => { const L = x.name[0].toUpperCase(), head = L !== letter; letter = L; return (
          <div key={x.name}>{head && !q.trim() && <div className="ex-letter" aria-hidden="true">{L}</div>}
            <div className="ex-row"><button type="button" className="ex-name" data-notr onClick={() => onPick(x.name)}>{x.name}</button>
              <button type="button" className={'ex-star' + (favs.includes(x.name) ? ' on' : '')} aria-pressed={favs.includes(x.name)} aria-label={`${t('Favorite')}: ${x.name}`} onClick={() => onFav(x.name)}><Star on={favs.includes(x.name)} /></button></div></div>); })}
        {!list.length && <p className="empty">{q.trim() ? t('Not on the list yet. You can still add it.') : t('Tap the star next to an exercise to keep it here.')}</p>}
      </div>
      {q.trim() && !exact && <button type="button" className="btn small" onClick={() => onPick(q.trim())}>{t('Add “{x}” as my own', { x: q.trim() })}</button>}
    </div>
  );
}

export function ExerciseTracker() {
  const { S, act, toast } = useWW();
  const { T, TODAY } = today();
  const data = (S.tools.walk || {}) as MoveData;
  const unit = data.unit || 'mi', uLabel = t(unit === 'km' ? 'km' : 'miles'), wu: WU = data.wu || 'lb', favs = data.favs || [];
  const entries = [...(data.entries || [])].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
  const mine = [...new Set([...(data.entries || []).map((e) => e.ex || ''), ...favs])].filter((x) => x && !findExercise(x));
  const saveData = (d: MoveData) => act.saveTool('walk', d);
  const blank = { d: T, min: '', secs: '', steps: '', dist: '', sets: '', reps: '', total: '', lb: '', other: '', rounds: '8', work: '30', rest: '30', note: '' };
  const [f, setF] = useState(blank);
  const [ex, setEx] = useState('');
  const [track, setTrack] = useState<Track>('sets');
  const [showTimer, setShowTimer] = useState(false);
  const set = (o: Partial<typeof f>) => setF((p) => ({ ...p, ...o }));
  const up = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => set({ [k]: e.target.value });
  const [showAll, setShowAll] = useState(false);

  const mins = (e: Move) => (e.min || 0) + (e.sec || 0) / 60;
  const week = week7(TODAY);
  const inWeek = entries.filter((e) => week.includes(e.d));
  const wk = { min: Math.round(inWeek.reduce((a, e) => a + mins(e), 0)), steps: inWeek.reduce((a, e) => a + (e.steps || 0), 0), dist: inWeek.reduce((a, e) => a + (e.dist || 0), 0), n: inWeek.length };
  const vals = week.map((d) => Math.round(entries.filter((e) => e.d === d).reduce((a, e) => a + mins(e), 0)));
  const goal = data.goal || 0;

  const info = findExercise(ex), how = info?.how || 'body';
  const strong = how === 'lift' || how === 'body' || how === 'gentle', foot = how === 'foot', far = foot || how === 'cardio';
  const list = weights(info?.sec === 'dumbbell' ? 150 : 600);
  const plan = { rounds: Math.round(n(f.rounds) || 0), work: n(f.work) || 0, rest: n(f.rest) || 0 };
  const last = ex ? entries.find((e) => e.ex === ex) : undefined;

  const pick = (name: string) => { const x = findExercise(name); setEx(name.slice(0, 60)); setTrack(x?.time ? 'timer' : 'sets'); setShowTimer(false); setF({ ...blank, d: f.d }); };
  const fav = (name: string) => saveData({ ...data, favs: favs.includes(name) ? favs.filter((x) => x !== name) : [...favs, name] });
  const useTime = (sec: number, rounds?: number) => {
    if (how === 'interval') { if (rounds) set({ rounds: String(rounds) }); set({ min: String(Math.floor(sec / 60) || ''), secs: String(sec % 60 || '') }); }
    else set({ min: String(Math.floor(sec / 60) || ''), secs: String(sec % 60 || '') });
    toast(t('Time added'));
  };
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ex) { toast(t('Choose an exercise first')); return; }
    const i = (x: string) => { const v = n(x); return v ? Math.round(v) : undefined; };
    const lb = how === 'lift' ? n(f.lb === 'other' ? f.other : f.lb) : undefined;
    const m: Move = {
      id: uid(), d: f.d || T, type: info?.kind || 'Other', ex, min: n(f.min), sec: i(f.secs), note: f.note.trim().slice(0, 140) || undefined,
      ...(foot ? { steps: i(f.steps) } : {}), ...(far ? { dist: n(f.dist) } : {}),
      ...(strong && track !== 'total' ? { sets: i(f.sets), reps: i(f.reps) } : {}), ...(strong && track === 'total' ? { total: i(f.total) } : {}),
      ...(lb ? { lb, wu } : {}), ...(how === 'interval' ? { rounds: plan.rounds || undefined, work: plan.work || undefined, rest: plan.rest || undefined } : {}),
    };
    if (!m.min && !m.sec && !m.steps && !m.dist && !m.sets && !m.reps && !m.total && !m.rounds) { toast(t('Add how much you did, like reps, a total, or time')); return; }
    Object.keys(m).forEach((k) => (m as any)[k] === undefined && delete (m as any)[k]);
    saveData({ ...data, entries: [...(data.entries || []), m] });
    setF({ ...blank, d: f.d }); setEx(''); setShowTimer(false); toast(t('Exercise saved'));
  };
  const del = (id: string) => { if (!confirm(t('Delete this entry?'))) return; saveData({ ...data, entries: (data.entries || []).filter((x) => x.id !== id) }); };
  const line = (m: Move) => [
    m.sets && m.reps ? `${t('{s} sets of {r}', { s: fmt(m.sets), r: fmt(m.reps) })}` : m.sets ? `${fmt(m.sets)} ${t('sets')}` : m.reps && `${fmt(m.reps)} ${t('reps')}`,
    m.total && t('{n} total', { n: fmt(m.total) }), m.lb && `${fmt(m.lb, 1)} ${m.wu || 'lb'}`,
    m.rounds && (m.work ? t('{n} rounds, {w}s on, {r}s off', { n: fmt(m.rounds), w: fmt(m.work), r: fmt(m.rest || 0) }) : `${fmt(m.rounds)} ${t('rounds')}`),
    m.sec ? clock((m.min || 0) * 60 + m.sec) : m.min && `${fmt(m.min)} ${t('min')}`, m.steps && `${fmt(m.steps)} ${t('steps')}`, m.dist && `${fmt(m.dist, 2)} ${uLabel}`].filter(Boolean).join(' · ');
  const shown = showAll ? entries : entries.slice(0, 10);
  const num = (k: keyof typeof f, label: string, ph: string, step = '1') => <label>{t(label)}<input type="number" min="0" step={step} inputMode={step === '1' ? 'numeric' : 'decimal'} placeholder={ph} value={f[k]} onChange={up(k)} /></label>;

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
        {!ex ? <Picker favs={favs} mine={mine} onPick={pick} onFav={fav} /> : (
          <form className="wk-form ex-form" onSubmit={add}>
            <div className="ex-chosen"><b data-notr>{ex}</b>
              <button type="button" className={'ex-star' + (favs.includes(ex) ? ' on' : '')} aria-pressed={favs.includes(ex)} aria-label={t('Favorite')} onClick={() => fav(ex)}><Star on={favs.includes(ex)} /></button>
              <button type="button" className="linkish" onClick={() => setEx('')}>{t('Change')}</button></div>
            {last && <p className="hint ex-full">{t('Last time: {x}', { x: line(last) })}</p>}
            {info?.sec === 'gentle' && <p className="hint ex-full">{t('Go slowly and stop if anything hurts. If you’re pregnant, injured, or have a health condition, check with your doctor first.')}</p>}
            {strong && <div className="seg ex-full" role="group" aria-label={t('How to track it')}>{([['sets', 'Sets & reps'], ['total', 'Total amount'], ['timer', 'Timer']] as [Track, string][]).map(([k, l]) => <button type="button" key={k} aria-pressed={track === k} onClick={() => setTrack(k)}>{t(l)}</button>)}</div>}
            {how === 'interval' && <div className="ex-three ex-full">{num('rounds', 'Rounds', '8')}{num('work', 'Work (sec)', '30')}{num('rest', 'Rest (sec)', '30')}</div>}
            {strong && track === 'timer' ? <div className="ex-full"><Timer key={ex} onUse={useTime} /></div>
              : !strong && (showTimer ? <div className="ex-full"><Timer key={ex + (how === 'interval' ? JSON.stringify(plan) : '')} plan={how === 'interval' && plan.rounds && plan.work ? plan : undefined} onUse={useTime} /></div>
                : <button type="button" className="btn ex-full" onClick={() => setShowTimer(true)}>{t('Use a timer')}</button>)}
            {strong && track === 'sets' && <>{num('sets', 'Sets', '3')}{num('reps', 'Reps in each set', '10')}</>}
            {strong && track === 'timer' && num('sets', 'Sets', '3')}
            {strong && track === 'total' && num('total', 'How many in all', '50')}
            {how === 'lift' && <label>{t(info?.sec === 'dumbbell' ? 'Dumbbell size' : 'Weight')}<select value={f.lb} onChange={up('lb')}><option value="">{t('Choose')}</option>{list.map((x) => <option key={x} value={x}>{x} {wu}</option>)}<option value="other">{t('Other weight')}</option></select></label>}
            {how === 'lift' && f.lb === 'other' && num('other', 'Other weight', '12.5', 'any')}
            {num('min', 'Minutes', '0', 'any')}{num('secs', 'Seconds', '0')}
            {foot && num('steps', 'Steps', '3000')}
            {far && num('dist', unit === 'km' ? 'Distance (km)' : 'Distance (miles)', '1.5', 'any')}
            <label>{t('Date')}<input type="date" value={f.d} max={T} onChange={up('d')} /></label>
            <label className="wk-note"><span>{t('Notes')} <span className="sub">{t('(optional)')}</span></span><input type="text" maxLength={140} value={f.note} onChange={up('note')} /></label>
            <button className="btn primary wide" type="submit">{t('Save exercise')}</button>
          </form>)}
        {ex && <p className="hint">{t('Fill in only what you want to track.')}</p>}
      </section>

      <section className="card">
        <h2>{t('My exercise')}</h2><div className="rule" />
        {entries.length ? shown.map((m) => (
          <div key={m.id} className="food-item"><div className="food-item-main"><b>{m.ex ? <span data-notr>{m.ex}</span> : t(m.type || 'Walking')}</b><span className="sub"> · {fmtDate(m.d, { weekday: 'short', month: 'short', day: 'numeric', year: fromKey(m.d).getFullYear() !== TODAY.getFullYear() ? 'numeric' : undefined })} · {line(m)}</span>{m.note && <div className="sub" data-notr>{m.note}</div>}</div>
            <button className="x" onClick={() => del(m.id)} aria-label={t('Delete')}>×</button></div>
        )) : <p className="empty">{t('Your workouts will show up here.')}</p>}
        {entries.length > 10 && <button className="linkish" style={{ marginTop: 8 }} onClick={() => setShowAll(!showAll)}>{showAll ? t('Show fewer') : t('Show all {n}', { n: entries.length })}</button>}
      </section>

      <details className="card fold"><summary><b>{t('Exercise settings')}</b></summary>
        <label className="lbl" htmlFor="wk-goal">{t('Weekly goal in minutes (optional)')}</label>
        <input id="wk-goal" type="number" min="0" step="5" inputMode="numeric" placeholder="150" defaultValue={goal || ''} onBlur={(e) => saveData({ ...data, goal: n(e.target.value) })} style={{ maxWidth: 160 }} />
        <div className="lbl" style={{ marginTop: 12 }}>{t('Distance in')}</div>
        <div className="seg" style={{ maxWidth: 220 }}>{(['mi', 'km'] as const).map((u) => <button key={u} aria-pressed={unit === u} onClick={() => saveData({ ...data, unit: u })}>{t(u === 'mi' ? 'Miles' : 'Kilometers')}</button>)}</div>
        <div className="lbl" style={{ marginTop: 12 }}>{t('Weight in')}</div>
        <div className="seg" style={{ maxWidth: 220 }}>{(['lb', 'kg'] as const).map((u) => <button key={u} aria-pressed={wu === u} onClick={() => saveData({ ...data, wu: u })}>{t(u === 'lb' ? 'Pounds (lb)' : 'Kilograms (kg)')}</button>)}</div>
      </details>
    </div>
  );
}
