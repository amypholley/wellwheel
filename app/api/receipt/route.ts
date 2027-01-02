// Reads a receipt (photo, PDF or email text) with Claude and returns the store, date, totals and items.
// - Signed-in WellWheel Plus members only; each person has a monthly limit (RECEIPT_MONTHLY_LIMIT, default 30).
// - Nothing is saved here: the photo or text is sent to Anthropic to be read, and the result goes back to the app,
//   where the person reviews it before it's saved to their own account.
// - Uses a model that Anthropic doesn't keep data for by default (its newest models require 30-day retention).
//   No automatic fallback to other models, so that promise holds.
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema';
import { createClient } from '@supabase/supabase-js';
import { adminClient, configured } from '@/lib/server/admin';
import { AI_MONTHLY_LIMIT_DEFAULT, maskCards } from '@/lib/spending';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MODEL = 'claude-opus-5-5';
const LIMIT = Math.max(0, parseInt(process.env.RECEIPT_MONTHLY_LIMIT || '', 10) || AI_MONTHLY_LIMIT_DEFAULT);
const IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const err = (msg: string, status: number, extra: object = {}) => NextResponse.json({ error: msg, ...extra }, { status });

export async function POST(req: Request) {
  if (!configured()) return err('Not configured', 500);
  if (!process.env.ANTHROPIC_API_KEY) return err('Receipt reading isn’t set up yet. You can type it in instead.', 503, { code: 'not_setup' });

  // Who is asking
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return err('Sign in to read receipts.', 401);
  const admin = adminClient();
  const { data: ud, error: ue } = await admin.auth.getUser(token);
  const user = ud?.user;
  if (ue || !user) return err('Sign in to read receipts.', 401);

  // WellWheel Plus (asked as the person themself, so a partner's couples plan counts too)
  const asUser = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL!, (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY)!,
    { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const plus = await asUser.rpc('my_plus');
  if (!(plus.data as any)?.plus) return err('Reading receipts is part of WellWheel Plus. You can type it in instead.', 403, { code: 'plus' });

  // Monthly limit, kept where people can't change it themselves (the account's app_metadata)
  const month = new Date().toISOString().slice(0, 7);
  const meta = (user.app_metadata || {}) as any;
  const used = meta.ai_rcpt?.m === month ? +meta.ai_rcpt.n || 0 : 0;
  if (used >= LIMIT) return err(`You’ve used all ${LIMIT} receipt reads for this month. You can still type receipts in, and reads start over next month.`, 429, { code: 'limit', used, limit: LIMIT });

  // What to read
  let body: any;
  try { body = await req.json(); } catch { return err('That file couldn’t be read.', 400); }
  const kind = body?.kind;
  const cats: { id: string; path: string }[] = Array.isArray(body?.cats) ? body.cats.filter((c: any) => c && typeof c.id === 'string' && typeof c.path === 'string').slice(0, 150) : [];
  if (!cats.length) return err('Missing categories.', 400);
  const ids = cats.map((c) => c.id.slice(0, 40));
  let doc: Anthropic.ContentBlockParam;
  if (kind === 'image') {
    if (!IMG_TYPES.includes(body.media_type) || typeof body.data !== 'string' || body.data.length > 4_300_000) return err('That photo is too big or not a supported type.', 400);
    doc = { type: 'image', source: { type: 'base64', media_type: body.media_type, data: body.data } };
  } else if (kind === 'pdf') {
    if (typeof body.data !== 'string' || body.data.length > 4_300_000) return err('That PDF is too big. Try a photo or screenshot of the receipt instead.', 400);
    doc = { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: body.data } };
  } else if (kind === 'text') {
    const text = maskCards(String(body.text || '')).slice(0, 60_000).trim();
    if (text.length < 10) return err('Paste the whole receipt email first.', 400);
    doc = { type: 'text', text: `<receipt_email>\n${text}\n</receipt_email>` };
  } else return err('Unknown receipt type.', 400);

  const today = new Date().toISOString().slice(0, 10);
  const schema = {
    type: 'object', additionalProperties: false,
    required: ['is_receipt', 'store', 'date', 'subtotal', 'tax', 'total', 'items'],
    properties: {
      is_receipt: { type: 'boolean', description: 'false if this is not a purchase receipt or order confirmation' },
      store: { type: 'string', description: 'Store or restaurant name, as a person would say it (e.g. "Walmart", not "WAL*MART SUPERCENTER #1234")' },
      date: { type: 'string', description: 'Purchase date as YYYY-MM-DD, or "" if not shown' },
      subtotal: { type: ['number', 'null'] },
      tax: { type: ['number', 'null'], description: 'Total sales tax, or null if not shown' },
      total: { type: ['number', 'null'], description: 'Amount paid, including tax, tip and fees' },
      items: {
        type: 'array',
        items: {
          type: 'object', additionalProperties: false, required: ['name', 'price', 'category'],
          properties: {
            name: { type: 'string', description: 'Plain, readable item name (expand abbreviations: "GV 2% MLK GAL" -> "Great Value 2% milk, gallon")' },
            price: { type: 'number', description: 'What was paid for this line, after any discount on it. Negative for a refund line.' },
            category: { type: 'string', enum: ids },
          },
        },
      },
    },
  } as const;

  const client = new Anthropic();
  let res: any;
  try {
    res = await client.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort: 'low', format: jsonSchemaOutputFormat(schema as any) },
      system: `You read shopping receipts and order confirmations for a personal budgeting app. Today is ${today}.
Return the store, purchase date, subtotal, tax, total, and every purchased item with the price paid for that line.
- Put each item in the single most specific category that fits, using these categories (id: path — examples):
${cats.map((c) => `${c.id}: ${c.path}`).join('\n')}
- A restaurant or fast food receipt is one item or a few items, all in the eating-out category.
- Leave out lines that aren't purchases: payment method, change, loyalty points, savings summaries, barcodes.
- Fold tips, delivery and service fees into the total; list them as items only if they are shown as separate charges.
- Never include card numbers, account numbers, names, addresses, phone numbers or emails anywhere in your answer.
- If the date has no year, use the most recent past date that matches.
- If something can't be read, make your best guess from what is visible; the person will review everything before it's saved.`,
      messages: [{ role: 'user', content: [doc, { type: 'text', text: 'Read this receipt.' }] }],
    });
  } catch (e: any) {
    console.error('receipt read failed', e?.status, e?.message);
    const busy = e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError || e?.status === 529;
    if (busy) return err('The receipt reader is busy right now. Try again in a minute, or type it in.', 503);
    return err('That receipt couldn’t be read. Try a clearer photo, or type it in.', 502);
  }

  // Count it once the AI has done the work
  await admin.auth.admin.updateUserById(user.id, { app_metadata: { ...meta, ai_rcpt: { m: month, n: used + 1 } } }).catch(() => {});
  const usage = { used: used + 1, limit: LIMIT };

  if (res.stop_reason === 'refusal') return err('That receipt couldn’t be read. You can type it in instead.', 422, usage);
  if (res.stop_reason !== 'end_turn' || !res.parsed_output) return err('That receipt couldn’t be read. Try a clearer photo, or type it in.', 422, usage);
  const out = res.parsed_output as any;
  if (!out.is_receipt) return err('That doesn’t look like a receipt. Try another photo, or type it in.', 422, usage);

  const num = (v: any) => (typeof v === 'number' && isFinite(v) ? Math.round(v * 100) / 100 : undefined);
  const receipt = {
    store: maskCards(String(out.store || '')).slice(0, 80),
    date: /^\d{4}-\d{2}-\d{2}$/.test(out.date) ? out.date : '',
    subtotal: num(out.subtotal), tax: num(out.tax), total: num(out.total),
    items: (Array.isArray(out.items) ? out.items : []).slice(0, 200).map((it: any) => ({
      name: maskCards(String(it.name || '')).slice(0, 80), price: num(it.price) ?? 0, cat: ids.includes(it.category) ? it.category : 'other',
    })),
  };
  return NextResponse.json({ receipt, ...usage });
}
