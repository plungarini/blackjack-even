import { StrategyEntry, StrategyVs } from './strategy';

export interface FeedbackStat {
  correct: number;
  incorrect: number;
}

export type StatsMap = Record<string, FeedbackStat>;

export function makeStatKey(entry: StrategyEntry, vs: StrategyVs): string {
  return `${entry}_${vs}`;
}

export function upsertStat(stats: StatsMap, entry: StrategyEntry, vs: StrategyVs, correct: boolean): StatsMap {
  const key = makeStatKey(entry, vs);
  const existing = stats[key] ?? { correct: 0, incorrect: 0 };
  return {
    ...stats,
    [key]: {
      correct: existing.correct + (correct ? 1 : 0),
      incorrect: existing.incorrect + (correct ? 0 : 1),
    },
  };
}

export function accuracy(stat: FeedbackStat): number {
  const total = stat.correct + stat.incorrect;
  return total === 0 ? 1 : stat.correct / total;
}

export function totalHands(stats: StatsMap): number {
  return Object.values(stats).reduce((sum, s) => sum + s.correct + s.incorrect, 0);
}

/** Overall accuracy (0-1) across every trained combo; 1 when nothing has been trained. */
export function overallAccuracy(stats: StatsMap): number {
  const hands = totalHands(stats);
  if (hands === 0) return 1;
  return Object.values(stats).reduce((sum, s) => sum + s.correct, 0) / hands;
}
