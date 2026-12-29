'use client';
// Scan a barcode with the camera (or type its number), then look up the label in Open Food Facts,
// a free, open database of packaged foods. Android Chrome has a built-in barcode reader; other
// browsers (iPhone Safari, Firefox) use the ZXing library, loaded only when the scanner opens.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { t } from '@/lib/i18n';

export type Scanned = { code: string; name: string; size?: string; cal?: number; fat?: number; sat?: number; trans?: number; unsat?: number; carbs?: number; fiber?: number; sugar?: number; protein?: number; sodium?: number; per100?: boolean };

const r1 = (x: any) => (typeof x === 'number' && isFinite(x) ? Math.round(x * 10) / 10 : undefined);

export async function lookupBarcode(raw: string): Promise<Scanned | null | 'offline'> {
  const code = raw.replace(/\D/g, '');
  if (code.length < 6) return null;
  let j: any;
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,generic_name,brands,serving_size,nutriments`);
    if (r.status === 404) return null;
    if (!r.ok) return 'offline';
    j = await r.json();
  } catch { return 'offline'; }
  const p = j?.product; if (!p || j.status === 0) return null;
  const nm = p.nutriments || {};
  // Per serving when the label gives it, otherwise per 100 g / 100 ml
  const per100 = nm['energy-kcal_serving'] == null && nm['proteins_serving'] == null;
  const g = (k: string) => { const v = nm[per100 ? `${k}_100g` : `${k}_serving`]; return typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : undefined; };
  const sodiumG = g('sodium') ?? (g('salt') != null ? g('salt')! / 2.5 : undefined);
  const mono = g('monounsaturated-fat'), poly = g('polyunsaturated-fat');
  const kcal = g('energy-kcal') ?? (g('energy') != null ? g('energy')! / 4.184 : undefined);
  const brand = String(p.brands || '').split(',')[0].trim();
  const pname = String(p.product_name || p.generic_name || '').trim();
  const name = (pname && brand && !pname.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${pname}` : pname || brand || t('Scanned food')).slice(0, 80).trim();
  return {
    code, name, per100, size: (per100 ? '100 g' : String(p.serving_size || '')).slice(0, 40),
    cal: kcal != null ? Math.round(kcal) : undefined, fat: r1(g('fat')), sat: r1(g('saturated-fat')), trans: r1(g('trans-fat')),
    unsat: mono != null || poly != null ? r1((mono || 0) + (poly || 0)) : undefined,
    carbs: r1(g('carbohydrates')), fiber: r1(g('fiber')), sugar: r1(g('sugars')), protein: r1(g('proteins')),
    sodium: sodiumG != null ? Math.round(sodiumG * 1000) : undefined,
  };
}

export function BarcodeScanner({ onFound, onClose, local }: { onFound: (s: Scanned) => void; onClose: () => void; local?: (code: string) => Scanned | null }) {
  const video = useRef<HTMLVideoElement>(null);
  const [cam, setCam] = useState<'starting' | 'on' | 'off'>('starting');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const done = useRef(false);
  const missed = useRef('');

  const find = async (raw: string) => {
    const c = raw.replace(/\D/g, '');
    if (c.length < 6) { setMsg(t('Type the numbers under the barcode.')); return; }
    const mine = local?.(c); if (mine) { done.current = true; onFound(mine); return; }
    setBusy(true); setMsg(t('Looking up {x}…', { x: c }));
    const s = await lookupBarcode(c); setBusy(false);
    if (s && s !== 'offline') { done.current = true; onFound(s); return; }
    done.current = false; missed.current = c; setCode(c);
    setMsg(s === 'offline' ? t('Couldn’t reach the food database. Check your connection and try again.') : t('We couldn’t find {x}. Close this and type the numbers from the label, and it’ll be saved to My foods for next time.', { x: c }));
  };

  useEffect(() => {
    let stream: MediaStream | null = null, stopped = false, timer: any = null, zx: any = null;
    const hit = (txt: string) => { if (done.current || stopped || txt.replace(/\D/g, '') === missed.current) return; done.current = true; try { navigator.vibrate?.(60); } catch {} find(txt); };
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        if (stopped) { stream.getTracks().forEach((x) => x.stop()); return; }
        const v = video.current!; v.srcObject = stream; v.setAttribute('playsinline', 'true'); await v.play().catch(() => {});
        setCam('on');
        const BD = (window as any).BarcodeDetector;
        const fmts = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];
        if (BD && (await BD.getSupportedFormats?.().then((f: string[]) => fmts.some((x) => f.includes(x))).catch(() => false))) {
          const det = new BD({ formats: fmts });
          const tick = async () => { if (stopped) return; if (!done.current) { try { const r = await det.detect(v); if (r[0]?.rawValue) hit(r[0].rawValue); } catch {} } timer = setTimeout(tick, 250); };
          tick();
        } else {
          const [{ BrowserMultiFormatReader }, { DecodeHintType, BarcodeFormat }] = await Promise.all([import('@zxing/browser'), import('@zxing/library')]);
          if (stopped) return;
          const hints = new Map(); hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8, BarcodeFormat.UPC_A, BarcodeFormat.UPC_E]);
          const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 200 });
          zx = await reader.decodeFromVideoElement(v, (res) => { if (res) hit(res.getText()); });
        }
      } catch { if (!stopped) setCam('off'); }
    })();
    return () => { stopped = true; clearTimeout(timer); try { zx?.stop(); } catch {} stream?.getTracks().forEach((x) => x.stop()); };
  }, []);

  return createPortal(
    <div className="scan-back" role="dialog" aria-modal="true" aria-label={t('Scan a barcode')} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="scan-box">
        <div className="card-head"><h2>{t('Scan a barcode')}</h2><button type="button" className="x" onClick={onClose} aria-label={t('Close')}>×</button></div>
        {cam !== 'off' ? (
          <div className="scan-cam"><video ref={video} muted playsInline />{cam === 'on' && <div className="scan-frame" />}{cam === 'starting' && <p className="scan-wait">{t('Starting the camera…')}</p>}</div>
        ) : <p className="hint">{t('The camera isn’t available here. You can type the numbers under the barcode instead.')}</p>}
        {cam === 'on' && <p className="hint" style={{ textAlign: 'center' }}>{t('Hold the barcode inside the box. It scans on its own.')}</p>}
        <form className="scan-type" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); find(code); }}>
          <input type="text" inputMode="numeric" autoComplete="off" maxLength={14} placeholder={t('Or type the barcode number')} aria-label={t('Barcode number')} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <button className="btn primary" type="submit" disabled={busy}>{t('Look up')}</button>
        </form>
        {msg && <p className="scan-msg" role="status">{msg}</p>}
        <p className="sub" style={{ fontSize: 12.5, marginTop: 10 }}>{t('Food details come from Open Food Facts, a free database anyone can add to. Check the numbers against your label.')}</p>
      </div>
    </div>, document.body
  );
}
