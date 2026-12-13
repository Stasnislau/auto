import { highlightAlpha, wrapAngle, zoneFacing } from '../visibility';

const centre = [0, 0, 0] as const;
const camera = [0, 1] as const; // camera in front of the car (+z)
const front = [0, 0.76, 0.95] as const;
const side = [0.7, 0.5, 0] as const;

describe('zoneFacing / highlightAlpha', () => {
  it('shows a front zone at yaw 0 and hides it once the car has turned around', () => {
    expect(highlightAlpha(zoneFacing(front, centre, 0, camera))).toBe(1);
    expect(highlightAlpha(zoneFacing(front, centre, Math.PI, camera))).toBe(0);
  });

  it('flips a side zone at a quarter turn: seen on one side, hidden on the other', () => {
    const seen = highlightAlpha(zoneFacing(side, centre, -Math.PI / 2, camera));
    const hidden = highlightAlpha(zoneFacing(side, centre, Math.PI / 2, camera));
    expect(seen).toBe(1);
    expect(hidden).toBe(0);
  });

  it('fades smoothly while the car turns instead of switching on and off', () => {
    const alphas = [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.8].map((yaw) => highlightAlpha(zoneFacing(front, centre, yaw, camera)));
    const strictlyBetween = alphas.filter((a) => a > 0 && a < 1);
    expect(strictlyBetween.length).toBeGreaterThan(0);
    alphas.slice(1).forEach((a, i) => expect(a).toBeLessThanOrEqual(alphas[i]));
  });

  it('gives the same answer after a full extra turn', () => {
    expect(zoneFacing(front, centre, 0.7 + 2 * Math.PI, camera)).toBeCloseTo(zoneFacing(front, centre, 0.7, camera));
  });
});

describe('wrapAngle', () => {
  it('brings any number of turns back into (-PI, PI] without changing the direction', () => {
    const wrapped = wrapAngle(5 * Math.PI + 0.3);
    expect(wrapped).toBeGreaterThan(-Math.PI);
    expect(wrapped).toBeLessThanOrEqual(Math.PI);
    expect(Math.cos(wrapped)).toBeCloseTo(Math.cos(5 * Math.PI + 0.3));
    expect(Math.sin(wrapped)).toBeCloseTo(Math.sin(5 * Math.PI + 0.3));
  });
});
