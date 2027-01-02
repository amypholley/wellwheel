// Spending: categories, receipts, and the helpers shared by the Spending tab and the receipt reader.
// Saved per person in tool_data (private to each account):
//   'spend'           settings: { cats?: Cat[], learn: { [itemKey]: catId }, aiOk?: boolean }
//   'rcpt-YYYY-MM'    that month's receipts: { list: Receipt[] }   (split by month so no one record grows too big)
import { uid } from './core';

export type Cat = { id: string; name: string; parent: string | null; hint?: string };
export type Item = { id: string; name: string; price: number; cat: string };
export type Receipt = {
  id: string; store: string; date: string; total: number; tax?: number; subtotal?: number;
  items: Item[]; src: 'photo' | 'pdf' | 'email' | 'manual'; added: string; note?: string; tags?: string[];
};
export type SpendSettings = { cats?: Cat[]; learn?: Record<string, string>; aiOk?: boolean; pay?: number };

// The starting categories. People can add, rename and move them (Spending categories).
const C = (id: string, name: string, parent: string | null = null, hint?: string): Cat => ({ id, name, parent, ...(hint ? { hint } : {}) });
export const DEFAULT_CATS: Cat[] = [
  C('food', 'Food'),
  C('groc', 'Groceries', 'food'),
  C('fruit', 'Fruit', 'groc'), C('veg', 'Vegetables', 'groc'), C('meat', 'Meat', 'groc', 'meat, poultry, fish'),
  C('snacks', 'Snacks and junk food', 'groc', 'chips, candy, cookies, ice cream'),
  C('drinks', 'Drinks', 'groc', 'soda, water, tea, coffee, juice'),
  C('grocother', 'Other groceries', 'groc', 'bread, dairy, eggs, pantry, frozen meals'),
  C('eatout', 'Eating out', 'food', 'restaurants, fast food, coffee shops, delivery'),
  C('clothing', 'Clothing'),
  C('shirts', 'Shirts', 'clothing', 'shirts, tops'), C('jackets', 'Jackets', 'clothing', 'jackets, coats'), C('shoes', 'Shoes', 'clothing'),
  C('clothother', 'Other clothing', 'clothing', 'pants, underwear, socks, accessories'),
  C('bills', 'Bills', null, 'utilities, phone, internet, rent, insurance, subscriptions'),
  C('car', 'Gas and car'),
  C('gas', 'Gas', 'car', 'fuel'), C('carcare', 'Car care', 'car', 'repairs, oil changes, car wash, parts, parking'),
  C('hygiene', 'Hygiene'),
  C('period', 'Pads and tampons', 'hygiene', 'period care products'), C('soap', 'Soap', 'hygiene', 'soap, body wash, hand soap'),
  C('hygother', 'Other hygiene', 'hygiene', 'toothpaste, shampoo, deodorant, razors'),
  C('household', 'Household'),
  C('cleaning', 'Cleaning products', 'household'), C('paper', 'Paper products', 'household', 'toilet paper, paper towels, tissues'),
  C('houseother', 'Other household', 'household', 'light bulbs, batteries, kitchen items'),
  C('pets', 'Pets'),
  C('petfood', 'Pet food', 'pets'), C('treats', 'Pet treats', 'pets'), C('vet', 'Vet', 'pets'), C('pettoys', 'Pet toys', 'pets'), C('petsupplies', 'Pet supplies', 'pets', 'litter, leashes, bowls'),
  C('fun', 'Hobby, entertainment and adventure'),
  C('electronics', 'TVs and electronics', 'fun'), C('outdoors', 'Fishing and outdoors', 'fun', 'fishing poles, camping, hunting'),
  C('garden', 'Gardening', 'fun'), C('arcades', 'Arcades and games', 'fun', 'arcades, video games, board games'),
  C('tickets', 'Tickets', 'fun', 'movies, concerts, events, parks'), C('daytrips', 'Day trips', 'fun'), C('funother', 'Other fun', 'fun', 'crafts, books, hobbies'),
  C('other', 'Other'),
];
// Starting categories are translated; names people type themselves are shown exactly as typed
const DEFAULT_NAME: Record<string, string> = Object.fromEntries(DEFAULT_CATS.map((c) => [c.id, c.name]));
export const catName = (c: Cat, tr: (s: string) => string = (s) => s) => (DEFAULT_NAME[c.id] === c.name ? tr(c.name) : c.name);
export const catsOf = (s: SpendSettings) => (s.cats && s.cats.length ? s.cats : DEFAULT_CATS);
// "Food › Groceries › Fruit"
export function catPath(cats: Cat[], id: string, tr: (s: string) => string = (s) => s): string {
  const out: string[] = []; let c = cats.find((x) => x.id === id); let guard = 0;
  while (c && guard++ < 6) { out.unshift(catName(c, tr)); c = c.parent ? cats.find((x) => x.id === c!.parent) : undefined; }
  return out.join(' › ') || tr('Other');
}
// Categories in tree order, with their depth, for dropdowns
export function catTree(cats: Cat[]): { c: Cat; depth: number }[] {
  const out: { c: Cat; depth: number }[] = [];
  const walk = (parent: string | null, depth: number) => cats.filter((c) => c.parent === parent).forEach((c) => { out.push({ c, depth }); if (depth < 5) walk(c.id, depth + 1); });
  walk(null, 0);
  return out;
}

// Card, account and long ID numbers: keep only the last 4 digits
export function maskCards(s: string): string {
  return String(s ?? '').replace(/\b(?:\d[ -]?){12,18}\d\b/g, (m) => { const d = m.replace(/\D/g, ''); return '•••• ' + d.slice(-4); });
}

