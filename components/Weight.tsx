'use client';
// Weight goal on the Food tab: starting weight, goal, check-ins along the way, and optional private progress photos.
// Saved as tools.weight = { unit, start, startDate, goal, entries: [{ id, d, w, note?, photo? }] }.
// It can be switched off (tools.foodSet.noWeight) for anyone for whom tracking weight or their body isn't helpful.
import { useEffect, useRef, useState } from 'react';
import { fmtDate, fromKey, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { photoUrl, uploadPhoto, loadPhotos, deletePhoto, shrinkPhoto } from '@/lib/photos';
import { useWW } from './store';

export type WEntry = { id: string; d: string; w: number; note?: string; photo?: string };
export type WeightData = { unit?: 'lb' | 'kg'; start?: number; startDate?: string; goal?: number; entries?: WEntry[] };
const n1 = (v: number) => (Math.round(v * 10) / 10).toLocaleString(loc());
const LB = 0.45359237;

export const useWeight = () => {
  const { S } = useWW();
  const w = (S.tools.weight || {}) as WeightData;
  const entries = [...(w.entries || [])].sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  return { w, entries, unit: w.unit || 'lb' };
};

function Chart({ w, entries, unit }: { w: WeightData; entries: WEntry[]; unit: string }) {
  const pts = [...(w.start != null && w.startDate ? [{ d: w.startDate, w: w.start }] : []), ...entries];
  if (pts.length < 2) return null;
  const vals = [...pts.map((p) => p.w), ...(w.goal ? [w.goal] : [])];
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = Math.max(1, (hi - lo) * 0.12); lo -= pad; hi += pad;
  const t0 = fromKey(pts[0].d).getTime(), t1 = Math.max(fromKey(pts[pts.length - 1].d).getTime(), t0 + 864e5);
  const W = 320, H = 140, L = 34, R = 8, T = 10, B = 22;
  const x = (d: string) => L + ((fromKey(d).getTime() - t0) / (t1 - t0)) * (W - L - R), y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)} ${y(p.w).toFixed(1)}`).join('');
  return (
    <svg className="wt-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('Weight over time')}>
      {[hi - pad, (hi + lo) / 2, lo + pad].map((v, i) => <g key={i}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="var(--line)" /><text x={L - 4} y={y(v) + 3} textAnchor="end" fontSize="9" fill="var(--muted)">{Math.round(v)}</text></g>)}
      {w.goal != null && <><line x1={L} x2={W - R} y1={y(w.goal)} y2={y(w.goal)} stroke="var(--good)" strokeDasharray="4 3" /><text x={W - R} y={y(w.goal) - 3} textAnchor="end" fontSize="9" fill="var(--good)">{t('Goal')}</text></>}
      <path d={line} fill="none" stroke="var(--plum)" strokeWidth="2" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={x(p.d)} cy={y(p.w)} r="3" fill="var(--plum)"><title>{`${fmtDate(p.d)}: ${n1(p.w)} ${unit}`}</title></circle>)}
      <text x={L} y={H - 6} fontSize="9" fill="var(--muted)">{fmtDate(pts[0].d, { month: 'short', day: 'numeric' })}</text>
      <text x={W - R} y={H - 6} textAnchor="end" fontSize="9" fill="var(--muted)">{fmtDate(pts[pts.length - 1].d, { month: 'short', day: 'numeric' })}</text>
    </svg>
  );
}

export function WeightCard() {
  const { S, act, toast, mode } = useWW();
  const { w, entries, unit } = useWeight();
  const set = (S.tools.foodSet || {}) as Record<string, any>;
  const { T } = today();
  const save = (x: WeightData) => act.saveTool('weight', x);
  const setup = w.start == null;
  const [editGoal, setEditGoal] = useState(false);
  const [g, setG] = useState({ unit, start: w.start != null ? String(w.start) : '', startDate: w.startDate || T, goal: w.goal != null ? String(w.goal) : '' });
  const [e, setE] = useState({ d: T, w: '', note: '' });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [, bump] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const photoIds = entries.map((x) => x.photo).filter(Boolean) as string[];
  useEffect(() => { loadPhotos(photoIds).then(() => bump((n) => n + 1)).catch(() => {}); }, [photoIds.join(',')]);

  const saveGoal = (ev: any) => {
    ev.preventDefault();
    const start = +g.start, goal = g.goal === '' ? undefined : +g.goal;
    if (!(start > 0)) { toast(t('Enter your starting weight')); return; }
    // Switching pounds/kilograms converts what's already saved
    const f = g.unit === unit ? 1 : g.unit === 'kg' ? LB : 1 / LB, r = (v: number) => Math.round(v * f * 10) / 10;
    save({ ...w, unit: g.unit as any, start, startDate: g.startDate || T, goal: goal && goal > 0 ? goal : undefined, entries: f === 1 ? w.entries : (w.entries || []).map((x) => ({ ...x, w: r(x.w) })) });
    setEditGoal(false); toast(t('Saved'));
  };
  const addEntry = async (ev: any) => {
    ev.preventDefault();
    const v = +e.w; if (!(v > 0)) { toast(t('Enter your weight')); return; }
    setBusy(true);
    let photo: string | undefined;
    if (file) { try { photo = await uploadPhoto(await shrinkPhoto(file), mode !== 'user', 'mine'); } catch { toast(t('The photo couldn’t be added. Your weight was still saved.')); } }
    save({ ...w, entries: [...(w.entries || []), { id: uid(), d: e.d || T, w: v, note: e.note.trim().slice(0, 140) || undefined, photo }] });
    setE({ d: T, w: '', note: '' }); setFile(null); if (fileRef.current) fileRef.current.value = ''; setBusy(false); toast(t('Weight saved'));
  };
  const del = (x: WEntry) => { if (!confirm(t('Delete this check-in?'))) return; if (x.photo) deletePhoto(x.photo); save({ ...w, entries: (w.entries || []).filter((y) => y.id !== x.id) }); };
  const removePhoto = (x: WEntry) => { if (!x.photo || !confirm(t('Remove this photo?'))) return; deletePhoto(x.photo); save({ ...w, entries: (w.entries || []).map((y) => (y.id === x.id ? { ...y, photo: undefined } : y)) }); };
  const hide = () => { if (confirm(t('Hide weight tracking? Your saved entries stay private, and you can turn it back on in Settings at the bottom of this page.'))) act.saveTool('foodSet', { ...set, noWeight: true }); };

  const goalForm = (
    <form className="food-form" onSubmit={saveGoal}>
      <div className="food-row">
        <label>{t('Starting weight')}<input type="number" min="1" step="any" inputMode="decimal" value={g.start} onChange={(x) => setG({ ...g, start: x.target.value })} /></label>
        <label>{t('Goal weight')} <span className="sub">{t('(optional)')}</span><input type="number" min="1" step="any" inputMode="decimal" value={g.goal} onChange={(x) => setG({ ...g, goal: x.target.value })} /></label>
        <label>{t('Units')}<select value={g.unit} onChange={(x) => setG({ ...g, unit: x.target.value as any })}><option value="lb">{t('Pounds (lb)')}</option><option value="kg">{t('Kilograms (kg)')}</option></select></label>
      </div>
      <label className="food-size"><span>{t('Start date')}</span><input type="date" value={g.startDate} max={T} onChange={(x) => setG({ ...g, startDate: x.target.value })} /></label>
      <div className="row" style={{ gap: 8, marginTop: 6 }}><button className="btn primary" type="submit">{setup ? t('Start tracking') : t('Save changes')}</button>{!setup && <button type="button" className="btn" onClick={() => setEditGoal(false)}>{t('Cancel')}</button>}</div>
    </form>
  );

  const latest = entries.length ? entries[entries.length - 1] : null;
  const now = latest ? latest.w : w.start ?? 0;
  const change = w.start != null ? now - w.start : 0;
  const wantLoss = w.goal != null && w.start != null && w.goal < w.start;
  const total = w.goal != null && w.start != null ? Math.abs(w.goal - w.start) : 0;
  const toward = w.goal != null && w.start != null ? (wantLoss ? w.start - now : now - w.start) : 0;
  const pct = total ? Math.max(0, Math.min(100, (toward / total) * 100)) : 0;
  const left = w.goal != null ? (wantLoss ? now - w.goal : w.goal - now) : 0;
  const photos = entries.filter((x) => x.photo && photoUrl(x.photo!));

  return (
    <section className="card wt">
      <div className="card-head"><h2>{t('Weight goal')}</h2><button className="linkish" onClick={hide}>{t('Hide this')}</button></div>
      <div className="rule" />
      {setup ? (
        <>
          <p className="sub" style={{ margin: '0 0 10px' }}>{t('Working toward a weight goal? Enter where you’re starting and where you’d like to be, then check in along the way. Photos are optional and private to you.')}</p>
          {goalForm}
        </>
      ) : (
        <>
          {editGoal ? goalForm : (
            <>
              <div className="wt-stats">
                <div><span className="sub">{t('Start')}</span><b>{n1(w.start!)} {unit}</b><span className="sub">{fmtDate(w.startDate!, { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>
                <div><span className="sub">{t('Now')}</span><b>{n1(now)} {unit}</b><span className="sub">{change === 0 ? t('No change yet') : change < 0 ? t('Down {n}', { n: `${n1(-change)} ${unit}` }) : t('Up {n}', { n: `${n1(change)} ${unit}` })}</span></div>
                <div><span className="sub">{t('Goal')}</span><b>{w.goal != null ? `${n1(w.goal)} ${unit}` : '—'}</b><span className="sub">{w.goal == null ? '' : left <= 0 ? t('Reached! 🎉') : t('{n} to go', { n: `${n1(left)} ${unit}` })}</span></div>
              </div>
              {total > 0 && <><div className="bar" style={{ height: 10, margin: '12px 0 4px' }}><span style={{ width: `${pct}%`, background: 'var(--good)' }} /></div>
                <p className="sub" style={{ margin: 0 }}>{t('{n}% of the way to your goal', { n: Math.round(pct) })}</p></>}
              <Chart w={w} entries={entries} unit={unit} />
              <button className="linkish" style={{ marginTop: 6 }} onClick={() => { setG({ unit, start: String(w.start), startDate: w.startDate || T, goal: w.goal != null ? String(w.goal) : '' }); setEditGoal(true); }}>✎ {t('Change starting weight or goal')}</button>
            </>
          )}
          <div className="lbl" style={{ marginTop: 14 }}>{t('Check in')}</div>
          <form className="food-form" onSubmit={addEntry}>
            <div className="food-row two">
              <label>{t('Weight')} ({unit})<input type="number" min="1" step="any" inputMode="decimal" value={e.w} onChange={(x) => setE({ ...e, w: x.target.value })} /></label>
              <label>{t('Date')}<input type="date" value={e.d} max={T} onChange={(x) => setE({ ...e, d: x.target.value })} /></label>
            </div>
            <div className="row" style={{ gap: 8, alignItems: 'center' }}>
              <label className="btn small wt-file">📷 {file ? t('Change photo') : t('Add a photo (optional)')}<input ref={fileRef} type="file" accept="image/*" onChange={(x) => setFile(x.target.files?.[0] || null)} /></label>
              {file && <><span className="sub" data-notr style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>{file.name}</span><button type="button" className="x" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ''; }} aria-label={t('Remove this photo?')}>×</button></>}
            </div>
            <input type="text" maxLength={140} value={e.note} onChange={(x) => setE({ ...e, note: x.target.value })} placeholder={t('Note (optional), e.g. how you’re feeling')} aria-label={t('Note')} />
            <div><button className="btn primary" type="submit" disabled={busy}>{busy ? t('Saving…') : t('Save check-in')}</button></div>
          </form>
          <p className="hint">{t('Weight naturally goes up and down from day to day with water, salt, sleep and hormones. The trend over weeks tells you more than any single day, and weighing once a week is plenty.')}</p>
          {photos.length > 0 && (
            <>
              <div className="lbl" style={{ marginTop: 12 }}>{t('Progress photos')}</div>
              {photos.length > 1 && <div className="wt-compare">{[photos[0], photos[photos.length - 1]].map((x, i) => <figure key={x.id}><img src={photoUrl(x.photo!)} alt={t('Progress photo from {x}', { x: fmtDate(x.d) })} /><figcaption>{i ? t('Latest') : t('First')} · {fmtDate(x.d, { month: 'short', day: 'numeric', year: 'numeric' })}</figcaption></figure>)}</div>}
              <div className="wt-photos">{[...photos].reverse().map((x) => <figure key={x.id}><a href={photoUrl(x.photo!)} target="_blank" rel="noreferrer"><img src={photoUrl(x.photo!)} alt={t('Progress photo from {x}', { x: fmtDate(x.d) })} /></a><figcaption>{fmtDate(x.d, { month: 'short', day: 'numeric' })} · {n1(x.w)} {unit} <button className="x" onClick={() => removePhoto(x)} aria-label={t('Remove this photo?')}>×</button></figcaption></figure>)}</div>
              <p className="hint">{t('Your photos are private. Only you can see them, and they’re never included in reports.')}</p>
            </>
          )}
          {entries.length > 0 && (
            <details className="fold-in"><summary>{t('All check-ins')} ({entries.length})</summary>
              {[...entries].reverse().map((x) => (
                <div key={x.id} className="food-item"><div className="food-item-main"><b>{n1(x.w)} {unit}</b> <span className="sub">{fmtDate(x.d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}{x.photo ? ' · 📷' : ''}</span>{x.note && <div className="sub" data-notr>{x.note}</div>}</div>
                  <button className="x" onClick={() => del(x)} aria-label={t('Delete this check-in?')}>×</button></div>))}
            </details>
          )}
        </>
      )}
    </section>
  );
}
