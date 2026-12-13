import { filterOptions, normalizeQuery } from '../dropdownSearch';

const OPTIONS = [
  { value: 'a', label: 'Škoda Octavia', sublabel: '2.0 TDI' },
  { value: 'b', label: 'Łada Niva', sublabel: '1.7' },
  { value: 'c', label: 'Toyota C-HR', sublabel: 'Hybrid' },
];

describe('filterOptions', () => {
  it('matches Polish diacritics typed without them (catches: NFD strip dropped, ł not folded)', () => {
    expect(filterOptions(OPTIONS, 'lada').map((o) => o.value)).toEqual(['b']);
    expect(filterOptions(OPTIONS, 'skoda').map((o) => o.value)).toEqual(['a']);
  });

  it('is case-insensitive and searches the sublabel (catches: sublabel ignored)', () => {
    expect(filterOptions(OPTIONS, 'HYBRID').map((o) => o.value)).toEqual(['c']);
  });

  it('returns every option for a blank query and none for no match (catches: blank filtering everything)', () => {
    expect(filterOptions(OPTIONS, '   ')).toHaveLength(3);
    expect(filterOptions(OPTIONS, 'zzz')).toEqual([]);
  });

  it('requires all words to match, in any order (catches: only first word used)', () => {
    expect(filterOptions(OPTIONS, 'tdi octavia').map((o) => o.value)).toEqual(['a']);
    expect(filterOptions(OPTIONS, 'octavia hybrid')).toEqual([]);
  });
});

describe('normalizeQuery', () => {
  it('folds case, diacritics and ł', () => {
    expect(normalizeQuery('  ŁÓDŹ ')).toBe('lodz');
  });
});
