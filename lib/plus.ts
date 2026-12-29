// WellWheel Plus settings. Change what's free vs. Plus here.
import { PillarId } from './data';

// Stripe payment links (from the Stripe dashboard -> Payment Links)
export const PLUS_LINKS = {
  individual: 'https://buy.stripe.com/9B66oId4QgAc7hrg2Sao805',
  couple: 'https://buy.stripe.com/5kQdRa6Gs6ZCeJT03Uao806',
};
// Price text shown on the upgrade screen (the real prices are set in Stripe)
export const PLUS_PRICE = { individual: '$5.99/month', couple: '$8.99/month' };

// ---------- What free accounts get ----------
export const FREE_PILLAR_LIMIT = 3;          // free: goals in up to 3 pillars
export const FREE_CUSTOM_GOALS = false;      // free: preset goals only ("Write my own goal" is Plus)
export const FREE_CHALLENGES = false;        // free: regular daily prompt; 30-day challenge prompts are Plus
export const FREE_COUPLE = false;            // free: couple connection is Plus (a couples plan covers both)
export const FREE_FINANCE = true;           // free: bills and savings on the Finance tab; the full planner is Plus
// Worksheets anyone can use; every other worksheet is Plus
export const FREE_TOOLS = ['coping', 'selfc', 'sleep', 'phys', 'prayer', 'recovery', 'eating', 'burnout', 'rainbow'];

export type PlusInfo = { plus: boolean; source?: 'me' | 'partner'; plan?: 'individual' | 'couple'; status?: string; until?: string; can_manage?: boolean; paid_by?: string };

// What everyone gets, shown in the welcome tour and on the sign-up screen
export const FREE_PERKS = [
  'Goals in up to {n} pillars, with progress and past months',
  'Mood, journal, daily prompts and gratitude',
  'Food log with restaurant menus, barcode scanner and Rainbow Plate',
  'Exercise with sets, reps, weights, a timer and a gentle section',
  'Water, sleep and optional weight tracking',
  'Bills and savings tracking',
  'Starter worksheets, sacred texts and Adventures',
];

export const PLUS_PERKS = [
  'Goals in all 9 pillars, and your own custom goals',
  'Monthly pillar report: where your energy went and what to focus on next',
  'Every 30-day challenge',
  'All interactive worksheets',
  'The full Finance planner: week-to-week and paycheck planning, monthly budget, debt payoff, and big money goals',
  'Couple connection: shared goals, map, bucket list, and joint money plan',
];
export const pillarsInUse = (goals: { pillar: PillarId }[]) => [...new Set(goals.map((g) => g.pillar))];
