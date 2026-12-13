import { View } from 'react-native';
import { Appear } from '@/components/Appear';
import { Text } from '@/components/Text';
import { pl } from '@/copy/pl';
import type { ChatEntry } from '@/domain/chat';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { entryText } from './chatText';

const MAX_WIDTH = '82%';
const BORDER = 1;
const ENTRY_DISTANCE = space[2];

export interface MessageBubbleProps {
  entry: ChatEntry;
  animate: boolean;
}

export function MessageBubble({ entry, animate }: MessageBubbleProps) {
  const mine = entry.author === 'customer';
  const text = entryText(entry);
  const bubble = (
    <View
      accessible
      accessibilityLabel={pl.chat.messageA11y(mine ? pl.chat.whoYou : pl.chat.whoAdvisor, text, entry.time)}
      style={{
        maxWidth: MAX_WIDTH,
        alignSelf: mine ? 'flex-end' : 'flex-start',
        paddingHorizontal: space[4],
        paddingVertical: space[3],
        gap: space[1],
        borderRadius: radius.xl,
        borderBottomRightRadius: mine ? radius.xs : radius.xl,
        borderBottomLeftRadius: mine ? radius.xl : radius.xs,
        borderWidth: mine ? BORDER : 0,
        borderColor: colors.brandPrimaryBorder,
        backgroundColor: mine ? colors.brandPrimaryTint : colors.surface,
      }}
    >
      <Text variant="body">{text}</Text>
      <Text variant="caption" tone="muted" style={{ alignSelf: 'flex-end' }}>{entry.time}</Text>
    </View>
  );
  if (!animate) return bubble;
  return (
    <Appear index={0} baseDelay={0} distance={ENTRY_DISTANCE} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: MAX_WIDTH }}>
      {bubble}
    </Appear>
  );
}
