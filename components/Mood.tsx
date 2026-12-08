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
