// Suggested Wellness Plans: a few small habits across different pillars, picked to work together.
// Holistic health is a marathon, not a sprint, so each plan is 2–4 goals and nothing more.
import { PillarId } from './data';

export type PlanGoal = {
  pillar: PillarId; title: string; type: 'habit' | 'target';
  count: number; per: 'day' | 'week'; unit: string;
  target?: number; months?: number; // target goals: reach this many in this many months
  min: number; // about how many minutes each time, for the weekly time estimate
};
export type WellnessPlan = { id: string; title: string; who: string; benefits: string[]; goals: PlanGoal[] };

const H = (pillar: PillarId, title: string, count: number, unit: string, min: number, per: 'day' | 'week' = 'week'): PlanGoal => ({ pillar, title, type: 'habit', count, per, unit, min });

export const WELLNESS_PLANS: WellnessPlan[] = [
  {
    id: 'start', title: 'Getting Started with Holistic Living',
    who: 'For anyone new to WellWheel who wants an easy first step in a few areas of life.',
    benefits: ['Builds gentle momentum without overhauling your routine', 'Moves your body, feeds your joy, and keeps your money on track', 'Shows you how small habits across pillars support each other'],
    goals: [
      H('physical', 'Walk for 15 minutes', 3, 'walks', 15),
      H('emotional', 'Spend 30 minutes enjoying a hobby', 1, 'times', 30),
      { pillar: 'financial', title: 'Review my finances twice a month', type: 'target', count: 1, per: 'week', unit: 'check-ins', target: 6, months: 3, min: 15 },
    ],
  },
  {
    id: 'stress', title: 'Managing Everyday Stress',
    who: 'For busy, stretched-thin seasons when your mind won’t slow down.',
    benefits: ['Calms your nervous system with short, doable breaks', 'Uses movement and fresh air to release tension', 'Helps you notice stress earlier, before it piles up'],
    goals: [
      H('mental', 'Practice mindfulness for 5 minutes', 3, 'times', 5),
      H('physical', 'Take a 20-minute walk', 2, 'walks', 20),
      H('environmental', 'Spend 30 minutes outdoors', 1, 'times', 30),
    ],
  },
  {
    id: 'balance', title: 'Creating Better Work-Life Balance',
    who: 'For when work (or caring for everyone else) takes up all your time and energy.',
    benefits: ['Protects time for the people you love', 'Gives you something that’s just for you', 'Makes rest a planned part of your week, not an afterthought'],
    goals: [
      H('relationships', 'Schedule quality time with a loved one', 1, 'times', 60),
      H('emotional', 'Spend an hour on a personal hobby', 1, 'times', 60),
      H('physical', 'Take a real rest day', 1, 'days', 0),
    ],
  },
  {
    id: 'fulfilling', title: 'Building a More Fulfilling Life',
    who: 'For when life feels busy but not meaningful, and you want more depth.',
    benefits: ['Keeps you curious and growing', 'Moves a meaningful project forward a little each week', 'Strengthens your relationships and your inner life'],
    goals: [
      H('intellectual', 'Read for 20 minutes', 2, 'times', 20),
      H('purpose', 'Work on a meaningful personal project', 1, 'sessions', 45),
      H('relationships', 'Connect with a friend or family member', 1, 'times', 20),
      H('spiritual', 'Spend 10 minutes reflecting', 2, 'times', 10),
    ],
  },
  {
    id: 'rest', title: 'Rest and Recharge',
    who: 'For when you’re running on empty and sleep keeps getting cut short.',
    benefits: ['Helps you fall asleep more easily', 'Gives your mind a break from screens', 'Ends the day on a calmer, more grateful note'],
    goals: [
      H('physical', 'Get ready for bed by the same time', 5, 'nights', 10),
      H('mental', 'Have a screen-free evening', 1, 'evenings', 60),
      H('spiritual', 'Gratitude before bed', 3, 'nights', 5),
    ],
  },
  {
    id: 'money', title: 'Money Peace of Mind',
    who: 'For when money is a constant source of worry.',
    benefits: ['Replaces dread with a simple weekly routine', 'Builds a small cushion for surprises', 'Makes money something you talk about, not avoid'],
    goals: [
      H('financial', 'Check my bank account', 2, 'check-ins', 5),
      H('financial', 'Move money into savings', 1, 'times', 5),
      H('mental', 'Write down what’s worrying me', 1, 'entries', 10),
    ],
  },
  {
    id: 'home', title: 'A Calmer Home',
    who: 'For when your space feels cluttered and that clutter follows you around.',
    benefits: ['Makes home feel more peaceful, a few minutes at a time', 'Starts and ends your day with a small win', 'Gets you outside to reset'],
    goals: [
      H('environmental', 'Declutter for 10 minutes', 3, 'times', 10),
      H('environmental', 'Make my bed', 5, 'days', 2),
      H('physical', 'Walk after dinner', 2, 'walks', 15),
    ],
  },
];

// About how many minutes a week a set of goals takes
export const weeklyMinutes = (goals: PlanGoal[]) => Math.round(goals.reduce((a, g) => {
  if (g.type === 'target') return a + ((g.target || 0) * g.min) / ((g.months || 3) * 4.33);
  return a + g.count * (g.per === 'day' ? 7 : 1) * g.min;
}, 0));
