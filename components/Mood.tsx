'use client';
// Mood tracker: check-ins on Today (as many a day as you like), a summary on Progress, and the full history on the Mood tab.
// Saved as tools.mood = { 'YYYY-MM-DD': [{ v: 1–5, f: feelings[], n: note, at: ISO time }, …] } (older saves hold one entry, not a list).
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
// Feelings wheel: six core emotions, then more specific feelings, then the most specific words (three rings).
// Based on the widely used Parrott-style feelings wheel.
type Family = { name: string; color: string; groups: [string, string[]][] };
export const WHEEL: Family[] = [
  { name: 'Anger', color: '#D2588F', groups: [['Rage', ['Hate', 'Hostile']], ['Exasperated', ['Agitated', 'Frustrated']], ['Irritable', ['Annoyed', 'Aggravated']], ['Envy', ['Resentful', 'Jealous']], ['Disgust', ['Contempt', 'Revolted']]] },
  { name: 'Sadness', color: '#7D83D6', groups: [['Suffering', ['Agony', 'Hurt']], ['Sadness', ['Depressed', 'Sorrow']], ['Disappointed', ['Dismayed', 'Displeased']], ['Shameful', ['Regretful', 'Guilty']], ['Neglected', ['Isolated', 'Lonely']], ['Despair', ['Grief', 'Powerless']]] },
  { name: 'Surprise', color: '#4FB3BF', groups: [['Stunned', ['Shocked', 'Taken aback']], ['Confused', ['Disillusioned', 'Perplexed']], ['Amazed', ['Astonished', 'Awe-struck']], ['Overcome', ['Speechless', 'Astounded']], ['Moved', ['Stimulated', 'Touched']]] },
  { name: 'Joy', color: '#7FB55A', groups: [['Content', ['Pleased', 'Satisfied']], ['Happy', ['Amused', 'Delighted']], ['Cheerful', ['Jovial', 'Blissful']], ['Proud', ['Triumphant', 'Accomplished']], ['Optimistic', ['Eager', 'Hopeful']], ['Enthusiastic', ['Excited', 'Zeal']], ['Elation', ['Euphoric', 'Jubilant']], ['Enthralled', ['Enchanted', 'Rapture']]] },
  { name: 'Love', color: '#D9B23A', groups: [['Affectionate', ['Romantic', 'Fondness']], ['Longing', ['Sentimental', 'Attracted']], ['Desire', ['Passion', 'Infatuation']], ['Tenderness', ['Caring', 'Compassionate']], ['Peaceful', ['Relieved', 'Calm']]] },
  { name: 'Fear', color: '#E2735F', groups: [['Scared', ['Helpless', 'Frightened']], ['Terror', ['Hysterical', 'Panic']], ['Insecure', ['Inferior', 'Inadequate']], ['Nervous', ['Worried', 'Anxious']], ['Horror', ['Mortified', 'Dread']]] },
];
const famWords = (g: Family) => [g.name, ...g.groups.flatMap(([m, o]) => [m, ...o])];
export const famOfWord = (x: string) => WHEEL.findIndex((g) => famWords(g).includes(x));
const tint = (c: string, p: number) => `color-mix(in srgb, ${c} ${p}%, #fff)`;

