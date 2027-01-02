'use client';
// Finance › Spending: the spending wheel. One slice per main category (dollars and percent);
// tap a slice to see the wheel of its subcategories. Time ranges compare with the period before,
// categories can be shown as a percent of pay, and tags group purchases from one outing or trip.
import { useMemo, useState } from 'react';
import { fmtDate } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { Cat, Receipt, SpendSettings, allTags, budgetPay, catName, catsOf, childrenOf, descendants, inRange, itemAmounts, windows } from '@/lib/spending';
import { useWW } from './store';

const money = (n: number) => '$' + Math.round(n).toLocaleString(loc());
const money2 = (n: number) => '$' + n.toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);
const ofPay = (a: number, pay: number) => { const p = pay > 0 ? (a / pay) * 100 : 0; return p > 0 && p < 1 ? t('under 1% of pay') : t('{p}% of pay', { p: Math.round(p) }); };
const RANGES: [number, string][] = [[1, '1 month'], [3, '3 months'], [6, '6 months'], [12, '1 year']];
const MAX_SLICES = 8; // past 8 colors, the rest fold into "More categories"

// A slice: a category (with the categories inside it), the purchases put straight into a category ("general"), or the folded rest
type Node = { key: string; label: string; ids: string[]; cat?: Cat; general?: boolean; more?: Cat[]; color: string };

function arc(r0: number, r1: number, a0: number, a1: number) {
  const pt = (r: number, a: number) => [110 + r * Math.sin(a), 110 - r * Math.cos(a)];
  const big = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0);
  return `M${x0} ${y0}A${r1} ${r1} 0 ${big} 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 ${big} 0 ${x3} ${y3}Z`;
}

