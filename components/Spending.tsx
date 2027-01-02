'use client';
// Finance › Spending: add receipts (photo, PDF, email, or typed in), review every item before it saves, and see them by month.
// Receipts are private to each account. Card numbers are hidden, photos aren't kept, and any receipt can be deleted.
import { useMemo, useRef, useState } from 'react';
import { addMonths, fmtDate, fromKey, key, today, uid } from '@/lib/core';
import { loc, t } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';
import {
  Cat, Item, Receipt, catName, allTags, SpendSettings, allReceipts, applyLearned, catPath, catTree, catsOf, findDuplicate, itemKey, maskCards, money2, monthKey, newItem,
} from '@/lib/spending';
import { useWW } from './store';
import { CategoriesSheet } from './SpendCats';
import { SpendingWheel } from './SpendWheel';
import { SpendingPatterns } from './SpendPatterns';

const money = (n: number) => (n < 0 ? '−' : '') + '$' + Math.abs(n).toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numOr0 = (s: string) => { const v = parseFloat(String(s).replace(/[$,\s]/g, '')); return isFinite(v) ? v : 0; };

/* ---------- reading files ---------- */
// Photos are shrunk before they're sent (smaller, faster, and enough to read the print)
function shrinkImage(file: File): Promise<{ media_type: string; data: string }> {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const max = 1600, s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok({ media_type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] });
    };
    img.onerror = () => { URL.revokeObjectURL(url); bad(new Error('image')); };
    img.src = url;
  });
}
const fileBase64 = (file: File) => new Promise<string>((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = bad; r.readAsDataURL(file); });
// Email files (.eml, .html, .txt): pull out readable text
function decodeQP(s: string) { return s.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))); }
function htmlText(html: string) { try { const d = new DOMParser().parseFromString(html, 'text/html'); d.querySelectorAll('script,style,head').forEach((n) => n.remove()); return (d.body?.innerText || d.body?.textContent || '').replace(/\n{3,}/g, '\n\n'); } catch { return html.replace(/<[^>]+>/g, ' '); } }
function emailText(raw: string): string {
  if (!/^(from|subject|content-type|mime-version|received):/im.test(raw.slice(0, 4000))) return /<html|<body|<table/i.test(raw) ? htmlText(raw) : raw;
  // A saved email: find the plain-text or HTML part
  const parts = raw.split(/\r?\n--[^\r\n]+\r?\n/);
  let best = '', html = '';
  for (const p of parts) {
    const [head, ...rest] = p.split(/\r?\n\r?\n/); let bodyText = rest.join('\n\n');
    if (/content-transfer-encoding:\s*base64/i.test(head)) { try { bodyText = decodeURIComponent(escape(atob(bodyText.replace(/\s+/g, '')))); } catch {} }
    else if (/content-transfer-encoding:\s*quoted-printable/i.test(head)) bodyText = decodeQP(bodyText);
    if (/content-type:\s*text\/plain/i.test(head) && !best) best = bodyText;
    if (/content-type:\s*text\/html/i.test(head) && !html) html = bodyText;
  }
  return best || (html ? htmlText(html) : raw);
}

/* ---------- the review screen ---------- */
type Draft = { id: string; store: string; date: string; total: string; tax: string; items: (Item & { p: string; was?: string })[]; src: Receipt['src']; added?: string; note: string; isNew: boolean; tags: string[] };
const toDraft = (r: Partial<Receipt> & { src: Receipt['src'] }, isNew: boolean): Draft => ({
  id: r.id || uid(), store: r.store || '', date: r.date || today().T, total: r.total != null && r.total !== 0 ? String(r.total) : '', tax: r.tax != null ? String(r.tax) : '',
  items: (r.items && r.items.length ? r.items : [newItem()]).map((it) => ({ ...it, id: it.id || uid(), p: it.price ? String(it.price) : '', was: it.cat })),
  src: r.src, added: r.added, note: r.note || '', isNew, tags: r.tags || [],
});

