import { formatKm, formatPct, formatRemaining, pl } from '@/copy/pl';
import type { AdvisorContent, ChatEntry, ChatPartFacts, CustomerContent } from '@/domain/chat';

function partStatus(facts: ChatPartFacts): string {
  const status = pl.chat.status(facts.partName, formatPct(facts.wearRatio), pl.chat.verdict[facts.severity]);
  return `${status} ${formatRemaining(facts.remaining)}.`;
}

function lifespanSpan(km: number | null, months: number | null): string {
  if (km !== null && months !== null) return pl.chat.lifespanBoth(formatKm(km), months);
  if (km !== null) return pl.chat.lifespanKm(formatKm(km));
  return pl.chat.lifespanMonths(months ?? 0);
}

function advisorText(content: AdvisorContent): string {
  switch (content.kind) {
    case 'greeting': return pl.chat.greeting(content.carName);
    case 'mostUrgent': return `${pl.chat.mostUrgentLead}. ${partStatus(content)}`;
    case 'partStatus': return partStatus(content);
    case 'lifespan': return pl.chat.lifespan(content.partName, lifespanSpan(content.lifespanKm, content.lifespanMonths));
    case 'comingSoon': return pl.chat.comingSoon;
  }
}

function customerText(content: CustomerContent): string {
  switch (content.kind) {
    case 'askUrgent': return pl.chat.askUrgent;
    case 'askLifespan': return pl.chat.askLifespan(content.partName);
    case 'askNext': return pl.chat.askNext;
    case 'text': return content.text;
  }
}

export function entryText(entry: ChatEntry): string {
  return entry.author === 'advisor' ? advisorText(entry.content) : customerText(entry.content);
}
