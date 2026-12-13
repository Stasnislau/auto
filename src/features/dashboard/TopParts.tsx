import { View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, FadeOut, LinearTransition, useReducedMotion } from 'react-native-reanimated';
import { pl } from '@/copy/pl';
import { SectionHeader } from '@/components/SectionHeader';
import { PartRow } from '@/features/parts-ui/PartRow';
import { usePartSheet } from '@/features/part-sheet/PartSheetProvider';
import { space } from '@/theme/layout';
import { spring } from '@/theme/motion';
import { useGarage } from '@/state/GarageProvider';

const TOP_COUNT = 3;
const FADE_IN_MS = 220;
const FADE_OUT_MS = 150;

const reorder = LinearTransition.springify()
  .mass(spring.layout.mass)
  .stiffness(spring.layout.stiffness)
  .damping(spring.layout.damping);

export function TopParts() {
  const { parts, state, dispatch } = useGarage();
  const { open } = usePartSheet();
  const router = useRouter();
  const reduced = useReducedMotion();

  const showAll = () => {
    dispatch({ type: 'setInspectMode', mode: 'list' });
    router.push('/inspect');
  };

  return (
    <View style={{ gap: space[3] }}>
      <SectionHeader title={pl.dashboard.topTitle} action={{ label: pl.dashboard.topAll, onPress: showAll, tone: 'neutral' }} />
      <View>
        {parts.slice(0, TOP_COUNT).map((part) => (
          <Animated.View
            key={part.installed.id}
            layout={reduced ? undefined : reorder}
            entering={reduced ? undefined : FadeIn.duration(FADE_IN_MS)}
            exiting={reduced ? undefined : FadeOut.duration(FADE_OUT_MS)}
          >
            <PartRow part={part} selected={state.selectedPartId === part.installed.id} onPress={open} />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}
