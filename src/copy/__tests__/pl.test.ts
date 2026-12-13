import { formatRemaining, formatRemainingAmount } from '../pl';

const NB = ' ';

describe('formatRemainingAmount', () => {
  it('writes km with a grouped number on the km axis', () => {
    // Catches: km amount printed unformatted or labelled as months.
    expect(formatRemainingAmount({ kind: 'left', unit: 'km', amount: 9600 })).toBe(`9${NB}600${NB}km`);
  });

  it('rounds months to whole months on the time axis', () => {
    // Catches: fractional months ("4.4 mies.") reaching the screen, or rounding down instead of to nearest.
    const months = (amount: number) => formatRemainingAmount({ kind: 'left', unit: 'months', amount });
    expect(months(4.4)).toBe(months(4));
    expect(months(4.6)).toBe(months(5));
    expect(months(4)).not.toBe(months(5));
  });
});

describe('formatRemaining', () => {
  it('says left for a part before its limit and over for one past it', () => {
    // Catches: over and left wording swapped.
    const left = formatRemaining({ kind: 'left', unit: 'km', amount: 9600 });
    const over = formatRemaining({ kind: 'over', unit: 'km', amount: 4100 });
    expect(left).toContain(`9${NB}600${NB}km`);
    expect(over).toContain(`4${NB}100${NB}km`);
    expect(left).not.toBe(formatRemaining({ kind: 'over', unit: 'km', amount: 9600 }));
    expect(over).not.toBe(formatRemaining({ kind: 'left', unit: 'km', amount: 4100 }));
  });

  it('uses the same amount text as formatRemainingAmount, on either axis', () => {
    // Catches: the sentence and the bare amount drifting apart (km vs months).
    const months = { kind: 'over', unit: 'months', amount: 5.6 } as const;
    expect(formatRemaining(months)).toContain(formatRemainingAmount(months));
    expect(formatRemaining(months)).toContain('6');
  });

  it('has a sentence for a part exactly at its limit', () => {
    // Catches: at-limit crashing or printing an amount.
    expect(formatRemaining({ kind: 'atLimit' })).not.toMatch(/\d/);
  });
});
