'use client';
// "Not Sure Where to Start?": suggested wellness plans of 2–4 small goals across different pillars.
// Each plan can be previewed, trimmed and adjusted, then added with the same goal system the goal wizard uses.
import { useState } from 'react';
import { P, PillarId } from '@/lib/data';
import { addMonths, key, today, uid } from '@/lib/core';
import { WELLNESS_PLANS, WellnessPlan, PlanGoal, weeklyMinutes } from '@/lib/plans';
import { FREE_PILLAR_LIMIT, pillarsInUse } from '@/lib/plus';
import { t } from '@/lib/i18n';
import { Icon } from './ui';
import { useWW } from './store';

type Row = PlanGoal & { on: boolean; dup: boolean };
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const timeText = (m: number) => (m <= 0 ? '' : m < 90 ? t('About {n} minutes a week', { n: m }) : t('About {n} hours a week', { n: Math.round(m / 30) / 2 }));

export function WellnessPlans() {
  const { S, act, toast, isPlus, setPlusOpen } = useWW();
  const saved = (S.tools.plans || {}) as { hidden?: boolean; added?: string[] };
  const [open, setOpen] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [note, setNote] = useState('');
  const mine = S.goals.filter((g) => !g.example && (!g.ownerId || g.ownerId === S.me));
  const used = pillarsInUse(S.goals);

  // Already have it? Same pillar and the same name (in any language), so it's never added twice
  const isDup = (g: PlanGoal) => S.goals.some((x) => x.pillar === g.pillar && (norm(x.title) === norm(g.title) || norm(x.title) === norm(t(g.title))));
  // Free accounts: goals in up to FREE_PILLAR_LIMIT pillars in total
  const fits = (pillar: PillarId, list: Row[]) => {
    if (isPlus || used.includes(pillar)) return true;
    const extra = new Set(list.filter((r) => r.on && !r.dup && !used.includes(r.pillar)).map((r) => r.pillar)); extra.add(pillar);
    return used.length + extra.size <= FREE_PILLAR_LIMIT;
  };
  const locked = (r: Row) => !r.on && !r.dup && !fits(r.pillar, rows);

  const toggleOpen = (plan: WellnessPlan) => {
    if (open === plan.id) { setOpen(null); return; }
    const list: Row[] = [];
    plan.goals.forEach((g) => { const dup = isDup(g); const r = { ...g, title: t(g.title), dup, on: false }; r.on = !dup && fits(g.pillar, list); list.push(r); });
    setRows(list); setNote(''); setOpen(plan.id);
  };
  const setRow = (i: number, patch: Partial<Row>) => setRows((l) => l.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const tick = (i: number) => {
    const r = rows[i];
    if (!r.on && !fits(r.pillar, rows)) { setNote(t('Free accounts can have goals in {n} pillars. Untick a goal in another pillar first, or try Plus for all nine.', { n: FREE_PILLAR_LIMIT })); return; }
    setNote(''); setRow(i, { on: !r.on });
  };
  const accept = (plan: WellnessPlan) => {
    const pick = rows.filter((r) => r.on && !r.dup && r.title.trim());
    if (!pick.length) { setNote(t('Tick at least one goal to add.')); return; }
    const { TODAY } = today();
    pick.forEach((r) => act.addGoal({
      id: uid(), pillar: r.pillar, title: r.title.trim(), type: r.type, unit: t(r.unit),
      count: Math.max(1, Math.round(r.count) || 1), per: r.per, target: r.type === 'target' ? Math.max(1, Math.round(r.target || 1)) : undefined,
      why: t('Part of my plan: {x}', { x: t(plan.title) }), deadline: key(addMonths(TODAY, r.months || 3)), sure: 7,
    }));
    act.saveTool('plans', { ...saved, added: [...new Set([...(saved.added || []), plan.id])] });
    setOpen(null);
    toast(pick.length === 1 ? t('1 goal added. Start with this week, one check-in at a time.') : t('{n} goals added. Start with this week, one check-in at a time.', { n: pick.length }));
  };

  if (saved.hidden) return (
    <div className="plans-hidden"><button className="linkish" onClick={() => act.saveTool('plans', { ...saved, hidden: false })}>{t('Not sure where to start? Show suggested wellness plans')}</button></div>
  );

  return (
    <section className="card plans" aria-labelledby="plans-h">
      <div className="card-head"><h2 id="plans-h">{t('Not Sure Where to Start?')}</h2><button className="linkish" onClick={() => act.saveTool('plans', { ...saved, hidden: true })}>{t('Hide')}</button></div>
      <p className="sub" style={{ margin: '0 0 6px' }}>{t('You don’t have to improve everything at once. Choose a wellness plan that fits your lifestyle and start building a few manageable habits across different areas of your life.')}</p>
      <p className="plans-steady">🐢 {mine.length >= 5
        ? t('You already have {n} goals. Give them a few steady weeks before adding more. Consistency matters more than how much you take on.', { n: mine.length })
        : t('Holistic health is a marathon, not a sprint. Pick one plan, keep it going for a few weeks, and add more only once it feels like part of your routine.')}</p>
      <div className="plans-list">
        {WELLNESS_PLANS.map((plan) => {
          const isOpen = open === plan.id, added = (saved.added || []).includes(plan.id);
          const pills = [...new Set(plan.goals.map((g) => g.pillar))];
          const mins = weeklyMinutes(isOpen ? rows.filter((r) => r.on && !r.dup) : plan.goals);
          return (
            <div key={plan.id} className={`plan ${isOpen ? 'open' : ''}`}>
              <button className="plan-head" aria-expanded={isOpen} onClick={() => toggleOpen(plan)}>
                <span className="plan-dots" aria-hidden="true">{pills.map((p) => <span key={p} className="dot" style={{ background: P[p].color }} />)}</span>
                <span className="plan-main">
                  <b>{t(plan.title)}{added && <span className="tag used" style={{ marginLeft: 8 }}>{t('Added')}</span>}</b>
                  <small>{pills.map((p) => P[p].name).join(' · ')}{timeText(weeklyMinutes(plan.goals)) ? ` · ${timeText(weeklyMinutes(plan.goals))}` : ''}</small>
                </span>
                <span className="plan-chev" aria-hidden="true">›</span>
              </button>
              {isOpen && (
                <div className="plan-body">
                  <p className="sub" style={{ margin: '0 0 8px' }}>{t(plan.who)}</p>
                  <div className="lbl">{t('Why it helps')}</div>
                  <ul className="plan-why">{plan.benefits.map((b) => <li key={b}>{t(b)}</li>)}</ul>
                  <div className="lbl" style={{ marginTop: 12 }}>{t('The goals')}<span className="sub" style={{ fontWeight: 400 }}> · {t('untick any you don’t want, or adjust them')}</span></div>
                  <div className="plan-goals">
                    {rows.map((r, i) => (
                      <div key={i} className={`plan-goal ${r.on ? '' : 'off'}`} style={{ ['--c' as any]: P[r.pillar].color }}>
                        <label className="ck plan-ck"><input type="checkbox" checked={r.on} disabled={r.dup} onChange={() => tick(i)} aria-label={t('Include this goal')} /><span className="sr">{t('Include this goal')}</span></label>
                        <div className="plan-goal-main">
                          <span className="pill" style={{ color: P[r.pillar].color }}><Icon id={r.pillar} size={13} />{P[r.pillar].name}
                            {r.dup && <span className="tag" style={{ marginLeft: 6 }}>{t('Already in your goals')}</span>}
                            {locked(r) && <span className="badge" style={{ marginLeft: 6 }}>{t('Plus')}</span>}</span>
                          <textarea className="plan-title" rows={Math.min(3, Math.max(1, Math.ceil(r.title.length / 26)))} value={r.title} disabled={!r.on} aria-label={t('Goal name')} onChange={(e) => setRow(i, { title: e.target.value.replace(/\n/g, ' ') })} />
                          {r.type === 'habit' ? (
                            <div className="plan-freq">
                              <input type="number" min={1} inputMode="numeric" value={r.count} disabled={!r.on} aria-label={t('How many times')} onChange={(e) => setRow(i, { count: Math.max(1, +e.target.value || 1) })} />
                              <span>{t(r.unit)}</span>
                              <select value={r.per} disabled={!r.on} aria-label={t('How often')} onChange={(e) => setRow(i, { per: e.target.value as 'day' | 'week' })}>
                                <option value="week">{t('a week')}</option><option value="day">{t('a day')}</option>
                              </select>
                            </div>
                          ) : (
                            <div className="plan-freq">
                              <input type="number" min={1} inputMode="numeric" value={r.target} disabled={!r.on} aria-label={t('How many')} onChange={(e) => setRow(i, { target: Math.max(1, +e.target.value || 1) })} />
                              <span>{t(r.unit)} {t('in {n} months', { n: r.months || 3 })}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  {note && <p className="note" style={{ margin: '10px 0 0' }}>{note} {!isPlus && /Plus/.test(note) && <button className="linkish" onClick={() => setPlusOpen('pillars')}>{t('See Plus')}</button>}</p>}
                  {!isPlus && rows.some(locked) && !note && <p className="hint" style={{ margin: '10px 0 0' }}>{t('Goals marked Plus are in pillars beyond your free {n}. You can start with the others and add more later.', { n: FREE_PILLAR_LIMIT })}</p>}
                  <div className="plan-foot">
                    <span className="sub">{timeText(mins) || ''}</span>
                    <div className="row" style={{ gap: 8 }}>
                      <button className="btn" onClick={() => setOpen(null)}>{t('Not now')}</button>
                      <button className="btn primary" onClick={() => accept(plan)} disabled={!rows.some((r) => r.on && !r.dup)}>
                        {(() => { const n = rows.filter((r) => r.on && !r.dup).length; return n === 1 ? t('Add 1 goal') : t('Add {n} goals', { n }); })()}
                      </button>
                    </div>
                  </div>
                  <p className="hint" style={{ margin: '8px 0 0' }}>{t('You can change or remove any of these later, like any other goal.')}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
