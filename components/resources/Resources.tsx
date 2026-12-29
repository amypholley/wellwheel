'use client';
import { useEffect, useRef, useState } from 'react';
import { useWW, savePlace } from '../store';
import { translateTree, tmsg } from '@/lib/domT';
import { mountResources } from './engine';
import { Goal, today } from '@/lib/core';
import { FREE_PORTFOLIO, FREE_TOOLS } from '@/lib/plus';
import { PlusLock } from '../Plus';
import { PhysicalTracker, PhysTab } from '../Physical';
import { t } from '@/lib/i18n';

// The worksheet engine (engine.js) drawn inside a React element.
// embed: show just the worksheet's body (no title or back link), for use inside another page.
function EngineView({ intent, home, portfolio = false, embed = false, onToolChange, openReact }:
  { intent: any; home: string | null; portfolio?: boolean; embed?: boolean; onToolChange?: (id: string | null) => void; openReact?: (id: string) => void }) {
  const { S, act, toast, setWizard, profile, isPlus, setPlusOpen } = useWW();
  const isLocked = (id: string) => !isPlus && (id === 'money' ? !FREE_PORTFOLIO : !FREE_TOOLS.includes(id));
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef({ S, act, toast, openReact });
  latest.current = { S, act, toast, openReact };

  useEffect(() => {
    if (!ref.current) return;
    const L = () => latest.current;
    const m = mountResources(ref.current!, {
      tools: L().S.tools, embed,
      intent, home, couple: L().S.couple, coupleData: L().S.coupleData, myName: (profile?.display_name || 'You').split(' ')[0],
      partnerName: () => L().S.couple?.partner_name || '',
      persistCouple: (key: string, data: any) => L().act.saveCouple(key, data),
      onToolChange: (id: string | null) => onToolChange?.(id),
      openReact: (id: string) => L().openReact?.(id),
      isLocked, openPlus: (reason: string) => setPlusOpen(reason),
      toast: (msg: string) => L().toast(tmsg(msg)),
      persist: (tool: string, data: any) => L().act.saveTool(tool, data),
      addGoal: (g: Goal, initial: number) => { L().act.addGoal(g); if (initial > 0) L().act.log(g.id, initial, today().T); },
      // "I used this" counts toward a coping-skill goal, if there is one
      newGoal: (pillar: any, share?: boolean) => setWizard({ pillar, share: !!share }),
      // Money goals with their progress, for the Financial Portfolio
      financialGoals: (joint?: boolean) => L().S.goals.filter((g) => g.pillar === 'financial' && (!joint || !!g.coupleId)).map((g) => ({
        title: g.title, type: g.type, unit: g.unit, target: g.target || 0,
        total: Object.values(L().S.logs[g.id] || {}).reduce((a, b) => a + b, 0),
      })),
      logCoping: () => {
        const g = L().S.goals.find((x) => /coping/i.test(x.title));
        if (!g) return false;
        L().act.log(g.id, 1, today().T); return true;
      },
    });
    const stopT = translateTree(ref.current!);
    return () => { stopT(); m.destroy(); };
  }, []);
  return <div ref={ref} />;
}

// Tools drawn in React rather than by the engine. The Sleep Journal now lives inside the Physical Tracker.
const PHYS_TAB_KEY = 'ww-phys-tab';
const savedTab = (): PhysTab => { try { const v = localStorage.getItem(PHYS_TAB_KEY); return v === 'walk' || v === 'sleep' ? v : 'food'; } catch { return 'food'; } };

// Hosts the worksheets inside the React app.
// portfolio: the Portfolio tab, which opens straight into the Financial Wellness Planner
export function Resources({ portfolio = false }: { portfolio?: boolean }) {
  const { intent, setIntent, isPlus } = useWW();
  const portfolioLocked = portfolio && !isPlus && !FREE_PORTFOLIO;
  const [start] = useState(() => intent);
  const [phys, setPhys] = useState<PhysTab | null>(() => (portfolio ? null : start?.tool === 'phys' ? savedTab() : start?.tool === 'sleep' ? 'sleep' : null));
  useEffect(() => { if (intent) setIntent(null); }, []);
  useEffect(() => { if (phys) { savePlace({ tool: 'phys', y: 0 }); try { localStorage.setItem(PHYS_TAB_KEY, phys); } catch {} } }, [phys]);

  if (portfolioLocked) return (
    <>
      <header className="top"><div><div className="brand">{t("Portfolio")}</div><h1>{t("Financial Wellness Planner")}</h1><div className="sub">{t("Your whole money picture on one page.")}</div></div></header>
      <PlusLock reason="portfolio" title={t("Your money, all in one place")} text={t("A spending wheel by category, your monthly budget, emergency fund, debt payoff plan, net worth, money goals, and suggested next steps. With a partner, plan together in “Our plan.”")} />
    </>
  );
  if (phys) return (
    <PhysicalTracker tab={phys} setTab={setPhys} onBack={() => { setPhys(null); savePlace({ tool: null, y: 0 }); window.scrollTo(0, 0); }}
      sleep={<EngineView key="sleep" intent={{ tool: 'sleep' }} home="sleep" embed />} />
  );
  const eIntent = portfolio ? { tool: 'money', joint: !!start?.joint } : start && start.tool !== 'phys' && start.tool !== 'sleep' ? start : null;
  return <EngineView key="res" intent={eIntent} home={portfolio ? 'money' : null} portfolio={portfolio}
    onToolChange={(id) => { if (!portfolio) savePlace({ tool: id, y: 0 }); }}
    openReact={(id) => { if (id === 'phys') { setPhys(savedTab()); window.scrollTo(0, 0); } }} />;
}
