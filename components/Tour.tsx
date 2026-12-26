'use client';
import { useEffect, useState } from 'react';
import { useWW, View } from './store';
import { LogoWheel } from './ui';
import { PILLARS } from '@/lib/data';
import { PLUS_PERKS, PLUS_PRICE, FREE_PILLAR_LIMIT } from '@/lib/plus';
import { t } from '@/lib/i18n';

// The welcome tour: shown once to new members (and once to guests), and any time from Profile.
// In the app each step opens its tab behind the card; on the sign-up screen it's a preview.
type Slide = { icon: string; title: string; body: string; view?: View; pillars?: boolean };
export const SLIDES: Slide[] = [
  { icon: 'wheel', title: 'Welcome to WellWheel', body: 'Life has many parts. WellWheel helps you care for all of them, one small step at a time. Here’s a quick look around.' },
  { icon: '☀️', title: 'Today', body: 'Your home base. Check off today’s goals, log your mood and food, and answer a short journal prompt.', view: 'today' },
  { icon: '🎯', title: 'Pillars and goals', body: 'Life is split into 9 pillars. Pick a pillar, then choose a ready-made goal. You’ll see how you’re doing in each one.', view: 'pillars', pillars: true },
  { icon: '🙂', title: 'Mood and food', body: 'Track how you feel and what you eat, and spot patterns. Fill your Rainbow Plate and share a food report with your doctor. Weight tracking is optional and can be turned off.', view: 'mood' },
  { icon: '📓', title: 'Journal and gratitude', body: 'Write freely or answer a prompt, and keep a running list of what you’re thankful for.', view: 'journal' },
  { icon: '🧰', title: 'Resources and adventures', body: 'Worksheets for coping, sleep, burnout and more, plus scripture and sacred texts. Adventures has a map, a bucket list and fun ideas.', view: 'resources' },
  { icon: '📈', title: 'Progress', body: 'See your streaks and how each pillar is doing, and look back at past months.', view: 'progress' },
  { icon: '🔒', title: 'Private and yours', body: 'Your goals, journal and plans are private to you. You can replay this tour any time from Profile.' },
];

const TOUR_KEY = 'ww-tour-seen';
const seenHere = () => { try { return !!localStorage.getItem(TOUR_KEY); } catch { return true; } };
const markHere = () => { try { localStorage.setItem(TOUR_KEY, '1'); } catch {} };

function SlideBody({ s }: { s: Slide }) {
  return (<>
    <div className="tour-icon" aria-hidden="true">{s.icon === 'wheel' ? <LogoWheel size={64} /> : s.icon}</div>
    <h2 className="tour-title">{t(s.title)}</h2>
    <p className="tour-body">{t(s.body)}</p>
    {s.pillars && <div className="tour-pillars">{PILLARS.map((p) => <span key={p.id} style={{ ['--c' as any]: p.color }}>{t(p.name)}</span>)}</div>}
  </>);
}
const Dots = ({ n, i, go }: { n: number; i: number; go: (k: number) => void }) => (
  <div className="tour-dots">{Array.from({ length: n }, (_, k) => <button key={k} className={k === i ? 'on' : ''} aria-label={t('Step {n}', { n: k + 1 })} aria-current={k === i ? 'step' : undefined} onClick={() => go(k)} />)}</div>
);

// Free vs Plus, for the preview and the tour's last step
export function FreePlus() {
  return (
    <div className="tour-fp">
      <div><b>{t('Free')}</b>
        <ul>
          <li>{t('Goals in up to {n} pillars', { n: FREE_PILLAR_LIMIT })}</li>
          <li>{t('Today, mood, food and weight tracking')}</li>
          <li>{t('Journal, daily prompts and gratitude')}</li>
          <li>{t('Rainbow Plate, sacred texts and starter worksheets')}</li>
          <li>{t('Adventures, progress and past months')}</li>
        </ul>
      </div>
      <div className="plus"><b>{t('Plus')} <span>{PLUS_PRICE.individual}</span></b>
        <ul>{PLUS_PERKS.map((p) => <li key={p}>{t(p)}</li>)}</ul>
      </div>
    </div>
  );
}

// On the sign-up screen: flip through the same steps without an account
export function TourPeek({ onJoin, onLook }: { onJoin: () => void; onLook: () => void }) {
  const [i, setI] = useState(0);
  const last = i === SLIDES.length;
  return (
    <div className="tour-peek">
      {last ? (<>
        <h2 className="tour-title">{t('What you get')}</h2>
        <FreePlus />
        <button className="btn primary wide" style={{ marginTop: 14 }} onClick={onJoin}>{t('Create a free account')}</button>
        <button className="linkish" style={{ margin: '12px auto 0', display: 'block' }} onClick={onLook}>{t('Look around first')}</button>
      </>) : <SlideBody s={SLIDES[i]} />}
      <Dots n={SLIDES.length + 1} i={i} go={setI} />
      <div className="tour-nav">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>{t('Back')}</button>
        {!last && <button className="btn primary" onClick={() => setI(i + 1)}>{t('Next')}</button>}
      </div>
    </div>
  );
}

export function Tour() {
  const { mode, S, profile, act, setView, setWizard, tourOpen, setTourOpen, view } = useWW();
  const [i, setI] = useState(0);

  // Open once for new members (accounts made in the last 3 days) and once for guests
  useEffect(() => {
    if (mode === 'user' && profile && !S.tools.tour) {
      const fresh = Date.now() - new Date(profile.created_at).getTime() < 3 * 864e5;
      if (fresh && !seenHere()) setTourOpen(true);
    } else if (mode === 'guest' && !seenHere()) setTourOpen(true);
  }, [mode, profile?.id]);
  useEffect(() => { if (tourOpen) setI(0); }, [tourOpen]);
  const s = SLIDES[i];
  useEffect(() => { if (tourOpen && s.view && view !== s.view) setView(s.view); }, [tourOpen, i]);
  useEffect(() => {
    if (!tourOpen) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') done(); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [tourOpen]);
  if (!tourOpen || (mode !== 'user' && mode !== 'guest')) return null;

  function done(next?: () => void) {
    markHere(); setTourOpen(false);
    if (mode === 'user' && !S.tools.tour) act.saveTool('tour', { done: new Date().toISOString().slice(0, 10) });
    setView('today'); next?.();
  }
  const last = i === SLIDES.length - 1;
  return (
    <div className="tour-wrap" role="dialog" aria-modal="true" aria-label={t('Welcome tour')}>
      <div className="tour-card">
        <div className="tour-top"><span className="sub">{t('Step {n} of {m}', { n: i + 1, m: SLIDES.length })}</span>
          {!last && <button className="linkish" onClick={() => done()}>{t('Skip tour')}</button>}</div>
        <SlideBody s={s} />
        {last && <FreePlus />}
        <Dots n={SLIDES.length} i={i} go={setI} />
        <div className="tour-nav">
          <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>{t('Back')}</button>
          {last
            ? <button className="btn primary" onClick={() => done(() => setWizard({}))}>{t('Set my first goal')}</button>
            : <button className="btn primary" onClick={() => setI(i + 1)}>{t('Next')}</button>}
        </div>
        {last && <button className="linkish" style={{ margin: '10px auto 0', display: 'block' }} onClick={() => done()}>{t('Start exploring')}</button>}
      </div>
    </div>
  );
}
