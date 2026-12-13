import { layoutZone, partSize } from '../bayLayout';

describe('layoutZone', () => {
  it('keeps parts of one zone apart: no two footprints overlap, whatever the sizes', () => {
    const sizes = [0.2, 0.05, 0.39, 0.1];
    const positions = layoutZone([0.1, 0.7, 0.9], sizes, 2.8);
    for (let i = 1; i < positions.length; i++) {
      const centreDistance = Math.abs(positions[i][2] - positions[i - 1][2]);
      expect(centreDistance).toBeGreaterThan((sizes[i] + sizes[i - 1]) / 2);
    }
  });

  it('starts at the anchor and keeps the other axes', () => {
    const [first, second] = layoutZone([0.1, 0.7, 0.9], [0.2, 0.2], 2.8);
    expect(first).toEqual([0.1, 0.7, 0.9]);
    expect(second[0]).toBe(0.1);
    expect(second[1]).toBe(0.7);
    expect(second[2]).toBeLessThan(0.9);
  });
});

describe('partSize', () => {
  it('scales with the model: the same part is twice as big in a model twice as long', () => {
    expect(partSize('battery-12v', 5.6)).toBeCloseTo(2 * partSize('battery-12v', 2.8));
  });

  it('is zero for a part with no known size, so it is not drawn', () => {
    expect(partSize('no-such-part', 2.8)).toBe(0);
  });
});
