import { ScrollView, View } from 'react-native';
import { Appear } from '@/components/Appear';
import type { EvaluatedPart } from '@/domain/types';
import { PartRow } from '@/features/parts-ui/PartRow';
import { space } from '@/theme/layout';
import { stagger } from '@/theme/motion';

const MAX_STAGGERED = 10;

export interface PartsListProps {
  parts: readonly EvaluatedPart[];
  selectedPartId: string | null;
  onPress: (partId: string) => void;
}

/** Every part, in the order given (urgency-sorted by useGarage), one PartRow each. */
export function PartsList({ parts, selectedPartId, onPress }: PartsListProps) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: space[4] }}>
      {parts.map((part, index) => (
        <Appear
          key={part.installed.id}
          index={index < MAX_STAGGERED ? index : 0}
          baseDelay={index < MAX_STAGGERED ? stagger.listBase : 0}
          stepDelay={stagger.listStep}
        >
          <View style={{ marginBottom: space[2] }}>
            <PartRow part={part} selected={part.installed.id === selectedPartId} onPress={onPress} />
          </View>
        </Appear>
      ))}
    </ScrollView>
  );
}