export function SpendingWheel({ onEditPay }: { onEditPay?: () => void }) {
  const { S, act, toast } = useWW();
  const set = (S.tools.spend || {}) as SpendSettings;
  const cats = catsOf(set);
  const all = useMemo(() => Object.keys(S.tools).filter((k) => /^rcpt-\d{4}-\d{2}$/.test(k)).flatMap((k) => (S.tools[k]?.list || []) as Receipt[]), [S.tools]);
  const tags = useMemo(() => allTags(all), [all]);
  const [months, setMonths] = useState(1);
  const [tag, setTag] = useState('');
  const [path, setPath] = useState<Node[]>([]); // where we are: [] = all spending
  const [hi, setHi] = useState<string | null>(null);
  const [payEdit, setPayEdit] = useState(false);
  const [payIn, setPayIn] = useState('');

  const w = windows(months);
  const cur = tag ? all.filter((r) => (r.tags || []).includes(tag)) : all.filter((r) => inRange(r, w.cur));
  const prev = tag ? [] : all.filter((r) => inRange(r, w.prev));
  const sumBy = (list: Receipt[]) => { const m: Record<string, number> = {}; list.forEach((r) => itemAmounts(r).forEach(({ cat, amt }) => (m[cat] = (m[cat] || 0) + amt))); return m; };
  const curBy = sumBy(cur), prevBy = sumBy(prev);
  const known = new Set(cats.map((c) => c.id));
  const tot = (by: Record<string, number>, ids: string[]) => ids.reduce((a, id) => a + (by[id] || 0), 0);
  // purchases in a category that was removed count as Other
  const orphan = Object.keys(curBy).filter((id) => !known.has(id));
  const idsOf = (c: Cat) => [c.id, ...descendants(cats, c.id), ...(c.id === 'other' ? orphan : [])];

  // Slices at the current level
  const level = path[path.length - 1];
  const nodes: Node[] = useMemo(() => {
    const color = (i: number, c?: Cat) => (c?.id === 'other' ? 'dnrest' : i < MAX_SLICES ? 'dn' + (i + 1) : 'dnrest');
    let list: Node[] = [];
    if (!level) {
      const tops = cats.filter((c) => !c.parent);
      const main = tops.filter((c) => c.id !== 'other'), other = tops.find((c) => c.id === 'other');
      list = main.slice(0, MAX_SLICES).map((c, i) => ({ key: c.id, label: catName(c, t), ids: idsOf(c), cat: c, color: color(i, c) }));
      const rest = main.slice(MAX_SLICES);
      if (rest.length) list.push({ key: 'more', label: t('More categories'), ids: rest.flatMap(idsOf), more: rest, color: 'dnrest' });
      if (other) list.push({ key: 'other', label: catName(other, t), ids: idsOf(other), cat: other, color: 'dnrest' });
    } else if (level.more) {
      list = level.more.map((c, i) => ({ key: c.id, label: catName(c, t), ids: idsOf(c), cat: c, color: color(i, c) }));
    } else if (level.cat) {
      const kids = childrenOf(cats, level.cat.id);
      list = kids.slice(0, MAX_SLICES).map((c, i) => ({ key: c.id, label: catName(c, t), ids: idsOf(c), cat: c, color: color(i, c) }));
      const rest = kids.slice(MAX_SLICES);
      if (rest.length) list.push({ key: 'more', label: t('More categories'), ids: rest.flatMap(idsOf), more: rest, color: 'dnrest' });
      if (kids.length) list.push({ key: level.cat.id + ':g', label: t('{name}, not sorted further', { name: catName(level.cat, t) }), ids: [level.cat.id], cat: level.cat, general: true, color: 'dnrest' });
    }
    return list;
  }, [level, cats, orphan.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const slices = nodes.map((n) => ({ n, v: tot(curBy, n.ids), p: tot(prevBy, n.ids) })).filter((x) => x.v > 0.004);
  const levelTotal = slices.reduce((a, x) => a + x.v, 0);
  const prevLevelTotal = level ? tot(prevBy, nodes.flatMap((n) => n.ids)) : Object.values(prevBy).reduce((a, v) => a + v, 0);
  const canOpen = (n: Node) => !n.general && (!!n.more || (!!n.cat && childrenOf(cats, n.cat.id).length > 0));
  const leaf = level && !level.more && (level.general || !childrenOf(cats, level.cat!.id).length);

  // pay for the period
  const monthlyPay = set.pay && set.pay > 0 ? set.pay : budgetPay(S.tools);
  const fromBudget = !(set.pay && set.pay > 0) && monthlyPay > 0;
  const periodPay = monthlyPay * months;
  const showPay = monthlyPay > 0 && !tag;

  const open = (n: Node) => { setHi(null); setPath([...path, n]); };
  const hiSlice = slices.find((x) => x.n.key === hi);

  // the wheel
  let ang = 0;
  const gap = slices.length > 1 ? 0.012 : 0;
  const paths = slices.map((x) => {
    const a0 = ang, a1 = ang + (x.v / levelTotal) * Math.PI * 2; ang = a1;
    const d = slices.length === 1 ? arc(62, 100, 0, Math.PI * 1.9999) : arc(62, 100, a0 + gap / 2, Math.max(a0 + gap / 2 + 0.001, a1 - gap / 2));
    const label = `${x.n.label}: ${money2(x.v)} (${pct(x.v, levelTotal)}%)`;
    return <path key={x.n.key} d={d} className={`${x.n.color} sw-slice${hi && hi !== x.n.key ? ' dim' : ''}`} role="button" tabIndex={0} aria-label={label}
      onMouseEnter={() => setHi(x.n.key)} onMouseLeave={() => setHi(null)} onFocus={() => setHi(x.n.key)} onBlur={() => setHi(null)}
      onClick={() => open(x.n)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(x.n); } }}><title>{label}</title></path>;
  });

  // purchases in a category with nothing inside it
  const leafItems = leaf ? cur.flatMap((r) => itemAmounts(r).filter((x) => level!.ids.includes(x.cat)).map((x) => ({ r, ...x }))).sort((a, b) => (a.r.date < b.r.date ? 1 : -1)) : [];
  const change = (now: number, before: number) => {
    if (tag || before <= 0) return null;
    const d = now - before; if (Math.abs(d) < 1) return <span className="sw-chg">{t('same as before')}</span>;
    return <span className="sw-chg">{d > 0 ? t('{amt} more than before', { amt: money(d) }) : t('{amt} less than before', { amt: money(-d) })}</span>;
  };
  const span = cur.length ? [cur.reduce((a, r) => (r.date < a ? r.date : a), cur[0].date), cur.reduce((a, r) => (r.date > a ? r.date : a), cur[0].date)] : null;

  return (
    <section className="card sw-card" aria-label={t('Spending wheel')}>
      <div className="card-head"><h2>{t('Spending wheel')}</h2></div>
      {!tag && <div className="seg sw-range" role="group" aria-label={t('Time range')}>{RANGES.map(([m, l]) => <button key={m} aria-pressed={months === m} onClick={() => { setMonths(m); setHi(null); }}>{t(l)}</button>)}</div>}
      {tags.length > 0 && (
        <div className="sw-tags" role="group" aria-label={t('Tags')}>
          <button className={`chip${!tag ? ' on' : ''}`} aria-pressed={!tag} onClick={() => { setTag(''); setPath([]); }}>{t('All purchases')}</button>
          {tags.map((g) => <button key={g} className={`chip${tag === g ? ' on' : ''}`} aria-pressed={tag === g} onClick={() => { setTag(g); setPath([]); setHi(null); }} data-notr>#{g}</button>)}
        </div>
      )}
      {tag && span && span[0] === span[1] && <p className="hint" style={{ marginTop: 6 }}>{t('Everything tagged {tag}: {n} receipts on {date}.', { tag: '#' + tag, n: cur.length, date: fmtDate(span[0], { month: 'short', day: 'numeric', year: 'numeric' }) })}</p>}
      {tag && span && span[0] !== span[1] && <p className="hint" style={{ marginTop: 6 }}>{t('Everything tagged {tag}: {n} receipts, {from} to {to}.', { tag: '#' + tag, n: cur.length, from: fmtDate(span[0], { month: 'short', day: 'numeric' }), to: fmtDate(span[1], { month: 'short', day: 'numeric', year: 'numeric' }) })}</p>}

      {path.length > 0 && (
        <nav className="sw-crumbs" aria-label={t('Where you are')}>
          <button className="btn small" onClick={() => { setPath(path.slice(0, -1)); setHi(null); }}>‹ {t('Back')}</button>
          <span className="sw-trail"><button className="linkish" onClick={() => { setPath([]); setHi(null); }}>{t('All spending')}</button>{path.map((n, i) => <span key={n.key}> › {i === path.length - 1 ? <b data-notr>{n.label}</b> : <button className="linkish" onClick={() => setPath(path.slice(0, i + 1))} data-notr>{n.label}</button>}</span>)}</span>
        </nav>
      )}

      {leaf ? (
        <div className="sw-leaf">
          <div className="rc-mtotal"><span>{t('Spent')}</span><b>{money2(tot(curBy, level!.ids))}</b>{change(tot(curBy, level!.ids), tot(prevBy, level!.ids))}</div>
          {leafItems.length ? leafItems.map((x, i) => (
            <div key={i} className="sw-item"><span><b data-notr>{x.item.name}</b><span className="sub" data-notr>{x.r.store || t('Receipt')} · {fmtDate(x.r.date, { month: 'short', day: 'numeric' })}</span></span><b>{money2(x.amt)}</b></div>
          )) : <p className="empty">{t('Nothing here in this time range.')}</p>}
        </div>
      ) : !slices.length ? (
        <div className="donut-empty"><svg viewBox="0 0 220 220" className="donut" aria-hidden="true"><circle cx="110" cy="110" r="81" fill="none" stroke="var(--line)" strokeWidth="38" /></svg>
          <p className="empty">{tag ? t('No purchases with this tag yet.') : t('Add receipts and your wheel fills in here, one color per category.')}</p></div>
      ) : (<>
        <svg viewBox="0 0 220 220" className="donut sw-donut" role="group" aria-label={t('Spending by category')}>
          {paths}
          <text x="110" y={hiSlice ? 98 : 106} textAnchor="middle" className="dn-v">{money(hiSlice ? hiSlice.v : levelTotal)}</text>
          {hiSlice ? <>
            <text x="110" y="117" textAnchor="middle" className="dn-k">{pct(hiSlice.v, levelTotal)}%{showPay ? ' · ' + ofPay(hiSlice.v, periodPay) : ''}</text>
            <text x="110" y="134" textAnchor="middle" className="dn-k sw-hilabel">{hiSlice.n.label.length > 22 ? hiSlice.n.label.slice(0, 21) + '…' : hiSlice.n.label}</text>
          </> : <text x="110" y="126" textAnchor="middle" className="dn-k">{tag ? '#' + tag : level ? level.label.slice(0, 22) : t('spent')}</text>}
        </svg>
        {!tag && <p className="sw-summary">{change(levelTotal, prevLevelTotal) || <span className="sw-chg">{t('Nothing to compare with yet.')}</span>} {prevLevelTotal > 0 && <span className="sub">{t(({ 1: 'Compared with the month before.', 3: 'Compared with the 3 months before.', 6: 'Compared with the 6 months before.', 12: 'Compared with the year before.' } as Record<number, string>)[months])}</span>}</p>}
        {showPay && !level && <p className="sw-summary"><span className="sw-chg">{t('That’s {p}% of your pay for this time.', { p: pct(levelTotal, periodPay) })}</span></p>}
        <ul className="dlegend sw-legend">
          {[...slices].sort((a, b) => b.v - a.v).map((x) => (
            <li key={x.n.key}>
              <button onClick={() => open(x.n)} onMouseEnter={() => setHi(x.n.key)} onMouseLeave={() => setHi(null)} aria-label={`${x.n.label}: ${money2(x.v)}, ${pct(x.v, levelTotal)}%`}>
                <span className={`sw ${x.n.color}`} />
                <span className="dl-n"><span data-notr>{x.n.label}</span>{showPay && <span className="sw-chg">{ofPay(x.v, periodPay)}</span>}{change(x.v, x.p)}</span>
                <b>{money(x.v)}</b>
                <small>{pct(x.v, levelTotal)}%</small>
                <span className="sw-go" aria-hidden="true">›</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="hint" style={{ textAlign: 'center' }}>{t('Tap a slice to see what’s inside it.')}</p>
      </>)}

      {!tag && (
        <div className="sw-payrow">
          {payEdit ? (
            <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <label htmlFor="sw-pay" className="sub">{t('Monthly take-home pay')}</label>
              <div className="money" style={{ width: 130 }}><input id="sw-pay" type="number" inputMode="decimal" step="any" value={payIn} placeholder="0" onChange={(e) => setPayIn(e.target.value)} /></div>
              <button className="btn small primary" onClick={() => { const v = Math.max(0, parseFloat(payIn) || 0); act.saveTool('spend', { ...set, pay: v || undefined }); setPayEdit(false); toast(v ? t('Pay saved') : t('Using your Budget instead')); }}>{t('Save')}</button>
              <button className="btn small" onClick={() => setPayEdit(false)}>{t('Cancel')}</button>
            </div>
          ) : monthlyPay > 0 ? (
            <p className="hint" style={{ margin: 0 }}>{fromBudget ? t('Using {amt} a month of pay from your Budget.', { amt: money(monthlyPay) }) : t('Using {amt} a month of pay.', { amt: money(monthlyPay) })} <button className="linkish" onClick={() => { setPayIn(set.pay ? String(set.pay) : ''); setPayEdit(true); onEditPay?.(); }}>{t('Edit')}</button></p>
          ) : (
            <p className="hint" style={{ margin: 0 }}><button className="linkish" onClick={() => { setPayIn(''); setPayEdit(true); }}>{t('Add your monthly pay')}</button> {t('to see each category as a percent of your pay.')}</p>
          )}
        </div>
      )}
    </section>
  );
}
