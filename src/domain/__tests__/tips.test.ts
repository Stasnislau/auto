import { randomTip, tipsForZone } from '../tips';
import type { Tip } from '../types';

const tip = (id: string, zone: Tip['zone']): Tip => ({ id, textPl: id, zone });

describe('randomTip', () => {
  const pool = [tip('a', null), tip('b', 'brakes'), tip('c', 'brakes')];

  it('never repeats the previous tip, even at the edges of random()', () => {
    // Catches: repeat on next open; index overflow at random() near 1.
    const randoms = [0, 0.25, 0.5, 0.75, 0.999999];
    for (const previous of ['a', 'b', 'c']) {
      for (let i = 0; i < 200; i += 1) {
        const r = randoms[i % randoms.length];
        expect(randomTip(pool, previous, () => r).id).not.toBe(previous);
      }
    }
  });

  it('reaches every other tip across the random range', () => {
    // Catches: a filter that collapses the choice to one tip.
    const seen = new Set([0, 0.3, 0.6, 0.99].map((r) => randomTip(pool, 'a', () => r).id));
    expect(seen).toEqual(new Set(['b', 'c']));
  });

  it('draws from the whole pool when there is no previous tip', () => {
    // Catches: first open never showing the last tip.
    const seen = new Set([0, 0.4, 0.7, 0.99].map((r) => randomTip(pool, null, () => r).id));
    expect(seen).toEqual(new Set(['a', 'b', 'c']));
  });

  it('returns the only tip of a one-tip pool even if it is the previous one', () => {
    // Catches: infinite loop or undefined tip.
    expect(randomTip([tip('only', null)], 'only').id).toBe('only');
  });

  it('still returns a tip when every candidate shares the previous id', () => {
    // Catches: undefined tip when two tips have the same id as the previous one.
    const dup = [tip('x', null), tip('x', 'brakes')];
    expect(randomTip(dup, 'x', () => 0.5).id).toBe('x');
  });

  it('returns a tip from the pool when random() gives NaN', () => {
    // Catches: undefined tip from a NaN index.
    expect(pool.map((t) => t.id)).toContain(randomTip(pool, null, () => NaN).id);
  });

  it('throws on an empty pool', () => {
    // Catches: undefined tip handed to the sheet.
    expect(() => randomTip([], null)).toThrow();
  });
});

describe('tipsForZone', () => {
  it('keeps generic and same-zone tips and drops other zones', () => {
    // Catches: a brake tip shown on the battery.
    const all = [tip('g', null), tip('brake', 'brakes'), tip('bat', 'battery')];
    expect(tipsForZone(all, 'battery').map((t) => t.id)).toEqual(['g', 'bat']);
  });
});