function CatSelect({ cats, value, onChange, label }: { cats: Cat[]; value: string; onChange: (v: string) => void; label: string }) {
  const tree = useMemo(() => catTree(cats), [cats]);
  // One group per main category; the options under it read "Groceries › Fruit"
  const groups: { top: Cat; opts: { id: string; text: string }[] }[] = [];
  tree.forEach(({ c, depth }) => {
    if (depth === 0) groups.push({ top: c, opts: [{ id: c.id, text: catName(c, t) }] });
    else groups[groups.length - 1]?.opts.push({ id: c.id, text: catPath(cats, c.id, t).split(' › ').slice(1).join(' › ') });
  });
  return <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>{groups.map((g) => <optgroup key={g.top.id} label={catName(g.top, t)}>{g.opts.map((o) => <option key={o.id} value={o.id}>{o.text}</option>)}</optgroup>)}</select>;
}

function Review({ draft, cats, all, onSave, onCancel, onDelete }: { draft: Draft; cats: Cat[]; all: Receipt[]; onSave: (d: Draft) => void; onCancel: () => void; onDelete?: () => void }) {
  const [d, setD] = useState(draft);
  const up = (k: keyof Draft, v: any) => setD((o) => ({ ...o, [k]: v }));
  const upItem = (id: string, f: Partial<Draft['items'][0]>) => setD((o) => ({ ...o, items: o.items.map((x) => (x.id === id ? { ...x, ...f } : x)) }));
  const itemsSum = money2(d.items.reduce((a, x) => a + numOr0(x.p), 0));
  const tax = numOr0(d.tax), total = d.total.trim() ? numOr0(d.total) : money2(itemsSum + tax);
  const off = d.total.trim() && d.items.some((x) => x.p.trim()) ? money2(total - itemsSum - tax) : 0;
  const dup = findDuplicate({ id: d.id, store: d.store, date: d.date, total, items: [], src: d.src, added: '' }, all);
  const [confirmDel, setConfirmDel] = useState(false);
  const [tagIn, setTagIn] = useState('');
  const addTag = () => { const g = tagIn.trim().replace(/^#+/, '').replace(/\s+/g, ' ').slice(0, 30); if (g && !d.tags.includes(g)) up('tags', [...d.tags, g]); setTagIn(''); };
  return (
    <div className="sheet rc-sheet" role="dialog" aria-modal="true" aria-label={t('Check your receipt')}>
      <div className="app">
        <header className="top"><div><div className="brand">{t('Spending')}</div><h1>{d.isNew ? t('Check your receipt') : t('Edit receipt')}</h1>
          <div className="sub">{d.src === 'manual' ? t('Type in what you spent. Nothing saves until you tap Save.') : t('Fix anything that’s wrong. Nothing saves until you tap Save.')}</div></div>
          <button className="linkish" onClick={onCancel}>{t('Cancel')}</button></header>
        <div className="stack">
          {dup && <div className="rc-warn" role="alert"><b>{t('This might be a duplicate.')}</b> {t('You already saved {store} for {amt} on {date}.', { store: dup.store || t('a receipt'), amt: money(dup.total), date: fmtDate(dup.date, { month: 'short', day: 'numeric' }) })} {t('Save it anyway only if it’s a separate purchase.')}</div>}
          <section className="card">
            <div className="rc-grid">
              <label>{t('Store')}<input type="text" maxLength={80} value={d.store} placeholder={t('e.g. Walmart')} onChange={(e) => up('store', e.target.value)} /></label>
              <label>{t('Date')}<input type="date" value={d.date} max={today().T} onChange={(e) => up('date', e.target.value)} /></label>
            </div>
          </section>
          <section className="card">
            <div className="card-head"><h2>{t('Items')}</h2><span className="sub">{d.items.length}</span></div>
            <div className="rc-items">
              {d.items.map((it, i) => (
                <div key={it.id} className="rc-item">
                  <input type="text" className="rc-name" maxLength={80} value={it.name} placeholder={t('Item')} aria-label={t('Item {n}', { n: i + 1 })} onChange={(e) => upItem(it.id, { name: e.target.value })} />
                  <div className="money rc-price"><input type="number" step="any" inputMode="decimal" value={it.p} placeholder="0.00" aria-label={t('Price')} onChange={(e) => upItem(it.id, { p: e.target.value })} /></div>
                  <CatSelect cats={cats} value={it.cat} label={t('Category')} onChange={(v) => upItem(it.id, { cat: v })} />
                  {d.items.length > 1 && <button className="x" onClick={() => setD((o) => ({ ...o, items: o.items.filter((x) => x.id !== it.id) }))} aria-label={t('Remove item')}>×</button>}
                </div>
              ))}
            </div>
            <button className="btn small" style={{ marginTop: 10 }} onClick={() => setD((o) => ({ ...o, items: [...o.items, { ...newItem(o.items[o.items.length - 1]?.cat || 'other'), p: '' }] }))}>{t('+ Add an item')}</button>
          </section>
          <section className="card">
            <div className="rows">
              <div className="r2"><span>{t('Items add up to')}</span><b>{money(itemsSum)}</b></div>
              <div className="r2"><span>{t('Tax')}</span><div className="money"><input type="number" step="any" inputMode="decimal" value={d.tax} placeholder="0.00" aria-label={t('Tax')} onChange={(e) => up('tax', e.target.value)} /></div></div>
              <div className="r2 total"><span>{t('Total paid')}</span><div className="money"><input type="number" step="any" inputMode="decimal" value={d.total} placeholder={itemsSum ? (itemsSum + tax).toFixed(2) : '0.00'} aria-label={t('Total paid')} onChange={(e) => up('total', e.target.value)} /></div></div>
            </div>
            {Math.abs(off) >= 0.02 && <p className="hint">{t('The items and tax are {amt} {dir} the total. That’s fine if there were fees, tips or discounts; otherwise check the prices.', { amt: money(Math.abs(off)), dir: off > 0 ? t('less than') : t('more than') })}</p>}
            <label className="lbl" style={{ marginTop: 10 }}>{t('Note')} <span className="sub">{t('(optional)')}</span></label>
            <input type="text" maxLength={140} value={d.note} onChange={(e) => up('note', e.target.value)} />
            <label className="lbl" style={{ marginTop: 12 }} htmlFor="rc-tag">{t('Tags')} <span className="sub">{t('(optional)')}</span></label>
            <p className="hint" style={{ marginTop: 0 }}>{t('Group purchases from one outing or trip, like “Beach weekend”.')}</p>
            <div className="sw-tags">
              {[...new Set([...allTags(all), ...d.tags])].map((g) => <button key={g} type="button" className={`chip${d.tags.includes(g) ? ' on' : ''}`} aria-pressed={d.tags.includes(g)} onClick={() => up('tags', d.tags.includes(g) ? d.tags.filter((x) => x !== g) : [...d.tags, g])} data-notr>#{g}</button>)}
            </div>
            <div className="row" style={{ gap: 8, marginTop: 8 }}>
              <input id="rc-tag" type="text" maxLength={30} value={tagIn} placeholder={t('New tag')} onChange={(e) => setTagIn(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
              <button type="button" className="btn small" onClick={addTag}>{t('Add')}</button>
            </div>
          </section>
          <button className="btn primary wide" onClick={() => { const g = tagIn.trim().replace(/^#+/, '').replace(/\s+/g, ' ').slice(0, 30); onSave({ ...d, total: String(total), tags: g && !d.tags.includes(g) ? [...d.tags, g] : d.tags }); }}>{t('Save')}</button>
          {onDelete && (confirmDel
            ? <div className="rc-warn"><b>{t('Delete this receipt?')}</b> {t('This can’t be undone.')}<div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={onDelete}>{t('Delete')}</button><button className="btn small" onClick={() => setConfirmDel(false)}>{t('Keep it')}</button></div></div>
            : <button className="linkish rc-del" onClick={() => setConfirmDel(true)}>{t('Delete this receipt')}</button>)}
        </div>
      </div>
    </div>
  );
}

/* ---------- the page ---------- */
export function SpendingPage() {
  const { S, act, toast, mode, isPlus, setPlusOpen, setAuthOpen } = useWW();
  const set = (S.tools.spend || {}) as SpendSettings;
  const cats = catsOf(set);
  const all = useMemo(() => allReceipts(S.tools), [S.tools]);
  const { TODAY } = today();
  const [month, setMonth] = useState(key(TODAY).slice(0, 7));
  const [menu, setMenu] = useState(false);
  const [consent, setConsent] = useState<null | (() => void)>(null);
  const [paste, setPaste] = useState<string | null>(null);
  const [busy, setBusy] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(null);
  const [delAll, setDelAll] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const camRef = useRef<HTMLInputElement>(null), fileRef = useRef<HTMLInputElement>(null), mailRef = useRef<HTMLInputElement>(null);

  const saveSet = (s: SpendSettings) => act.saveTool('spend', s);
  const monthList = (m: string): Receipt[] => (S.tools['rcpt-' + m]?.list || []) as Receipt[];

  // AI reading is for signed-in Plus members, and asks once before the first receipt
  const needAI = (go: () => void) => {
    setMenu(false);
    if (mode !== 'user') { toast(t('Sign in to read receipts')); setAuthOpen('login'); return; }
    if (!isPlus) { setPlusOpen('receipts'); return; }
    if (!set.aiOk) { setConsent(() => go); return; }
    go();
  };
  const typeIn = () => { setMenu(false); setConsent(null); setDraft(toDraft({ src: 'manual' }, true)); };

  async function read(payload: any, src: Receipt['src']) {
    setBusy(t('Reading your receipt…'));
    try {
      const { data } = await supabase!.auth.getSession();
      const r = await fetch('/api/receipt', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${data.session?.access_token || ''}` },
        body: JSON.stringify({ ...payload, cats: cats.map((c) => ({ id: c.id, path: catPath(cats, c.id) + (c.hint ? ` — ${c.hint}` : '') })) }) });
      const j = await r.json().catch(() => ({}));
      if (j.limit) setUsage({ used: j.used, limit: j.limit });
      if (j.code === 'limit') { toast(t('You’ve used all {n} receipt reads for this month. You can still type receipts in, and reads start over next month.', { n: j.limit })); return; }
      if (!r.ok || !j.receipt) { toast(j.error ? t(j.error) : t('That receipt couldn’t be read. Try a clearer photo, or type it in.')); if (j.code === 'plus') setPlusOpen('receipts'); return; }
      const items = applyLearned((j.receipt.items || []).map((x: any) => ({ id: uid(), name: x.name, price: x.price, cat: x.cat })), set.learn, cats);
      setDraft(toDraft({ ...j.receipt, items, src }, true));
    } catch { toast(t('Couldn’t reach the receipt reader. Check your connection and try again.')); }
    finally { setBusy(''); }
  }
  const onPhoto = async (f?: File) => {
    if (!f) return;
    if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      if (f.size > 3 * 1024 * 1024) { toast(t('That PDF is too big. Try a photo or screenshot of the receipt instead.')); return; }
      read({ kind: 'pdf', data: await fileBase64(f) }, 'pdf'); return;
    }
    try { read({ kind: 'image', ...(await shrinkImage(f)) }, 'photo'); } catch { toast(t('That photo couldn’t be opened. Try a JPG or PNG, or a screenshot.')); }
  };
  const onMailFile = async (f?: File) => { if (!f) return; const raw = await f.text(); read({ kind: 'text', text: maskCards(emailText(raw)) }, 'email'); };

  // Saving: into the right month, and remember category fixes for next time
  const saveDraft = (d: Draft) => {
    const items: Item[] = d.items.filter((x) => x.name.trim() || numOr0(x.p)).map((x) => ({ id: x.id, name: maskCards(x.name.trim()).slice(0, 80) || t('Item'), price: money2(numOr0(x.p)), cat: x.cat }));
    const total = money2(numOr0(d.total));
    if (!items.length && !total) { toast(t('Add at least one item or a total first')); return; }
    const r: Receipt = { id: d.id, store: maskCards(d.store.trim()).slice(0, 80), date: d.date || today().T, total: total || money2(items.reduce((a, x) => a + x.price, 0) + numOr0(d.tax)),
      ...(d.tax.trim() ? { tax: money2(numOr0(d.tax)) } : {}), items: items.length ? items : [{ id: uid(), name: d.store.trim() || t('Purchase'), price: total, cat: 'other' }],
      src: d.src, added: d.added || new Date().toISOString(), ...(d.note.trim() ? { note: maskCards(d.note.trim()).slice(0, 140) } : {}), ...(d.tags.length ? { tags: d.tags.slice(0, 10) } : {}) };
    // remove the old copy (it may have moved to another month)
    const old = all.find((x) => x.id === r.id);
    if (old && monthKey(old.date) !== monthKey(r.date)) act.saveTool(monthKey(old.date), { list: ((S.tools[monthKey(old.date)]?.list || []) as Receipt[]).filter((x) => x.id !== r.id) });
    const mk = monthKey(r.date), list = ((S.tools[mk]?.list || []) as Receipt[]).filter((x) => x.id !== r.id);
    act.saveTool(mk, { list: [...list, r].sort((a, b) => (a.date < b.date ? 1 : -1)) });
    // learned fixes
    const learn = { ...(set.learn || {}) }; let changed = false;
    d.items.forEach((x) => { const k = itemKey(x.name); if (k && (x.was ? x.cat !== x.was : x.cat !== 'other')) { learn[k] = x.cat; changed = true; } });
    if (changed) saveSet({ ...set, learn: Object.fromEntries(Object.entries(learn).slice(-1500)) });
    setDraft(null); setMonth(r.date.slice(0, 7)); toast(d.isNew ? t('Receipt saved') : t('Receipt updated'));
  };
  const deleteReceipt = (id: string) => {
    const r = all.find((x) => x.id === id); if (!r) return;
    const mk = monthKey(r.date); act.saveTool(mk, { list: ((S.tools[mk]?.list || []) as Receipt[]).filter((x) => x.id !== id) });
    setDraft(null); toast(t('Receipt deleted'));
  };
  const deleteAll = () => {
    Object.keys(S.tools).filter((k) => /^rcpt-\d{4}-\d{2}$/.test(k)).forEach((k) => act.saveTool(k, { list: [] }));
    setDelAll(false); toast(t('All receipts deleted'));
  };

  const list = monthList(month);
  const mTotal = list.reduce((a, r) => a + (r.total || 0), 0);
  const shift = (k: number) => { const d = addMonths(fromKey(month + '-01'), k); const m = key(d).slice(0, 7); if (m <= key(TODAY).slice(0, 7)) setMonth(m); };
  const aiTag = !isPlus ? <span className="badge" style={{ marginLeft: 6 }}>{t('Plus')}</span> : null;

  return (
    <>
      <header className="top"><div><div className="brand">{t('Finance')}</div><h1>{t('Spending')}</h1><div className="sub">{t('Add receipts to see where your money really goes.')}</div></div></header>
      <div className="stack">
        <section className="card rc-add">
          <button className="btn primary wide" onClick={() => setMenu(true)}>{t('+ Add a receipt')}</button>
          <p className="hint" style={{ textAlign: 'center' }}>{t('Take a picture, upload a photo, PDF or email receipt, or type it in.')}</p>
          {usage && <p className="hint" style={{ textAlign: 'center', marginTop: 0 }}>{t('{n} of {m} receipt reads left this month', { n: Math.max(0, usage.limit - usage.used), m: usage.limit })}</p>}
        </section>

        <SpendingWheel />

        <SpendingPatterns />

        <section className="card">
          <div className="food-daynav" style={{ marginTop: 0 }}>
            <button className="btn small" onClick={() => shift(-1)} aria-label={t('Previous month')}>‹</button>
            <b>{fromKey(month + '-01').toLocaleDateString(loc(), { month: 'long', year: 'numeric' })}</b>
            <button className="btn small" onClick={() => shift(1)} disabled={month >= key(TODAY).slice(0, 7)} aria-label={t('Next month')}>›</button>
          </div>
          <div className="rc-mtotal"><span>{t('Spent this month')}</span><b>{money(mTotal)}</b><span className="sub">{list.length === 1 ? t('1 receipt') : t('{n} receipts', { n: list.length })}</span></div>
          {list.length ? list.map((r) => (
            <button key={r.id} className="rc-row" onClick={() => setDraft(toDraft(r, false))}>
              <span className="rc-row-main"><b data-notr>{r.store || t('Receipt')}</b><span className="sub">{fmtDate(r.date, { weekday: 'short', month: 'short', day: 'numeric' })} · {r.items.length === 1 ? t('1 item') : t('{n} items', { n: r.items.length })}{r.src === 'manual' ? ' · ' + t('typed in') : ''}{r.tags?.length ? <span data-notr>{' · ' + r.tags.map((g) => '#' + g).join(' ')}</span> : null}</span></span>
              <b className="rc-row-amt">{money(r.total)}</b>
            </button>
          )) : <p className="empty">{t('No receipts for this month yet.')}</p>}
        </section>

        <button className="card rc-catbtn" onClick={() => setCatsOpen(true)}>
          <span><b>{t('Your categories')}</b><span className="sub">{t('Add, rename or move categories so they fit how you spend.')}</span></span><span aria-hidden="true">›</span>
        </button>

        <details className="card fold"><summary><b>{t('Privacy and your receipts')}</b></summary>
          <ul className="checks" style={{ marginTop: 10 }}>
            <li>{t('Your receipts are private to your account. No one else can see them.')}</li>
            <li>{t('Card and account numbers are hidden, so only the last 4 digits show.')}</li>
            <li>{t('Photos aren’t kept. Only what you review and save is stored.')}</li>
            <li>{t('WellWheel never connects to your bank.')}</li>
          </ul>
          {delAll
            ? <div className="rc-warn"><b>{t('Delete all of your receipts?')}</b> {t('This can’t be undone.')}<div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={deleteAll}>{t('Delete all')}</button><button className="btn small" onClick={() => setDelAll(false)}>{t('Cancel')}</button></div></div>
            : all.length > 0 && <button className="btn small" style={{ marginTop: 8 }} onClick={() => setDelAll(true)}>{t('Delete all receipts')}</button>}
        </details>
      </div>

      {/* hidden file pickers */}
      <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
      <input ref={fileRef} type="file" accept="image/*,application/pdf,.pdf" hidden onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ''; }} />
      <input ref={mailRef} type="file" accept=".eml,.txt,.html,.htm,message/rfc822,text/plain,text/html" hidden onChange={(e) => { onMailFile(e.target.files?.[0]); e.target.value = ''; }} />

      {menu && (
        <div className="scan-back" role="dialog" aria-modal="true" aria-label={t('Add a receipt')} onClick={(e) => { if (e.target === e.currentTarget) setMenu(false); }}>
          <div className="scan-box rc-menu">
            <div className="card-head"><h2>{t('Add a receipt')}</h2><button className="x" onClick={() => setMenu(false)} aria-label={t('Close')}>×</button></div>
            <button className="rc-opt" onClick={() => needAI(() => camRef.current?.click())}><span aria-hidden="true">📷</span><span><b>{t('Take a picture')}{aiTag}</b><span className="sub">{t('Use your camera on a paper receipt')}</span></span></button>
            <button className="rc-opt" onClick={() => needAI(() => fileRef.current?.click())}><span aria-hidden="true">🖼️</span><span><b>{t('Upload a photo or PDF')}{aiTag}</b><span className="sub">{t('A photo, screenshot or PDF receipt')}</span></span></button>
            <button className="rc-opt" onClick={() => needAI(() => setPaste(''))}><span aria-hidden="true">✉️</span><span><b>{t('Email receipt')}{aiTag}</b><span className="sub">{t('Paste it, or upload a saved email')}</span></span></button>
            <button className="rc-opt" onClick={typeIn}><span aria-hidden="true">⌨️</span><span><b>{t('Type it in')}</b><span className="sub">{t('Add an expense by hand')}</span></span></button>
          </div>
        </div>
      )}

      {consent && (
        <div className="scan-back" role="dialog" aria-modal="true" aria-label={t('Before your first receipt')}>
          <div className="scan-box">
            <div className="card-head"><h2 style={{ margin: 0 }}>{t('Before your first receipt')}</h2><button className="x" onClick={() => setConsent(null)} aria-label={t('Close')}>×</button></div>
            <p>{t('To read a receipt, WellWheel sends the photo or email to an AI service (Claude, made by Anthropic). It reads the store, date, prices and items, and sends them back to you to check.')}</p>
            <ul className="checks">
              <li>{t('Anthropic doesn’t keep the receipt after reading it, except if it’s flagged for misuse or the law requires it.')}</li>
              <li>{t('It isn’t used to train AI.')}</li>
              <li>{t('WellWheel doesn’t keep the photo either. Only what you review and save is stored in your account.')}</li>
              <li>{t('Card numbers are hidden before anything is saved.')}</li>
            </ul>
            <div className="stack" style={{ gap: 8, marginTop: 12 }}>
              <button className="btn primary wide" onClick={() => { const go = consent; saveSet({ ...set, aiOk: true }); setConsent(null); go(); }}>{t('Okay, read my receipt')}</button>
              <button className="btn wide" onClick={typeIn}>{t('Type it in instead')}</button>
            </div>
          </div>
        </div>
      )}

      {paste !== null && (
        <div className="scan-back" role="dialog" aria-modal="true" aria-label={t('Email receipt')}>
          <div className="scan-box">
            <div className="card-head"><h2>{t('Email receipt')}</h2><button className="x" onClick={() => setPaste(null)} aria-label={t('Close')}>×</button></div>
            <p className="hint" style={{ marginTop: 0 }}>{t('Open the receipt email, select all of it, copy, and paste it here.')}</p>
            <textarea rows={8} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={t('Paste the receipt email here')} aria-label={t('Receipt email')} />
            <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <button className="btn primary" onClick={() => { const txt = paste.trim(); if (txt.length < 10) { toast(t('Paste the whole receipt email first.')); return; } setPaste(null); read({ kind: 'text', text: maskCards(/<html|<table/i.test(txt) ? htmlText(txt) : txt) }, 'email'); }}>{t('Read it')}</button>
              <button className="btn" onClick={() => { setPaste(null); mailRef.current?.click(); }}>{t('Upload a saved email')}</button>
            </div>
          </div>
        </div>
      )}

      {busy && <div className="scan-back" role="status" aria-live="polite"><div className="scan-box rc-busy"><div className="rc-spin" aria-hidden="true" /><b>{busy}</b><span className="sub">{t('This usually takes 5 to 20 seconds.')}</span></div></div>}

      {catsOpen && <CategoriesSheet onClose={() => setCatsOpen(false)} />}
      {draft && <Review key={draft.id} draft={draft} cats={cats} all={all} onSave={saveDraft} onCancel={() => setDraft(null)} onDelete={draft.isNew ? undefined : () => deleteReceipt(draft.id)} />}
    </>
  );
}
