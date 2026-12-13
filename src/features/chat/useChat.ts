import { useEffect, useMemo, useRef, useState } from 'react';
import { autoReply, buildChatHistory, customerMessage, normalizeDraft, type ChatEntry } from '@/domain/chat';
import { useGarage } from '@/state/GarageProvider';

const REPLY_DELAY_MS = 900;

function clockTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export interface ChatMessages {
  /** Newest first, ready for an inverted list. */
  items: ChatEntry[];
  /** Ids of messages sent in this session; these play the entry animation. */
  liveIds: ReadonlySet<string>;
  send: (draft: string) => boolean;
}

/** Seeded history for the current car plus the messages sent in this session. Memory only. */
export function useChat(): ChatMessages {
  const { car, parts } = useGarage();
  const history = useMemo(() => buildChatHistory(car, parts), [car, parts]);
  const [sent, setSent] = useState<ChatEntry[]>([]);
  const counter = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const send = (draft: string): boolean => {
    const text = normalizeDraft(draft);
    if (text === null) return false;
    counter.current += 1;
    const n = counter.current;
    setSent((list) => [...list, customerMessage(`u${n}`, clockTime(), text)]);
    timers.current.push(
      setTimeout(() => setSent((list) => [...list, autoReply(`a${n}`, clockTime())]), REPLY_DELAY_MS),
    );
    return true;
  };

  const items = useMemo(() => [...history, ...sent].reverse(), [history, sent]);
  const liveIds = useMemo(() => new Set(sent.map((entry) => entry.id)), [sent]);
  return { items, liveIds, send };
}
