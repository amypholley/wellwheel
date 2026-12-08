'use client';
// Mood tracker: a quick daily check-in on Today, and the history and patterns on Progress.
// Saved as tools.mood = { 'YYYY-MM-DD': { v: 1–5, f: feelings[], n: note, at: ISO time } }, one entry per day.
import { useState } from 'react';
import { addDays, fmtDate, key, today } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { useWW } from './store';

export type MoodEntry = { v: number; f?: string[]; n?: string; at?: string; ex?: boolean };
export const MOODS: [number, string, string, string][] = [
  [1, 'Awful', '😣', '#B4432F'],
  [2, 'Low', '😔', '#D9822B'],
  [3, 'Okay', '😐', '#B8A040'],
  [4, 'Good', '🙂', '#5FA05A'],
  [5, 'Great', '😄', '#2E8B6E'],
];
// Emotion wheel: seven core emotions, each with more specific feelings
export const WHEEL: { name: string; color: string; words: string[] }[] = [
  { name: 'Happy', color: '#E3A92B', words: ['Joyful', 'Grateful', 'Hopeful', 'Proud', 'Excited', 'Content', 'Playful', 'Confident', 'Loved', 'Energized'] },
  { name: 'Peaceful', color: '#5FA05A', words: ['Calm', 'Relaxed', 'Safe', 'Centered', 'Rested', 'Patient', 'Accepted', 'Comforted'] },
  { name: 'Sad', color: '#4A7FC1', words: ['Lonely', 'Hurt', 'Disappointed', 'Grieving', 'Hopeless', 'Empty', 'Guilty', 'Ashamed', 'Homesick'] },
  { name: 'Angry', color: '#C8553D', words: ['Frustrated', 'Annoyed', 'Irritated', 'Resentful', 'Jealous', 'Betrayed', 'Disrespected', 'Bitter'] },
  { name: 'Afraid', color: '#8E6BBF', words: ['Anxious', 'Worried', 'Nervous', 'Insecure', 'Overwhelmed', 'Helpless', 'Rejected', 'Panicked'] },
  { name: 'Surprised', color: '#D9708F', words: ['Amazed', 'Moved', 'Curious', 'Confused', 'Shocked', 'Startled', 'Eager', 'Unsure'] },
  { name: 'Drained', color: '#7E8794', words: ['Tired', 'Stressed', 'Burned out', 'Bored', 'Numb', 'Restless', 'Unmotivated', 'Sick'] },
];
// Tap a slice to see its feelings; selections show as a count on each slice
function EmotionWheel({ f, setF }: { f: string[]; setF: (fn: (l: string[]) => string[]) => void }) {
  const { S, act } = useWW();
  const own: string[] = S.tools.moodOwn || [];
  const [fam, setFam] = useState<number | null>(null);
  const [word, setWord] = useState('');
  const toggle = (x: string) => setF((l) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]));
  const addOwn = () => {
    const w = word.trim().replace(/\s+/g, ' ').slice(0, 30); if (!w) return;
    const known = [...WHEEL.flatMap((g) => [g.name, ...g.words]), ...own].find((x) => x.toLowerCase() === w.toLowerCase() || t(x).toLowerCase() === w.toLowerCase());
    const pick = known || w;
    if (!known) act.saveTool('moodOwn', [...own, w]);
    setF((l) => (l.includes(pick) ? l : [...l, pick])); setWord('');
  };
  const R = 120, r0 = 46, c = 130, n = WHEEL.length;
  const pt = (rad: number, a: number) => [c + rad * Math.sin(a), c - rad * Math.cos(a)];
  const arc = (i: number) => { const a0 = (i / n) * 2 * Math.PI + 0.012, a1 = ((i + 1) / n) * 2 * Math.PI - 0.012; const [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0);
    return `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`; };
  const famOf = (x: string) => WHEEL.findIndex((g) => g.name === x || g.words.includes(x));
  return (
    <div className="ewheel">
      <svg viewBox="0 0 260 260" role="group" aria-label={t('Emotion wheel')}>
        {WHEEL.map((g, i) => { const mid = ((i + 0.5) / n) * 2 * Math.PI, [tx, ty] = pt((R + r0) / 2, mid), cnt = f.filter((x) => famOf(x) === i).length;
          return (
            <g key={g.name} className={`ew-slice ${fam === i ? 'on' : ''}`} role="button" tabIndex={0} aria-pressed={fam === i} aria-label={t(g.name)}
              onClick={() => setFam(fam === i ? null : i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFam(fam === i ? null : i); } }}>
              <path d={arc(i)} fill={g.color} />
              <text x={tx} y={ty + 4} textAnchor="middle" {...(t(g.name).length > 10 ? { textLength: 66, lengthAdjust: 'spacingAndGlyphs' } : {})}>{t(g.name)}</text>
              {cnt > 0 && <><circle cx={pt(R - 8, mid)[0]} cy={pt(R - 8, mid)[1]} r="9" fill="#fff" /><text className="ew-cnt" x={pt(R - 8, mid)[0]} y={pt(R - 8, mid)[1] + 4} textAnchor="middle" style={{ fill: g.color }}>{cnt}</text></>}
            </g>); })}
        {(() => { const mid = fam === null ? t('Tap a feeling') : t(WHEEL[fam].name); return <text className="ew-mid" x={c} y={c + 4} textAnchor="middle" {...(mid.length > 12 ? { textLength: 82, lengthAdjust: 'spacingAndGlyphs' } : {})}>{mid}</text>; })()}
      </svg>
      {fam !== null && (
        <div className="chips ew-words" style={{ ['--c' as any]: WHEEL[fam].color }}>
          {[WHEEL[fam].name, ...WHEEL[fam].words].map((x) => <button key={x} className="chip" aria-pressed={f.includes(x)} onClick={() => toggle(x)}>{t(x)}</button>)}
        </div>
      )}
      {own.length > 0 && <><div className="lbl" style={{ marginTop: 10 }}>{t('My own words')}</div>
        <div className="chips">{own.map((x) => <button key={x} className="chip" aria-pressed={f.includes(x)} onClick={() => toggle(x)} data-notr>{x}</button>)}</div></>}
      <form className="row ew-add" onSubmit={(e) => { e.preventDefault(); addOwn(); }}>
        <input type="text" value={word} maxLength={30} placeholder={t('Name it in your own words')} aria-label={t('Add your own feeling')} onChange={(e) => setWord(e.target.value)} />
        <button className="btn small" type="submit">{t('Add')}</button>
      </form>
      {f.length > 0 && <div className="ew-picked"><span className="sub">{t('You picked:')}</span> {f.map((x) => { const i = famOf(x); return (
        <button key={x} className="ew-tag" style={{ ['--c' as any]: i >= 0 ? WHEEL[i].color : 'var(--plum)' }} onClick={() => toggle(x)} aria-label={t('Remove {x}', { x: t(x) })}>{t(x)} ×</button>); })}</div>}
    </div>
  );
}
const moodOf = (v: number) => MOODS.find((m) => m[0] === v) || MOODS[2];
const useMood = () => { const { S } = useWW(); return (S.tools.mood || {}) as Record<string, MoodEntry>; };
const topOf = (lists: (string[] | undefined)[], n = 3) => {
  const c: Record<string, number> = {}; lists.forEach((l) => (l || []).forEach((x) => (c[x] = (c[x] || 0) + 1)));
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n).map(([x]) => x);
};

