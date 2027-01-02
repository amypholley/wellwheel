'use client';
// Finance › Savings: savings goals (free) with an optional high-yield estimate (Plus), and payment plans (Plus).
import { useState } from 'react';
import { fmtDate, key, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { Freq, PayPlan, Payment, SavingsData, SavingsGoal, budgetFreq, nextPayment, paychecksUntil, perPaycheck, planEnd, planLeft, planPaid, splitPayments } from '@/lib/savings';
import { PlusLock } from './Plus';
import { CountdownCard } from './Countdown';
import { useWW } from './store';

const money = (n: number, cents = false) => '$' + (cents && Math.round(n * 100) % 100 !== 0 ? n.toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(n).toLocaleString(loc()));
const num = (s: any) => { const n = parseFloat(String(s ?? '').replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; };
const when = (k: string) => fmtDate(k, { month: 'short', day: 'numeric', year: 'numeric' });
const FREQS: [Freq, string][] = [['weekly', 'Weekly'], ['biweekly', 'Every 2 weeks'], ['twice', 'Twice a month'], ['monthly', 'Monthly']];
const freqLabel = (f: Freq) => t(FREQS.find((x) => x[0] === f)![1]);
const paychecksText = (n: number) => (n === 1 ? t('1 paycheck left') : t('{n} paychecks left', { n }));

function Money({ id, value, onChange, label, ph = '0' }: { id: string; value: string; onChange: (v: string) => void; label: string; ph?: string }) {
  return (<><label className="lbl" htmlFor={id}>{label}</label><div className="money"><input id={id} type="number" step="any" min="0" inputMode="decimal" value={value} placeholder={ph} onChange={(e) => onChange(e.target.value)} /></div></>);
}
function Confirm({ what, onYes }: { what: string; onYes: () => void }) {
  const [ask, setAsk] = useState(false);
  return ask
    ? <div className="rc-warn"><b>{what}</b> {t('This can’t be undone.')}<div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={onYes}>{t('Delete')}</button><button className="btn small" onClick={() => setAsk(false)}>{t('Keep it')}</button></div></div>
    : <button className="linkish rc-del" onClick={() => setAsk(true)}>{what.replace(/\?$/, '')}</button>;
}

/* ---------- savings goal sheet ---------- */
function GoalSheet({ g, freq, onSave, onCancel, onDelete }: { g: SavingsGoal | null; freq: Freq; onSave: (g: SavingsGoal) => void; onCancel: () => void; onDelete?: () => void }) {
  const { S, isPlus, setPlusOpen } = useWW();
  const tk = key(today().TODAY);
  const [d, setD] = useState({ name: g?.name || '', amount: g ? String(g.amount) : '', date: g?.date || '', saved: g ? String(g.saved || '') : '', hy: !!g?.apy, apy: g?.apy ? String(g.apy) : '' });
  const up = (k: keyof typeof d, v: any) => setD((x) => ({ ...x, [k]: v }));
  const amount = num(d.amount), saved = num(d.saved), apy = d.hy ? num(d.apy) : 0;
  const n = paychecksUntil(S.tools, freq, d.date, tk);
  const plain = perPaycheck(amount, saved, n, freq), hy = perPaycheck(amount, saved, n, freq, apy);
  const ok = d.name.trim() && amount > 0 && d.date;
  return (
    <div className="sheet rc-sheet" role="dialog" aria-modal="true" aria-label={g ? t('Edit savings goal') : t('New savings goal')}>
      <div className="app">
        <header className="top"><div><div className="brand">{t('Savings')}</div><h1>{g ? t('Edit savings goal') : t('New savings goal')}</h1><div className="sub">{t('Nothing saves until you tap Save.')}</div></div>
          <button className="linkish" onClick={onCancel}>{t('Cancel')}</button></header>
        <div className="stack">
          <section className="card">
            <label className="lbl" htmlFor="sg-name">{t('What are you saving for?')}</label>
            <input id="sg-name" type="text" maxLength={60} value={d.name} placeholder={t('e.g. Wedding')} onChange={(e) => up('name', e.target.value)} />
            <div className="sv-two" style={{ marginTop: 12 }}>
              <div><Money id="sg-amt" label={t('Goal amount')} value={d.amount} onChange={(v) => up('amount', v)} /></div>
              <div><label className="lbl" htmlFor="sg-date">{t('Target date')}</label><input id="sg-date" type="date" min={tk} value={d.date} onChange={(e) => up('date', e.target.value)} /></div>
            </div>
            <div style={{ marginTop: 12 }}><Money id="sg-saved" label={t('Saved so far')} value={d.saved} onChange={(v) => up('saved', v)} /></div>
            {ok && <p className="sv-preview" aria-live="polite">{saved >= amount ? t('You’ve already reached this amount.') : t('About {amt} a paycheck ({n}).', { amt: money(Math.ceil(plain.per)), n: paychecksText(n) })}</p>}
          </section>
          <section className="card">
            <div className="card-head"><h2>{t('High-yield savings planner')}</h2>{!isPlus && <span className="badge">{t('Plus')}</span>}</div>
            {!isPlus ? (
              <><p className="hint" style={{ marginTop: 0 }}>{t('See how interest from a high-yield savings account could lower what you set aside each paycheck.')}</p>
                <button className="btn small" onClick={() => setPlusOpen('hysa')}>{t('See WellWheel Plus')}</button></>
            ) : (
              <>
                <label className="row sv-check"><input type="checkbox" checked={d.hy} onChange={(e) => up('hy', e.target.checked)} /> {t('Plan with a high-yield savings account')}</label>
                {d.hy && (<>
                  <label className="lbl" htmlFor="sg-apy" style={{ marginTop: 10 }}>{t('Yearly rate (APY)')}</label>
                  <div className="sv-pct"><input id="sg-apy" type="number" step="0.01" min="0" max="20" inputMode="decimal" value={d.apy} placeholder="4.00" onChange={(e) => up('apy', e.target.value)} /><span>%</span></div>
                  <p className="hint">{t('Use the rate your bank shows. Rates can change, so this is an estimate, not a promise.')}</p>
                  {ok && apy > 0 && saved < amount && (
                    <div className="sv-est" aria-live="polite"><b>{t('Estimate')}</b>
                      <p>{t('About {amt} a paycheck instead of {plain}, with about {int} coming from interest.', { amt: money(Math.ceil(hy.per)), plain: money(Math.ceil(plain.per)), int: money(hy.interest) })}</p></div>
                  )}
                </>)}
              </>
            )}
          </section>
          <button className="btn primary wide" disabled={!ok} onClick={() => onSave({ id: g?.id || uid(), created: g?.created || tk, name: d.name.trim().slice(0, 60), amount, date: d.date, saved, ...(d.hy && apy > 0 ? { apy } : {}) })}>{t('Save')}</button>
          {!ok && <p className="hint" style={{ textAlign: 'center' }}>{t('Add a name, an amount and a date to save.')}</p>}
          {onDelete && <Confirm what={t('Delete this goal?')} onYes={onDelete} />}
        </div>
      </div>
    </div>
  );
}

/* ---------- payment plan sheet ---------- */
function PlanSheet({ p, onSave, onCancel, onDelete }: { p: PayPlan | null; onSave: (p: PayPlan) => void; onCancel: () => void; onDelete?: () => void }) {
  const tk = key(today().TODAY);
  const [d, setD] = useState({ name: p?.name || '', total: p ? String(p.total) : '', deposit: p ? String(p.deposit || '') : '', due: p?.due || '' });
  const [pays, setPays] = useState<(Omit<Payment, 'amt'> & { amt: string })[]>((p?.payments || []).map((x) => ({ ...x, amt: String(x.amt) })));
  const [split, setSplit] = useState({ n: '6', every: 'month' as 'month' | '2weeks' | 'week', start: tk });
  const up = (k: keyof typeof d, v: string) => setD((x) => ({ ...x, [k]: v }));
  const total = num(d.total), deposit = num(d.deposit), left = Math.max(0, total - deposit);
  const paidSum = pays.filter((x) => x.paid).reduce((a, x) => a + num(x.amt), 0);
  const sum = pays.reduce((a, x) => a + num(x.amt), 0);
  const ok = d.name.trim() && total > 0;
  const fill = () => {
    const paid = pays.filter((x) => x.paid);
    const gen = splitPayments(Math.max(0, left - paidSum), num(split.n), split.every, split.start || tk, uid);
    const next = [...paid, ...gen.map((x) => ({ ...x, amt: String(x.amt) }))];
    setPays(next); if (!d.due || d.due < gen[gen.length - 1].date) up('due', gen[gen.length - 1].date);
  };
  const save = () => {
    const payments = pays.filter((x) => x.date && num(x.amt) > 0).map((x) => ({ id: x.id, date: x.date, amt: Math.round(num(x.amt) * 100) / 100, ...(x.paid ? { paid: true } : {}) })).sort((a, b) => a.date.localeCompare(b.date));
    onSave({ id: p?.id || uid(), created: p?.created || tk, name: d.name.trim().slice(0, 60), total, deposit, due: d.due || payments.map((x) => x.date).pop() || '', payments });
  };
  return (
    <div className="sheet rc-sheet" role="dialog" aria-modal="true" aria-label={p ? t('Edit payment plan') : t('New payment plan')}>
      <div className="app">
        <header className="top"><div><div className="brand">{t('Savings')}</div><h1>{p ? t('Edit payment plan') : t('New payment plan')}</h1><div className="sub">{t('Nothing saves until you tap Save.')}</div></div>
          <button className="linkish" onClick={onCancel}>{t('Cancel')}</button></header>
        <div className="stack">
          <section className="card">
            <label className="lbl" htmlFor="pp-name">{t('What is it for?')}</label>
            <input id="pp-name" type="text" maxLength={60} value={d.name} placeholder={t('e.g. Wedding venue')} onChange={(e) => up('name', e.target.value)} />
            <div className="sv-two" style={{ marginTop: 12 }}>
              <div><Money id="pp-total" label={t('Total cost')} value={d.total} onChange={(v) => up('total', v)} /></div>
              <div><Money id="pp-dep" label={t('Deposit paid')} value={d.deposit} onChange={(v) => up('deposit', v)} /></div>
            </div>
            <label className="lbl" htmlFor="pp-due" style={{ marginTop: 12 }}>{t('Final due date')}</label>
            <input id="pp-due" type="date" value={d.due} onChange={(e) => up('due', e.target.value)} />
          </section>
          <section className="card">
            <div className="card-head"><h2>{t('Payments')}</h2></div>
            <div className="sv-split">
              <span>{t('Split what’s left into')}</span>
              <input type="number" min="1" max="120" inputMode="numeric" aria-label={t('Number of payments')} value={split.n} onChange={(e) => setSplit({ ...split, n: e.target.value })} />
              <select aria-label={t('How often')} value={split.every} onChange={(e) => setSplit({ ...split, every: e.target.value as any })}>
                <option value="month">{t('payments, every month')}</option><option value="2weeks">{t('payments, every 2 weeks')}</option><option value="week">{t('payments, every week')}</option>
              </select>
              <span>{t('starting')}</span>
              <input type="date" aria-label={t('First payment date')} value={split.start} onChange={(e) => setSplit({ ...split, start: e.target.value })} />
              <button className="btn small" disabled={!(left - paidSum > 0) || !(num(split.n) >= 1)} onClick={fill}>{t('Fill in payments')}</button>
            </div>
            {pays.length > 0 && <p className="hint">{t('This replaces the payments that aren’t marked paid.')}</p>}
            <div className="sv-pays">
              {pays.map((x, i) => (
                <div key={x.id} className="sv-payrow">
                  <input type="date" aria-label={t('Payment {n} date', { n: i + 1 })} value={x.date} onChange={(e) => setPays(pays.map((y) => (y.id === x.id ? { ...y, date: e.target.value } : y)))} />
                  <div className="money"><input type="number" step="any" min="0" inputMode="decimal" aria-label={t('Payment {n} amount', { n: i + 1 })} value={x.amt} onChange={(e) => setPays(pays.map((y) => (y.id === x.id ? { ...y, amt: e.target.value } : y)))} /></div>
                  <label className="sv-paid"><input type="checkbox" checked={!!x.paid} onChange={(e) => setPays(pays.map((y) => (y.id === x.id ? { ...y, paid: e.target.checked } : y)))} /> {t('Paid')}</label>
                  <button className="x" aria-label={t('Remove payment {n}', { n: i + 1 })} onClick={() => setPays(pays.filter((y) => y.id !== x.id))}>×</button>
                </div>
              ))}
            </div>
            <button className="linkish" style={{ marginTop: 8 }} onClick={() => setPays([...pays, { id: uid(), date: '', amt: '' }])}>{t('+ Add a payment')}</button>
            {total > 0 && pays.length > 0 && Math.abs(sum - left) > 0.01 && <p className="rc-warn">{t('Payments add up to {sum}. After the deposit, {left} is left to pay.', { sum: money(sum, true), left: money(left, true) })}</p>}
          </section>
          <button className="btn primary wide" disabled={!ok} onClick={save}>{t('Save')}</button>
          {!ok && <p className="hint" style={{ textAlign: 'center' }}>{t('Add a name and the total cost to save.')}</p>}
          {onDelete && <Confirm what={t('Delete this payment plan?')} onYes={onDelete} />}
        </div>
      </div>
    </div>
  );
}

/* ---------- the page ---------- */
export function SavingsPage() {
  const { S, act, isPlus } = useWW();
  const data = (S.tools.savings || {}) as SavingsData;
  const goals = data.goals || [], plans = data.plans || [];
  const tk = key(today().TODAY);
  const bf = budgetFreq(S.tools), freq: Freq = bf || data.freq || 'biweekly';
  const [gEdit, setGEdit] = useState<SavingsGoal | 'new' | null>(null);
  const [pEdit, setPEdit] = useState<PayPlan | 'new' | null>(null);
  const [adding, setAdding] = useState<{ id: string; v: string } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const save = (next: SavingsData) => act.saveTool('savings', { ...data, ...next });
  const putGoal = (g: SavingsGoal) => save({ goals: goals.some((x) => x.id === g.id) ? goals.map((x) => (x.id === g.id ? g : x)) : [...goals, g] });
  const putPlan = (p: PayPlan) => save({ plans: plans.some((x) => x.id === p.id) ? plans.map((x) => (x.id === p.id ? p : x)) : [...plans, p] });
  const addMoney = (g: SavingsGoal) => { const v = num(adding?.v); if (v) putGoal({ ...g, saved: Math.max(0, Math.round((g.saved + v) * 100) / 100) }); setAdding(null); };

  return (
    <div className="stack">
      <header className="top"><div><div className="brand">{t('Finance')}</div><h1>{t('Savings')}</h1><div className="sub">{t('Save for what matters and keep track of payment plans.')}</div></div></header>

      <section className="card sv-freq">
        {bf ? <p style={{ margin: 0 }}>{t('Using your paychecks from your Budget: {freq}.', { freq: freqLabel(bf) })}</p> : (<>
          <p className="lbl" style={{ marginBottom: 8 }}>{t('How often are you paid?')}</p>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{FREQS.map(([f, l]) => <button key={f} className="chip" aria-pressed={freq === f} onClick={() => save({ freq: f })}>{t(l)}</button>)}</div>
          <p className="hint">{t('Used to work out how much to set aside each paycheck. Add your paychecks in Budget to use your real paydays.')}</p>
        </>)}
      </section>

      <section className="card" aria-label={t('Savings goals')}>
        <div className="card-head"><h2>{t('Savings goals')}</h2></div>
        {!goals.length && <p className="empty" style={{ marginTop: 0 }}>{t('Saving for a wedding, a trip or a car? Add a goal and see how much to set aside each paycheck.')}</p>}
        <div className="sv-list">
          {goals.map((g) => {
            const left = Math.max(0, g.amount - g.saved), n = paychecksUntil(S.tools, freq, g.date, tk);
            const plain = perPaycheck(g.amount, g.saved, n, freq), hy = isPlus && g.apy ? perPaycheck(g.amount, g.saved, n, freq, g.apy) : null;
            return (
              <div key={g.id} className="sv-item">
                <div className="sv-top"><b data-notr>{g.name}</b><span><b>{money(g.saved)}</b> <span className="sub">{t('of {amt}', { amt: money(g.amount) })}</span></span></div>
                <div className="bar" role="progressbar" aria-label={g.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(100, (g.saved / g.amount) * 100))}><span style={{ width: `${Math.min(100, (g.saved / g.amount) * 100)}%`, background: 'var(--good)' }} /></div>
                <p className="sv-line">
                  {!left ? t('You reached this goal. Well done.')
                    : g.date < tk ? t('The target date has passed. Pick a new date whenever you’re ready.')
                      : <>{t('{left} to go by {date}.', { left: money(left), date: when(g.date) })} <b>{t('About {amt} a paycheck', { amt: money(Math.ceil(plain.per)) })}</b> <span className="sub">({paychecksText(n)})</span></>}
                </p>
                {hy && left > 0 && g.date >= tk && <p className="sv-line sub">{t('Estimate with a {rate}% high-yield account: about {amt} a paycheck, with about {int} from interest.', { rate: g.apy!.toLocaleString(loc()), amt: money(Math.ceil(hy.per)), int: money(hy.interest) })}</p>}
                {adding?.id === g.id ? (
                  <div className="sv-add">
                    <div className="money"><input type="number" step="any" inputMode="decimal" autoFocus aria-label={t('Amount to add')} value={adding.v} placeholder="0" onChange={(e) => setAdding({ id: g.id, v: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && addMoney(g)} /></div>
                    <button className="btn small primary" onClick={() => addMoney(g)}>{t('Add')}</button>
                    <button className="btn small" onClick={() => setAdding(null)}>{t('Cancel')}</button>
                  </div>
                ) : (
                  <div className="row" style={{ gap: 8, marginTop: 8 }}>
                    <button className="btn small" onClick={() => setAdding({ id: g.id, v: '' })}>{t('+ Add money')}</button>
                    <button className="btn small" onClick={() => setGEdit(g)}>{t('Edit')}</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button className="btn primary" style={{ marginTop: 12 }} onClick={() => setGEdit('new')}>{t('+ Add a savings goal')}</button>
      </section>

      {!isPlus ? <PlusLock reason="plans" title={t('Payment plans')} text={t('Keep track of deposits, payments and due dates for big purchases, and see how much to set aside each paycheck.')} /> : (
        <section className="card" aria-label={t('Payment plans')}>
          <div className="card-head"><h2>{t('Payment plans')}</h2></div>
          {!plans.length && <p className="empty" style={{ marginTop: 0 }}>{t('Paying off a venue, a trip or a big purchase in parts? Add the deposit and payments to keep track.')}</p>}
          <div className="sv-list">
            {plans.map((p) => {
              const left = planLeft(p), paid = planPaid(p), nx = nextPayment(p), end = planEnd(p);
              const n = paychecksUntil(S.tools, freq, end, tk), per = perPaycheck(p.total, paid, n, freq).per;
              const late = p.payments.filter((x) => !x.paid && x.date < tk).length;
              return (
                <div key={p.id} className="sv-item">
                  <div className="sv-top"><b data-notr>{p.name}</b><span><b>{money(paid)}</b> <span className="sub">{t('paid of {amt}', { amt: money(p.total) })}</span></span></div>
                  <div className="bar" role="progressbar" aria-label={p.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(100, (paid / p.total) * 100))}><span style={{ width: `${Math.min(100, (paid / p.total) * 100)}%`, background: 'var(--plum)' }} /></div>
                  {!left ? <p className="sv-line">{t('All paid. Nice work.')}</p> : (<>
                    <p className="sv-line">{t('{left} left', { left: money(left, true) })}{end ? ' · ' + t('final due {date}', { date: when(end) }) : ''}</p>
                    {nx && <p className="sv-line">{t('Next payment: {amt} on {date}', { amt: money(nx.amt, true), date: when(nx.date) })}</p>}
                    {end >= tk && <p className="sv-line"><b>{t('About {amt} a paycheck', { amt: money(Math.ceil(per)) })}</b> <span className="sub">({paychecksText(n)})</span></p>}
                    {late > 0 && <p className="sv-line sub">{late === 1 ? t('1 payment is past its date. Mark it paid when it’s done.') : t('{n} payments are past their dates. Mark them paid when they’re done.', { n: late })}</p>}
                  </>)}
                  {p.payments.length > 0 && (
                    <details className="sv-paylist" open={open === p.id} onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open ? setOpen(p.id) : open === p.id && setOpen(null)}>
                      <summary>{t('Payments ({n})', { n: p.payments.length })}</summary>
                      {p.payments.map((x) => (
                        <label key={x.id} className={'sv-payline' + (x.paid ? ' done' : '')}>
                          <input type="checkbox" checked={!!x.paid} onChange={(e) => putPlan({ ...p, payments: p.payments.map((y) => (y.id === x.id ? { ...y, paid: e.target.checked || undefined } : y)) })} />
                          <span>{when(x.date)}</span><b>{money(x.amt, true)}</b>
                        </label>
                      ))}
                    </details>
                  )}
                  <div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small" onClick={() => setPEdit(p)}>{t('Edit')}</button></div>
                </div>
              );
            })}
          </div>
          <button className="btn primary" style={{ marginTop: 12 }} onClick={() => setPEdit('new')}>{t('+ Add a payment plan')}</button>
        </section>
      )}

      <CountdownCard />

      {gEdit && <GoalSheet g={gEdit === 'new' ? null : gEdit} freq={freq} onCancel={() => setGEdit(null)} onSave={(g) => { putGoal(g); setGEdit(null); }}
        onDelete={gEdit === 'new' ? undefined : () => { save({ goals: goals.filter((x) => x.id !== (gEdit as SavingsGoal).id) }); setGEdit(null); }} />}
      {pEdit && <PlanSheet p={pEdit === 'new' ? null : pEdit} onCancel={() => setPEdit(null)} onSave={(p) => { putPlan(p); setPEdit(null); }}
        onDelete={pEdit === 'new' ? undefined : () => { save({ plans: plans.filter((x) => x.id !== (pEdit as PayPlan).id) }); setPEdit(null); }} />}
    </div>
  );
}
