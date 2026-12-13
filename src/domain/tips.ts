import type { PartZone, Tip } from './types';

export function tipsForZone(tips: readonly Tip[], zone: PartZone): Tip[] {
  return tips.filter((tip) => tip.zone === null || tip.zone === zone);
}

export function randomTip(pool: readonly Tip[], previousId: string | null, random: () => number = Math.random): Tip {
  if (pool.length === 0) throw new Error('Tip pool is empty');
  if (pool.length === 1) return pool[0];
  const filtered = pool.filter((tip) => tip.id !== previousId);
  const candidates = filtered.length > 0 ? filtered : pool;
  const draw = Math.floor(random() * candidates.length);
  const index = Number.isFinite(draw) ? Math.min(Math.max(draw, 0), candidates.length - 1) : 0;
  return candidates[index];
}