function EmotionWheel({ f, setF }: { f: string[]; setF: (fn: (l: string[]) => string[]) => void }) {
  const { S, act } = useWW();
  const own: string[] = S.tools.moodOwn || [];
  const [fam, setFam] = useState<number | null>(null);
  const [word, setWord] = useState('');
  const toggle = (x: string) => setF((l) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]));
  const addOwn = () => {
    const w = word.trim().replace(/\s+/g, ' ').slice(0, 30); if (!w) return;
    const known = [...WHEEL.flatMap(famWords), ...own].find((x) => x.toLowerCase() === w.toLowerCase() || t(x).toLowerCase() === w.toLowerCase());
    if (!known) act.saveTool('moodOwn', [...own, w]);
    const pick = known || w; setF((l) => (l.includes(pick) ? l : [...l, pick])); setWord('');
  };

  // ---- drawing ----
  const C = 200, TAU = Math.PI * 2;
  const P = (r: number, a: number) => [C + r * Math.sin(a), C - r * Math.cos(a)];
  const seg = (r0: number, r1: number, a0: number, a1: number) => {
    const g = Math.min(0.006, (a1 - a0) / 6), b0 = a0 + g, b1 = a1 - g, big = b1 - b0 > Math.PI ? 1 : 0;
    if (a1 - a0 >= TAU - 1e-6) return `M${C} ${C - r1}A${r1} ${r1} 0 1 1 ${C - 0.01} ${C - r1}Z M${C} ${C - r0}A${r0} ${r0} 0 1 0 ${C + 0.01} ${C - r0}Z`;
    const [x0, y0] = P(r1, b0), [x1, y1] = P(r1, b1), [x2, y2] = P(r0, b1), [x3, y3] = P(r0, b0);
    return `M${x0} ${y0}A${r1} ${r1} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${big} 0 ${x3} ${y3}Z`;
  };
  // Text along the radius (reads outward), flipped on the left half so it's never upside down
  const radial = (s: string, a: number, r0: number, r1: number, size: number, fill: string, bold = false) => {
    const [x, y] = P((r0 + r1) / 2, a); let deg = (a * 180) / Math.PI - 90; if (a > Math.PI) deg += 180;
    const avail = r1 - r0 - 8, est = s.length * size * 0.55;
    return <text x={x} y={y} transform={`rotate(${deg} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={bold ? 700 : 500} fill={fill} {...(est > avail ? { textLength: avail, lengthAdjust: 'spacingAndGlyphs' } : {})}>{s}</text>;
  };
  const flat = (s: string, x: number, y: number, size: number, fill: string, max: number) => (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={700} fill={fill} {...(s.length * size * 0.58 > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' } : {})}>{s}</text>);
  const act2 = (fn: () => void) => ({ role: 'button', tabIndex: 0, onClick: fn, onKeyDown: (e: any) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } } });
  const on = (x: string) => f.includes(x);
  const ink = '#3B3340';

  let body: any;
  if (fam === null) {
    // Whole wheel: each emotion's slice is sized by how many words it has. Tap anywhere on a color to zoom in.
    const total = WHEEL.reduce((a, g) => a + g.groups.length * 2, 0); let a = 0;
    const R0 = 30, R1 = 92, R2 = 152, R3 = 198;
    body = WHEEL.map((g, gi) => {
      const span = (g.groups.length * 2 / total) * TAU, a0 = a, a1 = a + span; a += span;
      const cnt = f.filter((x) => famOfWord(x) === gi).length, mid = (a0 + a1) / 2, [cx, cy] = P((R0 + R1) / 2 + 4, mid);
      const gs = span / g.groups.length;
      return (
        <g key={g.name} className="ew-fam" {...act2(() => setFam(gi))} aria-label={t(g.name)}>
          <path d={seg(R0, R1, a0, a1)} fill={g.color} />
          {flat(t(g.name), cx, cy, 13, '#fff', 54)}
          {cnt > 0 && (() => { const [bx, by] = P(R1 - 10, mid); return <><circle cx={bx} cy={by} r="9" fill="#fff" /><text x={bx} y={by} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill={g.color}>{cnt}</text></>; })()}
          {g.groups.map(([m, outs], mi) => { const m0 = a0 + mi * gs, m1 = m0 + gs, os = gs / outs.length;
            return (<g key={m}>
              <path d={seg(R1, R2, m0, m1)} fill={on(m) ? g.color : tint(g.color, 55)} />
              {radial(t(m), (m0 + m1) / 2, R1, R2, 10, on(m) ? '#fff' : ink)}
              {outs.map((o, oi) => { const o0 = m0 + oi * os, o1 = o0 + os; return (<g key={o}>
                <path d={seg(R2, R3, o0, o1)} fill={on(o) ? g.color : tint(g.color, 30)} />
                {radial(t(o), (o0 + o1) / 2, R2, R3, 8.5, on(o) ? '#fff' : ink)}</g>); })}
            </g>); })}
        </g>);
    });
    body = <>{body}<circle cx={C} cy={C} r={R0 - 2} fill="var(--surface)" />{flat(t('Tap a color'), C, C - 6, 9, 'var(--muted)', 50)}{flat(t('to zoom in'), C, C + 6, 9, 'var(--muted)', 50)}</>;
  } else {
    // Zoomed in on one emotion: its feelings fill the circle, big enough to tap. Tap a word to pick it.
    const g = WHEEL[fam], R0 = 44, R1 = 124, R2 = 198, gs = TAU / g.groups.length;
    body = <>
      {g.groups.map(([m, outs], mi) => { const m0 = mi * gs, m1 = m0 + gs, os = gs / outs.length;
        return (<g key={m}>
          <g className="ew-word" {...act2(() => toggle(m))} aria-pressed={on(m)} aria-label={t(m)}>
            <path d={seg(R0, R1, m0, m1)} fill={on(m) ? g.color : tint(g.color, 55)} />{radial(t(m), (m0 + m1) / 2, R0, R1, 13, on(m) ? '#fff' : ink, true)}</g>
          {outs.map((o, oi) => { const o0 = m0 + oi * os, o1 = o0 + os; return (
            <g key={o} className="ew-word" {...act2(() => toggle(o))} aria-pressed={on(o)} aria-label={t(o)}>
              <path d={seg(R1, R2, o0, o1)} fill={on(o) ? g.color : tint(g.color, 28)} />{radial(t(o), (o0 + o1) / 2, R1, R2, 12, on(o) ? '#fff' : ink)}</g>); })}
        </g>); })}
      <g className="ew-word" {...act2(() => toggle(g.name))} aria-pressed={on(g.name)} aria-label={t(g.name)}>
        <circle cx={C} cy={C} r={R0 - 2} fill={on(g.name) ? g.color : tint(g.color, 80)} />{flat(t(g.name), C, C, 14, '#fff', 72)}</g>
    </>;
  }
  return (
    <div className="ewheel">
      <svg viewBox="0 0 400 400" role="group" aria-label={t('Emotion wheel')}>{body}</svg>
      {fam !== null && <div className="ew-nav"><button className="linkish" onClick={() => setFam(null)}>‹ {t('All emotions')}</button><span className="sub">{t('Tap any word that fits. Tap again to undo.')}</span></div>}
      {fam !== null && (
        <div className="chips ew-words" style={{ ['--c' as any]: WHEEL[fam].color }}>
          {famWords(WHEEL[fam]).map((x) => <button key={x} className="chip" aria-pressed={on(x)} onClick={() => toggle(x)}>{t(x)}</button>)}
        </div>
      )}
      {own.length > 0 && <><div className="lbl" style={{ marginTop: 10 }}>{t('My own words')}</div>
        <div className="chips">{own.map((x) => <button key={x} className="chip" aria-pressed={on(x)} onClick={() => toggle(x)} data-notr>{x}</button>)}</div></>}
      <form className="row ew-add" onSubmit={(e) => { e.preventDefault(); addOwn(); }}>
        <input type="text" value={word} maxLength={30} placeholder={t('Name it in your own words')} aria-label={t('Add your own feeling')} onChange={(e) => setWord(e.target.value)} />
        <button className="btn small" type="submit">{t('Add')}</button>
      </form>
      {f.length > 0 && <div className="ew-picked"><span className="sub">{t('You picked:')}</span> {f.map((x) => { const i = famOfWord(x); return (
        <button key={x} className="ew-tag" style={{ ['--c' as any]: i >= 0 ? WHEEL[i].color : 'var(--plum)' }} onClick={() => toggle(x)} aria-label={t('Remove {x}', { x: t(x) })}>{t(x)} ×</button>); })}</div>}
    </div>
  );
}

const moodOf = (v: number) => MOODS.find((m) => m[0] === Math.min(5, Math.max(1, Math.round(v)))) || MOODS[2];
type MoodLog = Record<string, MoodEntry | MoodEntry[]>;
// A day can hold one check-in (older saves) or several; always read it as a list, oldest first
export const dayList = (m: MoodLog, k: string): MoodEntry[] => { const x = m[k]; return !x ? [] : Array.isArray(x) ? x : [x]; };
const dayAvg = (l: MoodEntry[]) => (l.length ? l.reduce((a, e) => a + e.v, 0) / l.length : 0);
const useMood = () => { const { S } = useWW(); return (S.tools.mood || {}) as MoodLog; };
const allEntries = (m: MoodLog) => Object.keys(m).sort().flatMap((k) => dayList(m, k).map((e, i) => ({ k, i, e })));
const topOf = (lists: (string[] | undefined)[], n = 3) => {
  const c: Record<string, number> = {}; lists.forEach((l) => (l || []).forEach((x) => (c[x] = (c[x] || 0) + 1)));
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n).map(([x]) => x);
};
const countOf = (lists: (string[] | undefined)[]) => { const c: Record<string, number> = {}; lists.forEach((l) => (l || []).forEach((x) => (c[x] = (c[x] || 0) + 1))); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const timeOf = (e: MoodEntry) => (e.at ? new Date(e.at).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' }) : '');
const feelText = (e: MoodEntry) => (e.f || []).map((x) => t(x)).join(' · ');

/* ---------- Today: "How are you feeling?" (as many check-ins a day as you like) ---------- */
export function MoodCheckin() {
  const { S, act, toast, setView, setIntent } = useWW();
  const { T, TODAY } = today();
  const mood = useMood(), list = dayList(mood, T);
  const [form, setForm] = useState<number | 'new' | null>(null); // which check-in is open: an index, a new one, or none
  const [v, setV] = useState(0);
  const [f, setF] = useState<string[]>([]);
  const [n, setN] = useState('');
  const showForm = form !== null || !list.length;
  const open = (i: number | 'new') => { const e = i === 'new' ? null : list[i]; setV(e?.v || 0); setF(e?.f || []); setN(e?.n || ''); setForm(i); };
  const write = (l: MoodEntry[]) => { const next = { ...mood }; if (l.length) next[T] = l; else delete next[T]; act.saveTool('mood', next); };
  const save = () => {
    if (!v) return;
    const isNew = form === null || form === 'new';
    const e: MoodEntry = { v, f, n: n.trim(), at: isNew ? new Date().toISOString() : list[form as number].at || new Date().toISOString() };
    write(isNew ? [...list, e] : list.map((x, i) => (i === form ? e : x)));
    // Each new check-in counts toward a "Check in with my mood" goal
    const g = S.goals.find((x) => /\bmood\b/i.test(x.title) && x.type === 'habit');
    if (g && isNew) act.log(g.id, 1, T);
    setForm(null); setV(0); setF([]); setN('');
    toast(v <= 2 ? t('Saved. Thank you for being honest with yourself.') : t('Mood saved'));
  };
  const remove = (i: number) => { if (!confirm(t('Delete this check-in?'))) return; write(list.filter((_, j) => j !== i)); setForm(null); };
  const latest = showForm && v ? v : list.length ? list[list.length - 1].v : 0;
  const week = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - TODAY.getDay()));
  return (
    <section className="card mood">
      <div className="card-head"><h2>{t('How are you feeling?')}</h2><button className="linkish" onClick={() => setView('mood')}>{t('Mood history')}</button></div>
      {list.length > 0 && (
        <div className="mood-list">
          {list.map((e, i) => (
            <div key={i} className={`mood-row ${form === i ? 'editing' : ''}`}>
              <span className="mood-big" aria-hidden="true">{moodOf(e.v)[2]}</span>
              <div className="mood-row-main">
                <div><b style={{ color: moodOf(e.v)[3] }}>{t(moodOf(e.v)[1])}</b> <span className="sub">{timeOf(e)}</span></div>
                {e.f?.length ? <div className="sub">{feelText(e)}</div> : null}{e.n && <p className="mood-note">“{e.n}”</p>}
              </div>
              <div className="mood-row-act"><button className="linkish" onClick={() => open(i)}>{t('Edit')}</button><button className="x" onClick={() => remove(i)} aria-label={t('Delete this check-in?')}>×</button></div>
            </div>))}
        </div>
      )}
      {showForm ? (<>
        {list.length > 0 && <div className="lbl" style={{ marginTop: 12 }}>{form === 'new' ? t('New check-in') : t('Edit check-in')}</div>}
        <div className="mood-faces" role="group" aria-label={t('Your mood')}>
          {MOODS.map(([x, name, emo, col]) => (
            <button key={x} className="mood-face" aria-pressed={v === x} style={{ ['--c' as any]: col }} onClick={() => setV(x)}><span aria-hidden="true">{emo}</span><small>{t(name)}</small></button>
          ))}
        </div>
        {v > 0 && (<>
          <div className="lbl" style={{ marginTop: 12 }}>{t('What are you feeling?')} <span className="sub" style={{ fontWeight: 400 }}>{t('(tap the wheel, pick any)')}</span></div>
          <EmotionWheel f={f} setF={setF} />
          <textarea style={{ marginTop: 10 }} rows={2} value={n} maxLength={500} placeholder={t('What’s behind it? (optional)')} aria-label={t('Note')} onChange={(e) => setN(e.target.value)} />
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            <button className="btn primary" onClick={save}>{t('Save mood')}</button>
            {list.length > 0 && <button className="btn" onClick={() => setForm(null)}>{t('Cancel')}</button>}
          </div>
        </>)}
      </>) : (
        <button className="btn small" style={{ marginTop: 10 }} onClick={() => open('new')}>{t('+ Add another check-in')}</button>
      )}
      {latest > 0 && latest <= 2 && (
        <p className="note" style={{ margin: '12px 0 0' }}>
          {t('Hard days happen. Be gentle with yourself today.')} <button className="linkish" onClick={() => { setIntent({ tool: 'coping' }); setView('resources'); }}>{t('Try a coping skill')}</button>
          {latest === 1 && <><br />{t('If you’re thinking about hurting yourself, call or text 988 any time. You don’t have to go through it alone.')}</>}
        </p>
      )}
      <div className="mood-week" aria-label={t('This week')}>
        {week.map((d) => { const k = key(d), l = dayList(mood, k), fut = d > TODAY; return (
          <div key={k} className={`${k === T ? 'today' : ''} ${fut ? 'fut' : ''}`} title={l.length ? t(moodOf(dayAvg(l))[1]) : ''}>
            <b aria-hidden="true">{l.length ? moodOf(dayAvg(l))[2] : fut ? '' : '·'}</b><span>{d.toLocaleDateString(loc(), { weekday: 'narrow' })}{l.length > 1 ? ` ×${l.length}` : ''}</span>
          </div>); })}
      </div>
    </section>
  );
}

/* ---------- Month calendars, colored by each day's average mood ---------- */
function MonthCal({ year, month, mood }: { year: number; month: number; mood: MoodLog }) {
  const { TODAY } = today();
  const first = new Date(year, month, 1), dim = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(first.getDay()).fill(null), ...Array.from({ length: dim }, (_, i) => new Date(year, month, i + 1))];
  return (
    <div className="mcal">
      <div className="mcal-h">{first.toLocaleDateString(loc(), { month: 'long', year: 'numeric' })}</div>
      <div className="mcal-g">
        {Array.from({ length: 7 }, (_, i) => <b key={'h' + i}>{new Date(2023, 0, 1 + i).toLocaleDateString(loc(), { weekday: 'narrow' })}</b>)}
        {cells.map((d, i) => { if (!d) return <span key={i} className="blank" />; const k = key(d), l = dayList(mood, k);
          return <span key={i} className={d > TODAY ? 'fut' : ''} style={l.length ? { background: moodOf(dayAvg(l))[3], color: '#fff' } : undefined} title={l.length ? `${fmtDate(k, { month: 'short', day: 'numeric' })}: ${t(moodOf(dayAvg(l))[1])}${l.length > 1 ? ` (${l.length})` : ''}` : ''}>{d.getDate()}</span>; })}
      </div>
    </div>
  );
}

/* ---------- Progress: a short summary with a link to the full history ---------- */
export function MoodHistory() {
  const { setView } = useWW();
  const mood = useMood(), { TODAY } = today();
  const all = allEntries(mood);
  return (
    <section className="card mood-hist">
      <div className="card-head"><h2>{t('Mood over time')}</h2><button className="linkish" onClick={() => setView('mood')}>{t('See all')} ›</button></div>
      {all.length ? (<>
        <MonthCal year={TODAY.getFullYear()} month={TODAY.getMonth()} mood={mood} />
        <div className="mood-legend">{MOODS.map(([x, name, emo, col]) => <span key={x}><i style={{ background: col }} />{emo} {t(name)}</span>)}</div>
        <button className="btn small" style={{ marginTop: 12 }} onClick={() => setView('mood')}>{t('Open your full mood history')}</button>
      </>) : <p className="empty" style={{ margin: 0 }}>{t('Check in with your mood on the Today page and your patterns will show up here.')}</p>}
    </section>
  );
}

/* ---------- Mood tab: look back over weeks and months, print or download for a therapist ---------- */
const RANGES: [string, number][] = [['4 weeks', 28], ['3 months', 91], ['6 months', 182], ['1 year', 365], ['All', 0]];
export function MoodPage() {
  const { profile, setView } = useWW();
  const mood = useMood(), { TODAY } = today();
  const [range, setRange] = useState(91);
  const all = allEntries(mood);
  const firstK = all.length ? all[0].k : key(TODAY);
  const fromK = range ? key(addDays(TODAY, -range + 1)) : firstK;
  const inR = all.filter((x) => x.k >= fromK && x.k <= key(TODAY));
  const days = [...new Set(inR.map((x) => x.k))];
  const avg = inR.length ? inR.reduce((a, x) => a + x.e.v, 0) / inR.length : 0;
  const feelings = countOf(inR.map((x) => x.e.f));
  const good = topOf(inR.filter((x) => x.e.v >= 4).map((x) => x.e.f)), hard = topOf(inR.filter((x) => x.e.v <= 2).map((x) => x.e.f));
  const dist = MOODS.map(([v]) => inR.filter((x) => x.e.v === v).length);
  // Months to show as calendars, newest first
  const months: [number, number][] = []; { const s = fromK < firstK ? firstK : fromK; let d = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1); const stop = new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, 1); while (d >= stop && months.length < 24) { months.push([d.getFullYear(), d.getMonth()]); d = new Date(d.getFullYear(), d.getMonth() - 1, 1); } }
  // Chart: each day's average, oldest on the left
  const chartDays = (() => { const out: [string, number][] = []; const start = range ? addDays(TODAY, -range + 1) : new Date(+firstK.slice(0, 4), +firstK.slice(5, 7) - 1, +firstK.slice(8, 10)); for (let d = start; d <= TODAY; d = addDays(d, 1)) { const l = dayList(mood, key(d)); out.push([key(d), l.length ? dayAvg(l) : 0]); } return out; })();
  const W = 640, H = 200, px = 34, py = 14, nD = Math.max(1, chartDays.length - 1);
  const xOf = (i: number) => px + (i * (W - px - 10)) / nD, yOf = (v: number) => py + ((5 - v) * (H - 2 * py)) / 4;
  const pts = chartDays.map(([k, v], i) => (v ? `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}` : '')).filter(Boolean);
  const csv = () => {
    const q = (s: string) => `"${String(s).replace(/"/g, '""')}"`;
    const rows = [['Date', 'Time', 'Mood (1-5)', 'Mood', 'Feelings', 'Note'], ...inR.map(({ k, e }) => [k, timeOf(e), String(e.v), t(moodOf(e.v)[1]), (e.f || []).map((x) => t(x)).join('; '), e.n || ''])];
    const blob = new Blob(['﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `wellwheel-moods-${fromK}-to-${key(TODAY)}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const who = (profile?.display_name || '').trim();
  return (
    <div className="mood-page">
      <header className="top"><div><div className="brand">{t('Mood')}</div><h1>{t('Your mood over time')}</h1>
        <div className="sub">{who ? `${who} · ` : ''}{fmtDate(fromK, { month: 'short', day: 'numeric', year: 'numeric' })} – {fmtDate(key(TODAY), { month: 'short', day: 'numeric', year: 'numeric' })}</div></div></header>
      <div className="stack">
        <section className="card no-print">
          <div className="chips" role="group" aria-label={t('Time range')}>{RANGES.map(([l, d]) => <button key={l} className="chip" aria-pressed={range === d} onClick={() => setRange(d)}>{t(l)}</button>)}</div>
          <p className="sub" style={{ margin: '10px 0 8px' }}>{t('Bringing this to a therapist or doctor? Print it or save it as a PDF, or download a spreadsheet.')}</p>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button className="btn primary small" onClick={() => window.print()} disabled={!inR.length}>🖨 {t('Print or save as PDF')}</button>
            <button className="btn small" onClick={csv} disabled={!inR.length}>⬇ {t('Download spreadsheet (CSV)')}</button>
          </div>
        </section>
        {!inR.length ? (
          <section className="card"><p className="empty" style={{ margin: 0 }}>{all.length ? t('No check-ins in this time range.') : t('Check in with your mood on the Today page and your patterns will show up here.')}</p>
            {!all.length && <button className="btn small" style={{ marginTop: 10 }} onClick={() => setView('today')}>{t('Go to Today')}</button>}</section>
        ) : (<>
          <section className="card">
            <div className="sumgrid">
              <div><div className="k">{t('Check-ins')}</div><div className="v">{inR.length}</div></div>
              <div><div className="k">{t('Days with a check-in')}</div><div className="v">{days.length}</div></div>
              <div><div className="k">{t('Average mood')}</div><div className="v">{moodOf(avg)[2]} {t(moodOf(avg)[1])}</div></div>
            </div>
            <div className="mood-dist">{MOODS.map(([v, name, emo, col], i) => <div key={v}><span>{emo} {t(name)}</span><span className="hb-t"><span style={{ width: `${inR.length ? (dist[i] / inR.length) * 100 : 0}%`, background: col }} /></span><b>{dist[i]}</b></div>)}</div>
          </section>
          <section className="card">
            <h2>{t('Daily average')}</h2>
            <svg className="mood-chart" viewBox={`0 0 ${W} ${H + 18}`} role="img" aria-label={t('Daily average')}>
              {MOODS.map(([v, , emo]) => <g key={v}><line x1={px} x2={W - 6} y1={yOf(v)} y2={yOf(v)} stroke="var(--line)" /><text x={px - 8} y={yOf(v) + 5} textAnchor="end" fontSize="14">{emo}</text></g>)}
              {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke="var(--plum)" strokeWidth="2" strokeLinejoin="round" opacity=".55" />}
              {chartDays.map(([k, v], i) => v ? <circle key={k} cx={xOf(i)} cy={yOf(v)} r={chartDays.length > 120 ? 2.5 : 4} fill={moodOf(v)[3]}><title>{`${fmtDate(k, { month: 'short', day: 'numeric' })}: ${t(moodOf(v)[1])}`}</title></circle> : null)}
              <text x={px} y={H + 14} fontSize="11" fill="var(--muted)">{fmtDate(chartDays[0][0], { month: 'short', day: 'numeric' })}</text>
              <text x={W - 6} y={H + 14} fontSize="11" fill="var(--muted)" textAnchor="end">{fmtDate(chartDays[chartDays.length - 1][0], { month: 'short', day: 'numeric' })}</text>
            </svg>
          </section>
          <section className="card">
            <h2>{t('By month')}</h2>
            <div className="mcal-list">{months.map(([y, m]) => <MonthCal key={`${y}-${m}`} year={y} month={m} mood={mood} />)}</div>
            <div className="mood-legend">{MOODS.map(([x, name, emo, col]) => <span key={x}><i style={{ background: col }} />{emo} {t(name)}</span>)}</div>
          </section>
          {feelings.length > 0 && (
            <section className="card">
              <h2>{t('Feelings')}</h2>
              <div className="feel-list">{feelings.slice(0, 15).map(([x, c]) => { const fi = famOfWord(x); return <span key={x} className="ew-tag" style={{ ['--c' as any]: fi >= 0 ? WHEEL[fi].color : 'var(--plum)' }}>{t(x)} · {c}</span>; })}</div>
              {(good.length > 0 || hard.length > 0) && <div className="mood-pat">
                {good.length > 0 && <div><div className="lbl">🙂 {t('On good days you often feel')}</div><p>{good.map((x) => t(x)).join(', ')}</p></div>}
                {hard.length > 0 && <div><div className="lbl">😔 {t('On hard days you often feel')}</div><p>{hard.map((x) => t(x)).join(', ')}</p></div>}
              </div>}
            </section>
          )}
          <section className="card">
            <h2>{t('Every check-in')}</h2>
            <div className="mood-log">
              {[...days].reverse().map((k) => (
                <div key={k} className="mood-day">
                  <div className="mood-day-h">{fmtDate(k, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
                  {dayList(mood, k).map((e, i) => (
                    <div key={i} className="mood-row">
                      <span className="mood-big" aria-hidden="true">{moodOf(e.v)[2]}</span>
                      <div className="mood-row-main"><div><b style={{ color: moodOf(e.v)[3] }}>{t(moodOf(e.v)[1])}</b> <span className="sub">{timeOf(e)}</span>{e.ex && <span className="example">{t('Example')}</span>}</div>
                        {e.f?.length ? <div className="sub">{feelText(e)}</div> : null}{e.n && <p className="mood-note">“{e.n}”</p>}</div>
                    </div>))}
                </div>))}
            </div>
          </section>
        </>)}
      </div>
    </div>
  );
}
