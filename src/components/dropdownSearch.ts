interface Searchable {
  label: string;
  sublabel?: string;
}

/** Lowercase, strip combining marks, fold ł (it has no decomposition). */
export function normalizeQuery(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/gi, 'l').toLowerCase().trim();
}

/** Every whitespace-separated word of the query must appear in label or sublabel. */
export function filterOptions<O extends Searchable>(options: readonly O[], query: string): readonly O[] {
  const words = normalizeQuery(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return options;
  return options.filter((option) => {
    const haystack = normalizeQuery(`${option.label} ${option.sublabel ?? ''}`);
    return words.every((word) => haystack.includes(word));
  });
}
