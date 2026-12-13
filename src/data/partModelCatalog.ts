import catalogue from './part-models-catalog.json';

const MODELS: Record<string, string[]> = catalogue;

/** Known aftermarket models for a part type; empty for an unknown partKey. */
export function modelsFor(partKey: string): string[] {
  return MODELS[partKey] ?? [];
}
