import { FlatList, KeyboardAvoidingView, View } from 'react-native';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { pl } from '@/copy/pl';
import { carDisplayName } from '@/domain/carName';
import { useGarage } from '@/state/GarageProvider';
import { space } from '@/theme/layout';
import { ChatComposer } from './ChatComposer';
import { MessageBubble } from './MessageBubble';
import { useChat } from './useChat';

export interface ChatScreenProps {
  onBack: () => void;
}

export function ChatScreen({ onBack }: ChatScreenProps) {
  const { car } = useGarage();
  const { items, liveIds, send } = useChat();

  return (
    <Screen>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] }}>
          <IconButton icon="arrow-left" onPress={onBack} accessibilityLabel={pl.chat.back} />
          <View style={{ flex: 1 }}>
            <Text variant="heading" numberOfLines={1} accessibilityRole="header">{pl.chat.title}</Text>
            <Text variant="caption" tone="secondary" numberOfLines={1}>{carDisplayName(car)}</Text>
          </View>
        </View>
        <FlatList
          inverted
          data={items}
          keyExtractor={(entry) => entry.id}
          renderItem={({ item }) => <MessageBubble entry={item} animate={liveIds.has(item.id)} />}
          ItemSeparatorComponent={() => <View style={{ height: space[2] }} />}
          contentContainerStyle={{ paddingVertical: space[3] }}
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          accessibilityLabel={pl.chat.listA11y}
          showsVerticalScrollIndicator={false}
        />
        <ChatComposer onSend={send} />
      </KeyboardAvoidingView>
    </Screen>
  );
}
