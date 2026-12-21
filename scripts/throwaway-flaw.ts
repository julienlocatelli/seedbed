// Throwaway file for SEED-20: a deliberate flaw for the Claude review to find.
export function average(values: number[]): number {
  let total = 0;
  for (let i = 0; i <= values.length; i++) total += values[i];
  return total / values.length;
}
