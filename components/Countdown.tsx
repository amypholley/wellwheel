'use client';
// Countdowns: a slim bar at the top of the app ("6 days to vacation"), a sheet to add and choose them,
// and a card on the Savings tab. Each can link to a savings goal or payment plan.
import { useState } from 'react';
import { fmtDate, key, today, uid } from '@/lib/core';
import { Countdown, CountdownData, dateOf, daysUntil, shown, toGo } from '@/lib/countdown';
import { loc, t } from '@/lib/i18n';
import { SavingsData, planEnd } from '@/lib/savings';
import { useWW } from './store';

const money = (n: number) => '$' + Math.round(n).toLocaleString(loc());
const when = (k: string) => fmtDate(k, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
function headline(name: string, n: number) {
  return n === 0 ? t('Today: {name}', { name }) : n === 1 ? t('1 day to {name}', { name }) : t('{n} days to {name}', { n: n.toLocaleString(loc()), name });
}
const CalIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>
);

function useCountdowns() {
  const { S, act } = useWW();
  const data = (S.tools.countdown || {}) as CountdownData;
  const sv = (S.tools.savings || {}) as SavingsData;
  const save = (next: CountdownData) => act.saveTool('countdown', { ...data, ...next });
  return { data, sv, save, list: data.list || [], tk: key(today().TODAY) };
}

/* ---------- the bar at the top of the app ---------- */
export function CountdownBar() {
  const { data, sv, tk } = useCountdowns();
  const [open, setOpen] = useState(false);
  const c = shown(data, sv, tk);
  return (
    <>
      {c && (() => {
        const n = daysUntil(dateOf(c, sv), tk), g = toGo(c, sv);
        return (
          <button className="cd-bar no-print" onClick={() => setOpen(true)} aria-label={t('{text}. Change countdowns', { text: headline(c.name, n) })}>
            <CalIcon /><span className="cd-text"><b data-notr>{headline(c.name, n)}</b>{g && <span className="sub"> · {g.kind === 'goal' ? t('{amt} to go', { amt: money(g.amt) }) : t('{amt} left to pay', { amt: money(g.amt) })}</span>}</span><span aria-hidden="true" className="cd-chev">›</span>
          </button>
        );
      })()}
      {open && <CountdownSheet onClose={() => setOpen(false)} />}
    </>
  );
}

