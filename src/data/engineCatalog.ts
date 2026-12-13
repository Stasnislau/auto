const ENGINES: Record<string, string[]> = {
  'Volkswagen Golf': ['1.0 TSI', '1.4 TSI', '1.6 TDI', '2.0 TDI', '2.0 TSI GTI'],
  'Skoda Octavia': ['1.0 TSI', '1.4 TSI', '1.6 TDI', '2.0 TDI', '1.8 TSI'],
  'Toyota C-HR': ['1.2 Turbo', '1.8 Hybrid', '2.0 Hybrid'],
};

/** Known engines for a make and model, with the car's current engine kept in the list. */
export function enginesFor(make: string, model: string, current: string): string[] {
  const known = ENGINES[`${make} ${model}`] ?? [];
  return known.includes(current) ? known : [current, ...known];
}
