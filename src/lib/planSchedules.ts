export const DEFAULT_WEEKDAYS_BY_FREQUENCY: Record<number, number[]> = {
  1: [1],
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 6],
  5: [1, 2, 4, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
  7: [1, 2, 3, 4, 5, 6, 7],
};

export function defaultWeekdaysFor(count: number): number[] {
  const n = Math.max(1, Math.min(7, count));
  return DEFAULT_WEEKDAYS_BY_FREQUENCY[n] ?? [1, 2, 4, 6];
}