/* ---------- Today: "How are you feeling?" ---------- */
export function MoodCheckin() {
  const { S, act, toast, setView, setIntent } = useWW();
  const { T, TODAY } = today();
  const mood = useMood(), cur = mood[T];
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState<number>(cur?.v || 0);
  const [f, setF] = useState<string[]>(cur?.f || []);
  const [n, setN] = useState(cur?.n || '');
  const open = editing || !cur;
  const pick = (x: number) => { setV(x); if (!editing && !cur) setEditing(true); };
  const save = () => {
    if (!v) return;
    act.saveTool('mood', { ...mood, [T]: { v, f, n: n.trim(), at: new Date().toISOString() } });
    // Counts toward a "Check in with my mood" goal, once a day
    const g = S.goals.find((x) => /\bmood\b/i.test(x.title) && x.type === 'habit');
    if (g && !cur) act.log(g.id, 1, T);
    setEditing(false); toast(v <= 2 ? t('Saved. Thank you for being honest with yourself.') : t('Mood saved'));
  };
  const week = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - TODAY.getDay()));
  return (
    <section className="card mood">
      <div className="card-head"><h2>{t('How are you feeling?')}</h2>{cur && !editing && <button className="linkish" onClick={() => { setV(cur.v); setF(cur.f || []); setN(cur.n || ''); setEditing(true); }}>{t('Change')}</button>}</div>
      {cur && !editing ? (
        <div className="mood-today">
          <span className="mood-big" aria-hidden="true">{moodOf(cur.v)[2]}</span>
          <div><b style={{ color: moodOf(cur.v)[3] }}>{t(moodOf(cur.v)[1])}</b>{cur.f?.length ? <div className="sub">{cur.f.map((x) => t(x)).join(' · ')}</div> : null}{cur.n && <p className="mood-note">“{cur.n}”</p>}</div>
        </div>
      ) : (<>
        <div className="mood-faces" role="group" aria-label={t('Your mood')}>
          {MOODS.map(([x, name, emo, col]) => (
            <button key={x} className="mood-face" aria-pressed={v === x} style={{ ['--c' as any]: col }} onClick={() => pick(x)}><span aria-hidden="true">{emo}</span><small>{t(name)}</small></button>
          ))}
        </div>
        {open && v > 0 && (<>
          <div className="lbl" style={{ marginTop: 12 }}>{t('What are you feeling?')} <span className="sub" style={{ fontWeight: 400 }}>{t('(tap the wheel, pick any)')}</span></div>
          <EmotionWheel f={f} setF={setF} />
          <textarea style={{ marginTop: 10 }} rows={2} value={n} maxLength={500} placeholder={t('What’s behind it? (optional)')} aria-label={t('Note')} onChange={(e) => setN(e.target.value)} />
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            <button className="btn primary" onClick={save}>{t('Save mood')}</button>
            {cur && <button className="btn" onClick={() => setEditing(false)}>{t('Cancel')}</button>}
          </div>
        </>)}
      </>)}
      {((cur && !editing ? cur.v : v) || 0) > 0 && ((cur && !editing ? cur.v : v) <= 2) && (
        <p className="note" style={{ margin: '12px 0 0' }}>
          {t('Hard days happen. Be gentle with yourself today.')} <button className="linkish" onClick={() => { setIntent({ tool: 'coping' }); setView('resources'); }}>{t('Try a coping skill')}</button>
          {(cur && !editing ? cur.v : v) === 1 && <><br />{t('If you’re thinking about hurting yourself, call or text 988 any time. You don’t have to go through it alone.')}</>}
        </p>
      )}
      <div className="mood-week" aria-label={t('This week')}>
        {week.map((d) => { const k = key(d), e = mood[k], fut = d > TODAY; return (
          <div key={k} className={`${k === T ? 'today' : ''} ${fut ? 'fut' : ''}`} title={e ? t(moodOf(e.v)[1]) : ''}>
            <b aria-hidden="true">{e ? moodOf(e.v)[2] : fut ? '' : '·'}</b><span>{d.toLocaleDateString(loc(), { weekday: 'narrow' })}</span>
          </div>); })}
      </div>
    </section>
  );
}

