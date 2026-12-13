import type { Criticality, EvaluatedPart, HealthSummary, NextAction, PartState } from './types';

export const STATE_RANK: Record<PartState, number> = { urgent: 4, replace: 3, dueSoon: 2, ok: 1, new: 0 };

const CRITICALITY_RANK: Record<Criticality, number> = { critical: 2, important: 1, comfort: 0 };

function compareUrgency(a: EvaluatedPart, b: EvaluatedPart): number {
  return (
    STATE_RANK[b.state] - STATE_RANK[a.state] ||
    CRITICALITY_RANK[b.spec.criticality] - CRITICALITY_RANK[a.spec.criticality] ||
    b.wear.ratio - a.wear.ratio ||
    (a.spec.partKey < b.spec.partKey ? -1 : a.spec.partKey > b.spec.partKey ? 1 : 0)
  );
}

export function sortByUrgency(parts: readonly EvaluatedPart[]): EvaluatedPart[] {
  return [...parts].sort(compareUrgency);
}

export type AttentionPart = EvaluatedPart & { state: Extract<NextAction, { part: EvaluatedPart }>['kind'] };

function needsAttention(part: EvaluatedPart): part is AttentionPart {
  return part.state === 'urgent' || part.state === 'replace' || part.state === 'dueSoon';
}

export function attentionParts(parts: readonly EvaluatedPart[]): AttentionPart[] {
  return sortByUrgency(parts).filter(needsAttention);
}

export function pickNextAction(parts: readonly EvaluatedPart[]): NextAction {
  const top = sortByUrgency(parts)[0];
  if (top && needsAttention(top)) {
    return { kind: top.state, part: top };
  }
  let closest: EvaluatedPart | null = null;
  for (const part of parts) {
    if (!closest || part.wear.ratio > closest.wear.ratio) closest = part;
  }
  return { kind: 'healthy', part: closest };
}

export function summarizeHealth(parts: readonly EvaluatedPart[]): HealthSummary {
  const counts: Record<PartState, number> = { new: 0, ok: 0, dueSoon: 0, replace: 0, urgent: 0 };
  for (const part of parts) counts[part.state] += 1;
  const overall = counts.urgent > 0 ? 'critical' : counts.replace + counts.dueSoon > 0 ? 'attention' : 'healthy';
  return { overall, counts, total: parts.length };
}
