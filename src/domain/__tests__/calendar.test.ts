import { daysInMonth, monthGrid, parseDisplayDate, shiftMonth } from '../calendar';

describe('monthGrid', () => {
  it('starts weeks on Monday and pads with neighbouring days', () => {
    const grid = monthGrid(2026, 11);   // 1 Dec 2026 is a Tuesday
    expect(grid[0][0]).toMatchObject({ iso: '2026-11-30', inMonth: false });
    expect(grid[0][1]).toMatchObject({ iso: '2026-12-01', inMonth: true });
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(grid.flat().filter((d) => d.inMonth)).toHaveLength(31);
  });

  it('handles leap Februaries, including century rules', () => {
    expect(daysInMonth(2024, 1)).toBe(29);
    expect(daysInMonth(1900, 1)).toBe(28);
    expect(daysInMonth(2000, 1)).toBe(29);
    expect(monthGrid(2024, 1).flat().filter((d) => d.inMonth)).toHaveLength(29);
  });

  it('disables days outside min and max and marks today', () => {
    const grid = monthGrid(2026, 11, { min: '2026-12-02', max: '2026-12-13', today: '2026-12-13' }).flat();
    const byIso = (iso: string) => grid.find((d) => d.iso === iso);
    expect(byIso('2026-12-01')?.disabled).toBe(true);
    expect(byIso('2026-12-02')?.disabled).toBe(false);
    expect(byIso('2026-12-13')).toMatchObject({ disabled: false, today: true });
    expect(byIso('2026-12-14')?.disabled).toBe(true);
  });
});

describe('parseDisplayDate', () => {
  it('accepts real dates and rejects impossible ones', () => {
    expect(parseDisplayDate('29.02.2024')).toBe('2024-02-29');
    expect(parseDisplayDate('29.02.2023')).toBeNull();
    expect(parseDisplayDate('1.3.2020')).toBe('2020-03-01');
    expect(parseDisplayDate('abc')).toBeNull();
  });
});

describe('shiftMonth', () => {
  it('rolls the year in both directions', () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
  });
});
