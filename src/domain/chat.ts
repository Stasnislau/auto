import { carDisplayName } from './carName';
import { sortByUrgency } from './ranking';
import { remaining, type Remaining } from './remaining';
import type { Car, EvaluatedPart, PartState } from './types';

export interface ChatPartFacts {
  partName: string;
  severity: PartState;
  wearRatio: number;
  remaining: Remaining;
}

export type AdvisorContent =
  | { kind: 'greeting'; carName: string }
  | ({ kind: 'mostUrgent' } & ChatPartFacts)
  | ({ kind: 'partStatus' } & ChatPartFacts)
  | { kind: 'lifespan'; partName: string; lifespanKm: number | null; lifespanMonths: number | null }
  | { kind: 'comingSoon' };

export type CustomerContent =
  | { kind: 'askUrgent' }
  | { kind: 'askLifespan'; partName: string }
  | { kind: 'askNext' }
  | { kind: 'text'; text: string };

export type ChatEntry =
  | { id: string; author: 'advisor'; time: string; content: AdvisorContent }
  | { id: string; author: 'customer'; time: string; content: CustomerContent };

function facts(part: EvaluatedPart): ChatPartFacts {
  return {
    partName: part.spec.categoryPl,
    severity: part.state,
    wearRatio: part.wear.ratio,
    remaining: remaining(part),
  };
}

/** Seeded conversation for one car, oldest first. Every advisor number comes from the evaluated parts. */
export function buildChatHistory(car: Car, parts: readonly EvaluatedPart[]): ChatEntry[] {
  const history: ChatEntry[] = [
    { id: 'h1', author: 'advisor', time: '09:02', content: { kind: 'greeting', carName: carDisplayName(car) } },
  ];
  const [first, second] = sortByUrgency(parts);
  if (!first) return history;

  history.push(
    { id: 'h2', author: 'customer', time: '09:05', content: { kind: 'askUrgent' } },
    { id: 'h3', author: 'advisor', time: '09:07', content: { kind: 'mostUrgent', ...facts(first) } },
    { id: 'h4', author: 'customer', time: '09:10', content: { kind: 'askLifespan', partName: first.spec.categoryPl } },
    {
      id: 'h5',
      author: 'advisor',
      time: '09:12',
      content: {
        kind: 'lifespan',
        partName: first.spec.categoryPl,
        lifespanKm: first.spec.lifespan.km,
        lifespanMonths: first.spec.lifespan.months,
      },
    },
  );
  if (second) {
    history.push(
      { id: 'h6', author: 'customer', time: '09:15', content: { kind: 'askNext' } },
      { id: 'h7', author: 'advisor', time: '09:17', content: { kind: 'partStatus', ...facts(second) } },
    );
  }
  return history;
}

export function customerMessage(id: string, time: string, text: string): ChatEntry {
  return { id, author: 'customer', time, content: { kind: 'text', text } };
}

export function autoReply(id: string, time: string): ChatEntry {
  return { id, author: 'advisor', time, content: { kind: 'comingSoon' } };
}

/** Trimmed text to send, or null when there is nothing to send. */
export function normalizeDraft(draft: string): string | null {
  const text = draft.trim();
  return text.length > 0 ? text : null;
}
