import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { pl } from '@/copy/pl';
import { normalizeDraft } from '@/domain/chat';
import { colors } from '@/theme/colors';
import { radius, space } from '@/theme/layout';
import { type } from '@/theme/typography';

const INPUT_MIN_HEIGHT = 44;
const INPUT_MAX_HEIGHT = 120;
const BORDER = 1;
const INPUT_PADDING_V = (INPUT_MIN_HEIGHT - type.body.lineHeight - 2 * BORDER) / 2;

export interface ChatComposerProps {
  /** Returns true when the draft was accepted, and the field is cleared. */
  onSend: (draft: string) => boolean;
}

export function ChatComposer({ onSend }: ChatComposerProps) {
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const canSend = normalizeDraft(draft) !== null;

  const submit = () => {
    if (onSend(draft)) setDraft('');
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space[2], paddingTop: space[2] }}>
      <TextInput
        value={draft}
        onChangeText={setDraft}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={pl.chat.inputPlaceholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={pl.chat.inputLabel}
        multiline
        style={{
          flex: 1,
          minHeight: INPUT_MIN_HEIGHT,
          maxHeight: INPUT_MAX_HEIGHT,
          paddingHorizontal: space[4],
          paddingVertical: INPUT_PADDING_V,
          borderRadius: radius.xl,
          borderWidth: BORDER,
          borderColor: focused ? colors.brandPrimary : colors.borderStrong,
          backgroundColor: colors.surfaceRaised,
          color: colors.textPrimary,
          ...type.body,
        }}
      />
      <IconButton icon="send" variant="primary" disabled={!canSend} onPress={submit} accessibilityLabel={pl.chat.send} />
    </View>
  );
}
