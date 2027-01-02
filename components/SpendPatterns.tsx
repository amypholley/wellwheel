'use client';
// Finance › Spending › Patterns (Plus): gentle observations from a person's own receipts, each with
// "Is this part of your intentional spending?" and yes / no / not sure. Never shaming, never a diagnosis.
import { useMemo } from 'react';
import { loc, t } from '@/lib/i18n';
import { PATTERN_MIN_DAYS, PATTERN_MIN_RECEIPTS, Pattern, Receipt, SpendSettings, WORKBOOK_URL, catsOf, findPatterns } from '@/lib/spending';
import { PlusLock } from './Plus';
import { useWW } from './store';

const money = (n: number) => '$' + Math.round(n).toLocaleString(loc());
// Sunday, Monday… in the person's language (Jan 7, 2024 was a Sunday)
const dayName = (i: number) => new Date(2024, 0, 7 + i).toLocaleDateString(loc(), { weekday: 'long' });
const ANSWERS: ['yes' | 'no' | 'unsure', string][] = [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']];

function sentence(p: Pattern): { title: string; text: string } {
  switch (p.kind) {
    case 'weekday': return { title: dayName(p.day).charAt(0).toUpperCase() + dayName(p.day).slice(1), text: t('You tend to spend the most on {day}s: about {amt} on a typical {day}, compared with {avg} on an average day.', { day: dayName(p.day), amt: money(p.avg), avg: money(p.overall) }) };
    case 'month': return { title: t('Time of the month'), text: t({ early: 'About {p}% of your spending happens in the first 10 days of the month.', mid: 'About {p}% of your spending happens between the 11th and the 20th.', late: 'About {p}% of your spending happens after the 20th of the month.' }[p.part], { p: Math.round(p.share * 100) }) };
    case 'payday': return { title: t('Around payday'), text: t('You tend to spend more on payday and the 2 days after: about {amt} a day, compared with {other} on other days.', { amt: money(p.after), other: money(p.other) }) };
    case 'eatout': return { title: t('Eating out'), text: p.perWeek >= 0.9 ? t('You eat out about {n} times a week, about {amt} a week.', { n: (Math.round(p.perWeek * 10) / 10).toLocaleString(loc()), amt: money(p.perWeekAmt) }) : t('You eat out about {n} times a month, about {amt} a month.', { n: Math.max(1, Math.round(p.perWeek * 4.3)), amt: money(p.perWeekAmt * 4.33) }) };
    case 'item': return { title: p.name, text: p.day != null ? t('You often buy {item} on {day}s. You’ve bought it {n} times lately, about {amt} in all.', { item: p.name, day: dayName(p.day), n: p.count, amt: money(p.total) }) : t('You’ve bought {item} {n} times lately, about {amt} in all.', { item: p.name, n: p.count, amt: money(p.total) }) };
  }
}
const REPLY = { yes: 'Great. Spending on purpose is what matters.', no: 'Thanks for noticing. That takes honesty, and it’s a great place to start.', unsure: 'That’s okay. You can come back to this any time.' };

export function SpendingPatterns() {
  const { S, act, isPlus } = useWW();
  const set = (S.tools.spend || {}) as SpendSettings;
  const all = useMemo(() => Object.keys(S.tools).filter((k) => /^rcpt-\d{4}-\d{2}$/.test(k)).flatMap((k) => (S.tools[k]?.list || []) as Receipt[]), [S.tools]);
  const res = useMemo(() => findPatterns(all, catsOf(set), S.tools), [all, S.tools]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!isPlus) return <PlusLock reason="patterns" title={t('Spending patterns')} text={t('Once you’ve added some receipts, see which days, dates and habits shape your spending, with a kind question for each.')} />;

  const answers = set.answers || {};
  const answer = (id: string, a: 'yes' | 'no' | 'unsure' | null) => { const next = { ...answers }; if (a) next[id] = a; else delete next[id]; act.saveTool('spend', { ...set, answers: next }); };
  const needR = Math.max(0, PATTERN_MIN_RECEIPTS - res.have), needD = Math.max(0, PATTERN_MIN_DAYS - res.days);

  return (
    <section className="card sp-card" aria-label={t('Spending patterns')}>
      <div className="card-head"><h2>{t('Spending patterns')}</h2></div>
      {!res.ready ? (
        <>
          <p className="empty" style={{ marginTop: 0 }}>{t('Patterns show up once there’s enough to go on: about {r} receipts over {d} days.', { r: PATTERN_MIN_RECEIPTS, d: PATTERN_MIN_DAYS })}</p>
          <div className="sp-progress" aria-hidden="true"><span style={{ width: `${Math.min(100, (Math.min(res.have / PATTERN_MIN_RECEIPTS, res.days / PATTERN_MIN_DAYS)) * 100)}%` }} /></div>
          <p className="hint">{needR > 0 && needD > 0 ? t('{r} more receipts and {d} more days to go.', { r: needR, d: needD }) : needR > 0 ? t('{r} more receipts to go.', { r: needR }) : t('{d} more days to go.', { d: needD })}</p>
        </>
      ) : !res.list.length ? (
        <p className="empty" style={{ marginTop: 0 }}>{t('No strong patterns right now. Your spending is spread out pretty evenly.')}</p>
      ) : (
        <>
          <p className="hint" style={{ marginTop: 0 }}>{t('From your last 6 months of receipts. These are just things to notice. There’s no right or wrong answer.')}</p>
          <div className="sp-list">
            {res.list.map((p) => {
              const { title, text } = sentence(p); const a = answers[p.id];
              return (
                <div key={p.id} className="sp-item">
                  <b data-notr={p.kind === 'item' ? '' : undefined}>{title}</b>
                  <p>{text}</p>
                  {a ? (
                    <div className="sp-done"><span>{t(REPLY[a])}</span> <button className="linkish" onClick={() => answer(p.id, null)}>{t('Change answer')}</button></div>
                  ) : (
                    <div className="sp-ask" role="group" aria-label={t('Is this part of your intentional spending?')}>
                      <span>{t('Is this part of your intentional spending?')}</span>
                      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{ANSWERS.map(([v, l]) => <button key={v} className="chip" onClick={() => answer(p.id, v)}>{t(l)}</button>)}</div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
      {WORKBOOK_URL && (
        <a className="sp-workbook" href={WORKBOOK_URL} target="_blank" rel="noopener">
          <span><b>{t('Intentional spending workbook')}</b><span className="sub">{t('Decide what’s worth it to you, and plan for it.')}</span></span><span aria-hidden="true">›</span>
        </a>
      )}
    </section>
  );
}
