'use client';
// Finance › Spending › Categories: add, rename, move and remove spending categories.
// Saved in each person's own 'spend' settings; removing one moves its purchases to the category above it.
import { useMemo, useState } from 'react';
import { t } from '@/lib/i18n';
import {
  Cat, catName, DEFAULT_CATS, MAX_DEPTH, Receipt, SpendSettings, allReceipts, allowedParents, catPath, catTree, catsOf, childrenOf, depthOf, monthKey, newCatId, removeCat,
} from '@/lib/spending';
import { useWW } from './store';

type Edit = { id: string | null; name: string; parent: string; at?: string };

export function CategoriesSheet({ onClose }: { onClose: () => void }) {
  const { S, act, toast } = useWW();
  const set = (S.tools.spend || {}) as SpendSettings;
  const cats = catsOf(set);
  const tree = useMemo(() => catTree(cats), [cats]);
  const all = useMemo(() => allReceipts(S.tools), [S.tools]);
  const [edit, setEdit] = useState<Edit | null>(null);
  const [confirm, setConfirm] = useState<'' | 'remove' | 'reset'>('');
  const used = useMemo(() => { const m: Record<string, number> = {}; all.forEach((r) => r.items.forEach((it) => (m[it.cat] = (m[it.cat] || 0) + 1))); return m; }, [all]);

  const saveCats = (next: Cat[], extra: Partial<SpendSettings> = {}) => act.saveTool('spend', { ...set, ...extra, cats: next });
  // Move purchases from some categories to another, in every month that has them
  const recategorize = (from: Set<string>, to: string) => {
    const months = new Set(all.filter((r) => r.items.some((it) => from.has(it.cat))).map((r) => monthKey(r.date)));
    months.forEach((mk) => act.saveTool(mk, { list: ((S.tools[mk]?.list || []) as Receipt[]).map((r) => ({ ...r, items: r.items.map((it) => (from.has(it.cat) ? { ...it, cat: to } : it)) })) }));
  };
  const cleanLearn = (valid: Set<string>) => Object.fromEntries(Object.entries(set.learn || {}).filter(([, v]) => valid.has(v)));

  const save = () => {
    if (!edit) return;
    const name = edit.name.trim().slice(0, 40);
    if (!name) { toast(t('Give the category a name first')); return; }
    const parent = edit.parent || null;
    const clash = cats.some((c) => c.id !== edit.id && c.parent === parent && catName(c, t).toLowerCase() === name.toLowerCase());
    if (clash) { toast(t('There’s already a category with that name here')); return; }
    if (edit.id) {
      const c = cats.find((x) => x.id === edit.id)!;
      const renamed = name !== catName(c, t) ? name : c.name; // keep the original name (and its translations) if it wasn't changed
      saveCats(cats.map((x) => (x.id === edit.id ? { ...x, name: renamed, parent } : x)));
      toast(t('Category updated'));
    } else {
      saveCats([...cats, { id: newCatId(), name, parent }]);
      toast(t('Category added'));
    }
    setEdit(null);
  };
  const remove = () => {
    if (!edit?.id) return;
    const c = cats.find((x) => x.id === edit.id)!;
    const { cats: next, moveTo } = removeCat(cats, c.id);
    recategorize(new Set([c.id]), moveTo);
    saveCats(next, { learn: cleanLearn(new Set(next.map((x) => x.id))) });
    setConfirm(''); setEdit(null); toast(t('Category removed'));
  };
  const reset = () => {
    const keep = new Set(DEFAULT_CATS.map((c) => c.id));
    const gone = new Set(cats.filter((c) => !keep.has(c.id)).map((c) => c.id));
    if (gone.size) recategorize(gone, 'other');
    saveCats(DEFAULT_CATS.map((c) => ({ ...c })), { learn: cleanLearn(keep) });
    setConfirm(''); setEdit(null); toast(t('Starting categories restored'));
  };

  const editor = (e: Edit) => {
    const parents = allowedParents(cats, e.id);
    const c = e.id ? cats.find((x) => x.id === e.id) : null;
    const kids = c ? childrenOf(cats, c.id).length : 0;
    const n = c ? used[c.id] || 0 : 0;
    const moveTo = c ? (c.parent ? catPath(cats, c.parent, t) : t('Other')) : '';
    return (
      <div className="sc-edit">
        <label className="lbl" htmlFor="sc-name">{t('Name')}</label>
        <input id="sc-name" type="text" maxLength={40} value={e.name} autoFocus placeholder={t('e.g. Coffee')} onChange={(ev) => setEdit({ ...e, name: ev.target.value })} onKeyDown={(ev) => { if (ev.key === 'Enter') save(); }} />
        {e.id !== 'other' && (<>
          <label className="lbl" htmlFor="sc-parent" style={{ marginTop: 10 }}>{t('Put it inside')}</label>
          <select id="sc-parent" value={e.parent} onChange={(ev) => setEdit({ ...e, parent: ev.target.value })}>
            <option value="">{t('Nothing (a main category)')}</option>
            {parents.map((p) => <option key={p.id} value={p.id}>{catPath(cats, p.id, t)}</option>)}
          </select>
        </>)}
        <div className="row" style={{ gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button className="btn primary small" onClick={save}>{t('Save')}</button>
          <button className="btn small" onClick={() => { setEdit(null); setConfirm(''); }}>{t('Cancel')}</button>
          {e.id && e.id !== 'other' && confirm !== 'remove' && <button className="linkish rc-del" style={{ margin: '0 0 0 auto' }} onClick={() => setConfirm('remove')}>{t('Remove')}</button>}
        </div>
        {confirm === 'remove' && c && (
          <div className="rc-warn" style={{ marginTop: 10 }}>
            <b>{t('Remove {name}?', { name: catName(c, t) })}</b>{' '}
            {n > 0 && (n === 1 ? t('1 purchase will move to {to}.', { to: moveTo }) : t('{n} purchases will move to {to}.', { n, to: moveTo }))}{' '}
            {kids > 0 && t('Its subcategories will move up one level.')}
            <div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={remove}>{t('Remove')}</button><button className="btn small" onClick={() => setConfirm('')}>{t('Keep it')}</button></div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="sheet rc-sheet" role="dialog" aria-modal="true" aria-label={t('Your categories')}>
      <div className="app">
        <header className="top"><div><div className="brand">{t('Spending')}</div><h1>{t('Your categories')}</h1>
          <div className="sub">{t('Add, rename or move categories so they fit how you spend.')}</div></div>
          <button className="linkish" onClick={onClose}>{t('Done')}</button></header>
        <div className="stack">
          <section className="card">
            {edit && !edit.id && !edit.at ? editor(edit) : <button className="btn primary wide" onClick={() => { setConfirm(''); setEdit({ id: null, name: '', parent: '' }); }}>{t('+ Add a category')}</button>}
          </section>
          <section className="card sc-list">
            {tree.map(({ c, depth }) => (
              <div key={c.id} className={`sc-row d${depth}`}>
                {edit?.id === c.id ? editor(edit) : (
                  <button className="sc-name" onClick={() => { setConfirm(''); setEdit({ id: c.id, name: catName(c, t), parent: c.parent || '' }); }} aria-label={t('Edit {name}', { name: catName(c, t) })}>
                    <span data-notr>{catName(c, t)}</span>
                    <span className="sub">{used[c.id] ? (used[c.id] === 1 ? t('1 purchase') : t('{n} purchases', { n: used[c.id] })) : ''}</span>
                    <span className="sc-pen" aria-hidden="true">✎</span>
                  </button>
                )}
                {depth < MAX_DEPTH && edit?.id !== c.id && c.id !== 'other' && depthOf(cats, c.id) < MAX_DEPTH && (
                  <button className="sc-addsub" onClick={() => { setConfirm(''); setEdit({ id: null, name: '', parent: c.id, at: c.id }); }} aria-label={t('Add a category inside {name}', { name: catName(c, t) })}>+</button>
                )}
                {edit && !edit.id && edit.at === c.id && <div className="sc-sub-new">{editor(edit)}</div>}
              </div>
            ))}
          </section>
          {confirm === 'reset'
            ? <div className="rc-warn"><b>{t('Go back to the starting categories?')}</b> {t('Categories you added will be removed, and their purchases will move to Other.')}<div className="row" style={{ gap: 8, marginTop: 8 }}><button className="btn small danger" onClick={reset}>{t('Restore')}</button><button className="btn small" onClick={() => setConfirm('')}>{t('Cancel')}</button></div></div>
            : set.cats && <button className="linkish" style={{ display: 'block', margin: '0 auto' }} onClick={() => setConfirm('reset')}>{t('Restore the starting categories')}</button>}
        </div>
      </div>
    </div>
  );
}