/* ---------- Progress: "Mood over time" ---------- */
export function MoodHistory() {
  const mood = useMood();
  const { TODAY } = today();
  const all = Object.entries(mood).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (!all.length) return (
    <section className="card"><div className="card-head"><h2>{t('Mood over time')}</h2></div>
      <p className="empty" style={{ margin: 0 }}>{t('Check in with your mood on the Today page and your patterns will show up here.')}</p></section>
  );
  // Five weeks, Sunday to Saturday, ending this week
  const start = addDays(TODAY, -TODAY.getDay() - 28);
  const days = Array.from({ length: 35 }, (_, i) => addDays(start, i));
  const avg = (from: Date, to: Date) => { const l = all.filter(([k]) => k >= key(from) && k <= key(to)).map(([, e]) => e.v); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };
  const wk = addDays(TODAY, -TODAY.getDay());
  const thisW = avg(wk, TODAY), lastW = avg(addDays(wk, -7), addDays(wk, -1));
  const last30 = all.filter(([k]) => k > key(addDays(TODAY, -30)));
  const trend = thisW == null || lastW == null ? '' : thisW - lastW > 0.4 ? t('A bit brighter than last week') : lastW - thisW > 0.4 ? t('A bit harder than last week') : t('About the same as last week');
  const good = all.filter(([, e]) => e.v >= 4).map(([, e]) => e.f), hard = all.filter(([, e]) => e.v <= 2).map(([, e]) => e.f);
  const notes = all.filter(([, e]) => e.n).slice(-4).reverse();
  return (
    <section className="card mood-hist">
      <div className="card-head"><h2>{t('Mood over time')}</h2><span className="sub">{t('last 5 weeks')}</span></div>
      <div className="mood-cal mood-dow" aria-hidden="true">{days.slice(0, 7).map((d) => <b key={key(d)}>{d.toLocaleDateString(loc(), { weekday: 'narrow' })}</b>)}</div>
      <div className="mood-cal">
        {days.map((d) => { const k = key(d), e = mood[k], fut = d > TODAY; return (
          <span key={k} className={fut ? 'fut' : ''} style={e ? { background: moodOf(e.v)[3] } : undefined} title={`${fmtDate(k, { month: 'short', day: 'numeric' })}${e ? ': ' + t(moodOf(e.v)[1]) : ''}`}>{d.getDate() === 1 || k === key(start) ? <i>{fmtDate(k, { month: 'short' })}</i> : null}</span>); })}
      </div>
      <div className="mood-legend">{MOODS.map(([x, name, emo, col]) => <span key={x}><i style={{ background: col }} />{emo} {t(name)}</span>)}</div>
      <div className="sumgrid" style={{ marginTop: 14 }}>
        <div><div className="k">{t('Check-ins, last 30 days')}</div><div className="v">{last30.length}</div></div>
        {thisW != null && <div><div className="k">{t('This week')}</div><div className="v">{moodOf(Math.round(thisW))[2]} {t(moodOf(Math.round(thisW))[1])}</div>{trend && <div className="hint" style={{ margin: 0 }}>{trend}</div>}</div>}
      </div>
      {topOf(all.map(([, e]) => e.f)).length > 0 && <><div className="lbl" style={{ marginTop: 14 }}>{t('Feelings that come up most')}</div><div className="chips">{topOf(all.map(([, e]) => e.f), 5).map((x) => <span key={x} className="chip">{t(x)}</span>)}</div></>}
      {all.length >= 5 && (topOf(good).length > 0 || topOf(hard).length > 0) && (
        <div className="mood-pat">
          {topOf(good).length > 0 && <div><div className="lbl">🙂 {t('On good days you often feel')}</div><p>{topOf(good).map((x) => t(x)).join(', ')}</p></div>}
          {topOf(hard).length > 0 && <div><div className="lbl">😔 {t('On hard days you often feel')}</div><p>{topOf(hard).map((x) => t(x)).join(', ')}</p></div>}
        </div>
      )}
      {notes.length > 0 && <><div className="lbl" style={{ marginTop: 14 }}>{t('Recent notes')}</div>
        {notes.map(([k, e]) => <div key={k} className="said"><span>{moodOf(e.v)[2]} {fmtDate(k, { weekday: 'short', month: 'short', day: 'numeric' })}{e.ex && <span className="example">{t('Example')}</span>}</span><p>{e.n}</p></div>)}</>}
    </section>
  );
}
