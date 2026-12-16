export function calculerNoteSur20(score: number, total: number): number {
  return total > 0 ? Math.round((score / total) * 2000) / 100 : 0;
}
