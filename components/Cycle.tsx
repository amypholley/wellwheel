'use client';
// Physical › Cycle: an optional period tracker. Off until the person turns it on, for anyone who wants it.
// Extra private: only in their own "cycle" row; never shared, never in emails, notifications, ads or reports.
import { useState } from 'react';
import { fmtDate, key, today, uid } from '@/lib/core';
import { CRAVINGS, CycleData, DayLog, FLOWS, Flow, MOODS, Period, SYMPTOMS, addDays, between, compare, current, nextStart, sorted, stats } from '@/lib/cycle';
import { t } from '@/lib/i18n';
import { useWW } from './store';

const when = (k: string, y = false) => fmtDate(k, y ? { month: 'short', day: 'numeric', year: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' });
const FLOW_L: Record<Flow, string> = { spotting: 'Spotting', light: 'Light', medium: 'Medium', heavy: 'Heavy' };

function PrivacyNote() {
  return (
    <ul className="cy-priv">
      <li>{t('Only you can see it. It’s never shared, not even with a partner you’ve connected.')}</li>
      <li>{t('It’s never used for ads, and never appears in emails or notifications.')}</li>
      <li>{t('You can download it or delete all of it at any time.')}</li>
    </ul>
  );
}

export function CyclePage() {
  const { S, act, toast, mode, setAuthOpen } = useWW();
  const c = (S.tools.cycle || {}) as CycleData;
  const tk = key(today().TODAY);
  const save = (next: CycleData) => act.saveTool('cycle', { ...c, ...next });
  const [logDay, setLogDay] = useState(tk);
  const [draft, setDraft] = useState<DayLog | null>(null);
  const [editP, setEditP] = useState<Period | null>(null);
  const [startDay, setStartDay] = useState<string | null>(null);
  const [delAll, setDelAll] = useState(false);

  if (!c.on) return (
    <section className="card cy-card">
      <div className="card-head"><h2>{t('Period tracker')}</h2><span className="sub">{t('Optional')}</span></div>
      <p style={{ marginTop: 0 }}>{t('Track your period, flow, symptoms, mood and cravings, and see an estimate of when your next period may start. It’s off until you turn it on.')}</p>
      <PrivacyNote />
      <button className="btn primary" onClick={() => { if (mode === 'guest') { toast(t('Sign up to use the period tracker')); setAuthOpen('signup'); return; } save({ on: true }); }}>{t('Turn on the period tracker')}</button>
      {sorted(c).length > 0 && <p className="hint">{t('Your earlier period data is still saved. You can delete it after turning the tracker on.')}</p>}
    </section>
  );

  const ps = sorted(c), cur = current(c, tk), st = stats(c), next = nextStart(c, tk);
  const day = (d: string) => c.days?.[d] || {};
  const d0 = draft ?? day(logDay);
  const setD = (patch: Partial<DayLog>) => setDraft({ ...d0, ...patch });
  const togg = (k: 'sym' | 'mood' | 'crave', v: string) => { const a = d0[k] || []; setD({ [k]: a.includes(v) ? a.filter((x) => x !== v) : [...a, v] } as any); };
  const saveDay = () => {
    const clean: DayLog = {}; if (d0.flow) clean.flow = d0.flow; (['sym', 'mood', 'crave'] as const).forEach((k) => { if (d0[k]?.length) clean[k] = d0[k]; }); if (d0.note?.trim()) clean.note = d0.note.trim().slice(0, 1000);
    const days = { ...(c.days || {}) }; if (Object.keys(clean).length) days[logDay] = clean; else delete days[logDay];
    save({ days }); setDraft(null); toast(t('Saved'));
  };
  const startPeriod = (d: string) => {
    if (ps.some((p) => p.start === d)) return;
    // An earlier period with no end date gets one: the day before this start, or 7 days long if that's sooner
    const periods = ps.map((p) => { if (p.end || p.start >= d) return p; const dayBefore = addDays(d, -1), week = addDays(p.start, 6); return { ...p, end: dayBefore < week ? dayBefore : week }; });
    save({ periods: [...periods, { id: uid(), start: d }] }); setStartDay(null); toast(t('Saved'));
  };
  const endPeriod = (p: Period, d: string) => save({ periods: ps.map((x) => (x.id === p.id ? { ...x, end: d < p.start ? p.start : d } : x)) });
  const cmp = c.compare ? compare(c, S.tools, tk) : null;
  const daysToNext = next ? between(tk, next) : null;

  const download = () => {
    const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), note: 'WellWheel period tracker data', periods: ps, days: c.days || {} }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `wellwheel-period-data-${tk}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="stack">
      <section className="card cy-card">
        <div className="card-head"><h2>{t('Period tracker')}</h2></div>
        {cur ? (<>
          <p className="cy-big">{t('Day {n} of your period', { n: between(cur.start, tk) + 1 })}</p>
          <p className="sub" style={{ marginTop: 0 }}>{t('Started {date}', { date: when(cur.start) })}{cur.end ? ' · ' + t('ends {date}', { date: when(cur.end) }) : ''}</p>
          {!cur.end && <button className="btn" onClick={() => endPeriod(cur, tk)}>{t('My period ended today')}</button>}
        </>) : (
          <p className="cy-big">{next ? (daysToNext === 0 ? t('Your next period may start today') : daysToNext === 1 ? t('Your next period may start in about 1 day') : t('Your next period may start in about {n} days', { n: daysToNext! })) : ps.length ? t('Log one more period to see an estimate.') : t('Log your period to get started.')}</p>
        )}
        {next && <p style={{ marginTop: 0 }}>{t('Next period, estimated: around {date}', { date: when(next) })}{st.spread != null && st.spread > 7 ? ' · ' + t('your cycles vary, so it could be earlier or later') : ''}</p>}
        {next && <p className="cy-disclaim">{t('This is an estimate based on the dates you logged. It isn’t medical advice, and it can’t be used as birth control.')}</p>}
        {(st.cycle || st.length) && <p className="sub">{[st.cycle && t('Average cycle: {n} days', { n: st.cycle }), st.length && t('Average period: {n} days', { n: st.length })].filter(Boolean).join(' · ')}</p>}
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {startDay == null ? <button className="btn primary" onClick={() => setStartDay(tk)}>{cur ? t('Log a different start date') : t('My period started')}</button> : (
            <div className="cy-start"><label className="lbl" htmlFor="cy-start">{t('Start date')}</label>
              <div className="row" style={{ gap: 8 }}><input id="cy-start" type="date" max={tk} value={startDay} onChange={(e) => setStartDay(e.target.value)} />
                <button className="btn primary" disabled={!startDay} onClick={() => startPeriod(startDay)}>{t('Save')}</button><button className="btn" onClick={() => setStartDay(null)}>{t('Cancel')}</button></div></div>
          )}
        </div>
      </section>

      <section className="card cy-card">
        <div className="card-head"><h2>{t('How are you today?')}</h2></div>
        <label className="lbl" htmlFor="cy-day">{t('Day')}</label>
        <input id="cy-day" type="date" max={tk} value={logDay} onChange={(e) => { setLogDay(e.target.value || tk); setDraft(null); }} style={{ maxWidth: 220 }} />
        <p className="lbl cy-h">{t('Flow')}</p>
        <div className="chips">{FLOWS.map((f) => <button key={f} className="chip" aria-pressed={d0.flow === f} onClick={() => setD({ flow: d0.flow === f ? undefined : f })}>{t(FLOW_L[f])}</button>)}</div>
        <p className="lbl cy-h">{t('Symptoms')}</p>
        <div className="chips">{SYMPTOMS.map((s) => <button key={s} className="chip" aria-pressed={!!d0.sym?.includes(s)} onClick={() => togg('sym', s)}>{t(s)}</button>)}</div>
        <p className="lbl cy-h">{t('Mood')}</p>
        <div className="chips">{MOODS.map((s) => <button key={s} className="chip" aria-pressed={!!d0.mood?.includes(s)} onClick={() => togg('mood', s)}>{t(s)}</button>)}</div>
        <p className="lbl cy-h">{t('Cravings')}</p>
        <div className="chips">{CRAVINGS.map((s) => <button key={s} className="chip" aria-pressed={!!d0.crave?.includes(s)} onClick={() => togg('crave', s)}>{t(s)}</button>)}</div>
        <label className="lbl cy-h" htmlFor="cy-note">{t('Notes')} <span className="sub">{t('(optional)')}</span></label>
        <textarea id="cy-note" rows={2} maxLength={1000} value={d0.note || ''} onChange={(e) => setD({ note: e.target.value })} />
        <button className="btn primary" style={{ marginTop: 10 }} disabled={!draft} onClick={saveDay}>{t('Save')}</button>
      </section>

      <section className="card cy-card">
        <div className="card-head"><h2>{t('Your periods')}</h2></div>
        {!ps.length && <p className="empty" style={{ marginTop: 0 }}>{t('Nothing logged yet.')}</p>}
        <div className="sv-list">
          {[...ps].reverse().slice(0, 12).map((p, i, arr) => {
            const prev = arr[i + 1], len = p.end ? between(p.start, p.end) + 1 : null;
            return editP?.id === p.id ? (
              <div key={p.id} className="sv-item cy-edit">
                <div className="sv-two"><div><label className="lbl" htmlFor="cy-es">{t('Start date')}</label><input id="cy-es" type="date" max={tk} value={editP.start} onChange={(e) => setEditP({ ...editP, start: e.target.value })} /></div>
                  <div><label className="lbl" htmlFor="cy-ee">{t('End date')}</label><input id="cy-ee" type="date" min={editP.start} value={editP.end || ''} onChange={(e) => setEditP({ ...editP, end: e.target.value || undefined })} /></div></div>
                <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <button className="btn small primary" disabled={!editP.start} onClick={() => { save({ periods: ps.map((x) => (x.id === p.id ? editP : x)) }); setEditP(null); }}>{t('Save')}</button>
                  <button className="btn small" onClick={() => setEditP(null)}>{t('Cancel')}</button>
                  <button className="btn small danger" onClick={() => { save({ periods: ps.filter((x) => x.id !== p.id) }); setEditP(null); }}>{t('Delete')}</button>
                </div>
              </div>
            ) : (
              <div key={p.id} className="sv-item cd-row">
                <span><b>{when(p.start, true)}{p.end ? ' – ' + when(p.end, true) : ''}</b><span className="sub">{[len && (len === 1 ? t('1 day') : t('{n} days', { n: len })), prev && t('{n}-day cycle', { n: between(prev.start, p.start) })].filter(Boolean).join(' · ') || t('Still going, or no end date yet')}</span></span>
                <button className="btn small" onClick={() => setEditP(p)}>{t('Edit')}</button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card cy-card">
        <div className="card-head"><h2>{t('Patterns with spending and mood')}</h2><span className="sub">{t('Optional')}</span></div>
        <label className="row sv-check"><input type="checkbox" checked={!!c.compare} onChange={(e) => save({ compare: e.target.checked })} /> {t('Compare my cycle with my spending and mood')}</label>
        {!c.compare ? <p className="hint">{t('Off unless you turn it on. It only looks at your own receipts and mood check-ins, right here in the app.')}</p>
          : !cmp?.ready ? <p className="hint">{t('After you’ve logged 2 periods, gentle patterns will show up here.')}</p> : (
            <div className="cy-pat">
              {!cmp.spend && !cmp.mood && !cmp.sym && !cmp.crave && <p>{t('No clear patterns yet. They can take a few cycles to show up.')}</p>}
              {cmp.spend === 'more' && <p>{t('You tend to spend more around this time.')}{daysToNext != null && daysToNext <= 7 && !cur ? ' ' + t('Your next period may be coming up soon, so this could be a good week to plan ahead.') : ''}</p>}
              {cmp.spend === 'less' && <p>{t('You tend to spend a little less around this time.')}</p>}
              {cmp.mood === 'lower' && <p>{t('Your mood tends to be a bit lower around this time. Be extra gentle with yourself.')}</p>}
              {cmp.mood === 'higher' && <p>{t('Your mood tends to be a bit brighter around this time.')}</p>}
              {cmp.sym && <p>{t('Symptom you log most often: {s}.', { s: t(cmp.sym) })}</p>}
              {cmp.crave && <p>{t('Craving you log most often: {s}.', { s: t(cmp.crave) })}</p>}
            </div>
          )}
        {c.compare && <p className="cy-disclaim">{t('These are patterns, not a diagnosis. If something worries you, talk with a doctor or nurse.')}</p>}
      </section>

      <section className="card cy-card">
        <div className="card-head"><h2>{t('Your privacy')}</h2></div>
        <PrivacyNote />
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <button className="btn" onClick={download}>{t('Download my period data')}</button>
          <button className="btn" onClick={() => save({ on: false })}>{t('Turn off the tracker')}</button>
        </div>
        <p className="hint">{t('Turning it off hides the tracker. Your data stays until you delete it.')}</p>
        {delAll ? (
          <div className="rc-warn"><b>{t('Delete all of your period data?')}</b> {t('This removes every date and note from your account and turns the tracker off. It can’t be undone.')}
            <div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={() => { act.deleteTool('cycle'); setDelAll(false); toast(t('Your period data was deleted')); }}>{t('Delete everything')}</button><button className="btn small" onClick={() => setDelAll(false)}>{t('Keep it')}</button></div></div>
        ) : <button className="linkish rc-del" onClick={() => setDelAll(true)}>{t('Delete all of my period data')}</button>}
      </section>
    </div>
  );
}