/* ---------- card on the Savings tab ---------- */
export function CountdownCard() {
  const { data, list, sv, tk } = useCountdowns();
  const [open, setOpen] = useState<null | 'list' | 'new'>(null);
  const c = shown(data, sv, tk);
  return (
    <section className="card cd-card" aria-label={t("Countdowns")}>
      <div className="card-head"><h2>{t('Countdowns')}</h2></div>
      <p style={{ marginTop: 0 }} className={list.length ? '' : 'empty'}>
        {!list.length ? t('Count down to a trip, a wedding or a payment. It shows at the top of the app, like “6 days to vacation”.')
          : data.off ? t('Countdowns are turned off, so nothing shows at the top of the app.')
            : c ? t('Showing at the top: {text}.', { text: headline(c.name, daysUntil(dateOf(c, sv), tk)) }) : t('None of your countdowns has an upcoming date.')}
      </p>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="btn primary" onClick={() => setOpen('new')}>{t('+ Add a countdown')}</button>
        {list.length > 0 && <button className="btn" onClick={() => setOpen('list')}>{t('Manage countdowns')}</button>}
      </div>
      {open && <CountdownSheet startNew={open === 'new'} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* ---------- the sheet ---------- */
type Draft = { id?: string; name: string; date: string; link: string };
export function CountdownSheet({ onClose, startNew = false }: { onClose: () => void; startNew?: boolean }) {
  const { data, list, sv, save, tk } = useCountdowns();
  const [edit, setEdit] = useState<Draft | null>(startNew ? { name: '', date: '', link: '' } : null);
  const [confirmDel, setConfirmDel] = useState(false);
  const goals = sv.goals || [], plans = sv.plans || [];
  const linkDate = (l: string) => { const [k, id] = l.split(':'); if (k === 'goal') return goals.find((g) => g.id === id)?.date || ''; if (k === 'plan') { const p = plans.find((x) => x.id === id); return p ? planEnd(p) : ''; } return ''; };
  const linkName = (l: string) => { const [k, id] = l.split(':'); return (k === 'goal' ? goals.find((g) => g.id === id)?.name : plans.find((x) => x.id === id)?.name) || ''; };
  const past = (c: Countdown) => { const d = dateOf(c, sv); return !d || d < tk; };
  const sorted = [...list].sort((a, b) => Number(past(a)) - Number(past(b)) || dateOf(a, sv).localeCompare(dateOf(b, sv)));
  const auto = !data.show || !list.some((c) => c.id === data.show);

  const saveDraft = () => {
    if (!edit) return;
    const [k, id] = edit.link.split(':');
    const c: Countdown = { id: edit.id || uid(), name: edit.name.trim().slice(0, 40), date: edit.link ? linkDate(edit.link) : edit.date, ...(edit.link ? { link: { kind: k as 'goal' | 'plan', id } } : {}) };
    save({ list: list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c], ...(edit.id ? {} : { off: false }) });
    setEdit(null); setConfirmDel(false);
    if (startNew && !edit.id) onClose();
  };
  const ok = edit && edit.name.trim() && (edit.link ? linkDate(edit.link) : edit.date);

  return (
    <div className="sheet rc-sheet" role="dialog" aria-modal="true" aria-label={t('Countdowns')}>
      <div className="app">
        <header className="top"><div><div className="brand">{t('Savings')}</div><h1>{t('Countdowns')}</h1><div className="sub">{t('Count down to the things you’re looking forward to.')}</div></div>
          <button className="linkish" onClick={onClose}>{t('Done')}</button></header>
        <div className="stack">
          {edit ? (
            <section className="card">
              <div className="card-head"><h2>{edit.id ? t('Edit countdown') : t('New countdown')}</h2></div>
              <label className="lbl" htmlFor="cd-name">{t('What are you counting down to?')}</label>
              <input id="cd-name" type="text" maxLength={40} value={edit.name} placeholder={t('e.g. vacation')} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              {(goals.length > 0 || plans.length > 0) && (<>
                <label className="lbl" htmlFor="cd-link" style={{ marginTop: 12 }}>{t('Link to a goal or plan')} <span className="sub">{t('(optional)')}</span></label>
                <select id="cd-link" value={edit.link} onChange={(e) => { const l = e.target.value; setEdit({ ...edit, link: l, name: edit.name || linkName(l) }); }}>
                  <option value="">{t('Not linked')}</option>
                  {goals.length > 0 && <optgroup label={t('Savings goals')}>{goals.map((g) => <option key={g.id} value={'goal:' + g.id}>{g.name}</option>)}</optgroup>}
                  {plans.length > 0 && <optgroup label={t('Payment plans')}>{plans.map((p) => <option key={p.id} value={'plan:' + p.id}>{p.name}</option>)}</optgroup>}
                </select>
              </>)}
              {edit.link ? <p className="hint">{linkDate(edit.link) ? t('Uses the date from {name}: {date}.', { name: linkName(edit.link), date: when(linkDate(edit.link)) }) : t('This plan has no due date yet.')}</p> : (<>
                <label className="lbl" htmlFor="cd-date" style={{ marginTop: 12 }}>{t('Date')}</label>
                <input id="cd-date" type="date" min={tk} value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} />
              </>)}
              <div className="row" style={{ gap: 8, marginTop: 14 }}>
                <button className="btn primary" disabled={!ok} onClick={saveDraft}>{t('Save')}</button>
                <button className="btn" onClick={() => { setEdit(null); setConfirmDel(false); if (startNew && !edit.id) onClose(); }}>{t('Cancel')}</button>
              </div>
              {edit.id && (confirmDel
                ? <div className="rc-warn" style={{ marginTop: 12 }}><b>{t('Delete this countdown?')}</b><div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={() => { save({ list: list.filter((x) => x.id !== edit.id), ...(data.show === edit.id ? { show: '' } : {}) }); setEdit(null); setConfirmDel(false); }}>{t('Delete')}</button><button className="btn small" onClick={() => setConfirmDel(false)}>{t('Keep it')}</button></div></div>
                : <button className="linkish rc-del" style={{ marginTop: 12 }} onClick={() => setConfirmDel(true)}>{t('Delete this countdown')}</button>)}
            </section>
          ) : (<>
            <section className="card">
              <label className="row sv-check"><input type="checkbox" checked={!data.off} onChange={(e) => save({ off: !e.target.checked })} /> {t('Show a countdown at the top of the app')}</label>
              {!data.off && list.length > 0 && (
                <fieldset className="cd-pick">
                  <legend className="lbl">{t('Which one shows?')}</legend>
                  <label className="cd-opt"><input type="radio" name="cd-show" checked={auto} onChange={() => save({ show: '' })} /><span>{t('The next one coming up')}</span></label>
                  {sorted.map((c) => { const d = dateOf(c, sv), past = !d || d < tk; return (
                    <label key={c.id} className={'cd-opt' + (past ? ' past' : '')}><input type="radio" name="cd-show" disabled={past} checked={!auto && data.show === c.id} onChange={() => save({ show: c.id })} /><span data-notr>{c.name}</span></label>
                  ); })}
                </fieldset>
              )}
            </section>
            <section className="card">
              <div className="card-head"><h2>{t('Your countdowns')}</h2></div>
              {!list.length && <p className="empty" style={{ marginTop: 0 }}>{t('No countdowns yet.')}</p>}
              <div className="sv-list">
                {sorted.map((c) => { const d = dateOf(c, sv), n = d ? daysUntil(d, tk) : -1; return (
                  <div key={c.id} className="sv-item cd-row">
                    <span><b data-notr>{c.name}</b><span className="sub">{!d ? t('No date yet') : n < 0 ? t('This date has passed. Change it or delete it whenever you like.') : `${n === 0 ? t('Today') : n === 1 ? t('1 day to go') : t('{n} days to go', { n: n.toLocaleString(loc()) })} · ${when(d)}`}{c.link ? ' · ' + (c.link.kind === 'goal' ? t('linked to a savings goal') : t('linked to a payment plan')) : ''}</span></span>
                    <button className="btn small" onClick={() => setEdit({ id: c.id, name: c.name, date: c.date, link: c.link ? `${c.link.kind}:${c.link.id}` : '' })}>{t('Edit')}</button>
                  </div>
                ); })}
              </div>
              <button className="btn primary" style={{ marginTop: 12 }} onClick={() => setEdit({ name: '', date: '', link: '' })}>{t('+ Add a countdown')}</button>
            </section>
          </>)}
        </div>
      </div>
    </div>
  );
}