// Learned fixes: the same item name goes to the category the person chose last time
export const itemKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 60);
export function applyLearned(items: Item[], learn: Record<string, string> = {}, cats: Cat[]): Item[] {
  return items.map((it) => { const k = learn[itemKey(it.name)]; return k && cats.some((c) => c.id === k) ? { ...it, cat: k } : it; });
}

// Receipts are stored by month
export const monthKey = (date: string) => 'rcpt-' + (/^\d{4}-\d{2}/.test(date) ? date.slice(0, 7) : new Date().toISOString().slice(0, 7));
export const allReceipts = (tools: Record<string, any>): Receipt[] =>
  Object.keys(tools).filter((k) => /^rcpt-\d{4}-\d{2}$/.test(k)).flatMap((k) => (tools[k]?.list || []) as Receipt[]);

// Looks like one already saved: same total, a similar store name, within 2 days
const storeKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
export function findDuplicate(r: Receipt, all: Receipt[]): Receipt | null {
  const t = +new Date(r.date + 'T12:00');
  return all.find((x) => x.id !== r.id && Math.abs((x.total || 0) - (r.total || 0)) < 0.01 && (r.total || 0) > 0
    && Math.abs(+new Date(x.date + 'T12:00') - t) <= 2 * 864e5
    && (!storeKey(r.store) || !storeKey(x.store) || storeKey(r.store) === storeKey(x.store))) || null;
}

export const newItem = (cat = 'other'): Item => ({ id: uid(), name: '', price: 0, cat });
export const money2 = (n: number) => Math.round((+n || 0) * 100) / 100;

// AI reading: the most receipts each person can have read in a month (the server enforces this)
export const AI_MONTHLY_LIMIT_DEFAULT = 30;

/* ---------- editing categories (Spending categories) ---------- */
// Up to 3 levels: main category › subcategory › one more (like Food › Groceries › Fruit)
export const MAX_DEPTH = 2;
export const depthOf = (cats: Cat[], id: string) => { let d = 0, c = cats.find((x) => x.id === id); while (c?.parent && d < 6) { d++; c = cats.find((x) => x.id === c!.parent); } return d; };
export const childrenOf = (cats: Cat[], id: string) => cats.filter((c) => c.parent === id);
export function descendants(cats: Cat[], id: string): string[] { const out: string[] = []; const walk = (p: string) => childrenOf(cats, p).forEach((c) => { out.push(c.id); walk(c.id); }); walk(id); return out; }
const heightOf = (cats: Cat[], id: string): number => { const k = childrenOf(cats, id); return k.length ? 1 + Math.max(...k.map((c) => heightOf(cats, c.id))) : 0; };
// Where a category can go: not inside itself, and not so deep that it passes 3 levels
export function allowedParents(cats: Cat[], id: string | null): Cat[] {
  const bad = id ? new Set([id, ...descendants(cats, id)]) : new Set<string>();
  const h = id ? heightOf(cats, id) : 0;
  return catTree(cats).filter(({ c, depth }) => !bad.has(c.id) && c.id !== 'other' && depth + 1 + h <= MAX_DEPTH).map(({ c }) => c);
}
export const newCatId = () => 'c' + Math.random().toString(36).slice(2, 9);
// Removing a category: its subcategories move up one level, and its purchases go to the category above it (or Other)
export function removeCat(cats: Cat[], id: string): { cats: Cat[]; moveTo: string } {
  const c = cats.find((x) => x.id === id); const moveTo = c?.parent || 'other';
  return { cats: cats.filter((x) => x.id !== id).map((x) => (x.parent === id ? { ...x, parent: c?.parent ?? null } : x)), moveTo };
}

/* ---------- the spending wheel ---------- */
// Each item's share of the receipt, with tax, tips and fees spread across the items so categories add up to what was paid
export function itemAmounts(r: Receipt): { cat: string; amt: number; item: Item }[] {
  const sum = r.items.reduce((a, it) => a + it.price, 0);
  const k = sum > 0 && r.total > 0 ? r.total / sum : 1;
  return r.items.map((it) => ({ cat: it.cat, amt: it.price * k, item: it }));
}
// Date windows: the last N months up to today, and the N months before that
const addM = (d: Date, n: number) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
const k10 = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function windows(months: number, today = new Date()) {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = addM(end, -months); start.setDate(start.getDate() + 1);
  const pEnd = new Date(start); pEnd.setDate(pEnd.getDate() - 1);
  const pStart = addM(start, -months);
  return { cur: [k10(start), k10(end)] as [string, string], prev: [k10(pStart), k10(pEnd)] as [string, string] };
}
export const inRange = (r: Receipt, [a, b]: [string, string]) => r.date >= a && r.date <= b;
// Monthly take-home pay: what the person typed here, else the income or paychecks in their Budget
const numv = (v: any) => { const n = parseFloat(String(v ?? '').replace(/[$,\s]/g, '')); return isFinite(n) ? n : 0; };
export function budgetPay(tools: Record<string, any>): number {
  const inc = (Object.values(tools.monthly?.inc || {}) as any[]).reduce((a: number, v) => a + numv(v), 0);
  if (inc > 0) return inc;
  const old = numv(tools.spending?.income); if (old > 0) return old;
  const pays: any[] = Array.isArray(tools.monthly?.pays) && tools.monthly.pays.length ? tools.monthly.pays : tools.monthly?.pay ? [tools.monthly.pay] : [];
  const per: Record<string, number> = { weekly: 52 / 12, biweekly: 26 / 12, twice: 2, monthly: 1 };
  return pays.reduce((a: number, x) => a + numv(x?.amt) * (per[x?.freq] || 0), 0);
}
export const allTags = (all: Receipt[]) => [...new Set(all.flatMap((r) => r.tags || []))].sort((a, b) => a.localeCompare(b));
