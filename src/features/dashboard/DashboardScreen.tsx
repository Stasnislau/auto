import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { pl } from '@/copy/pl';
import { Appear } from '@/components/Appear';
import { ListRow } from '@/components/ListRow';
import { Screen } from '@/components/Screen';
import { colors } from '@/theme/colors';
import { space } from '@/theme/layout';
import { stagger } from '@/theme/motion';
import { useGarage } from '@/state/GarageProvider';
import { DashboardHeader } from './DashboardHeader';
import { EdgeSwipes } from './EdgeSwipes';
import { HealthSummary } from './HealthSummary';
import { NextActionCard } from './NextActionCard';
import { TopParts } from './TopParts';

const ICON_COLUMN = 32;
const ENTRY_ICON = 24;
const CHEVRON = 20;

function InspectEntry() {
  const router = useRouter();
  return (
    <ListRow
      variant="flat"
      title={pl.dashboard.inspectTitle}
      onPress={() => router.push('/inspect')}
      accessibilityLabel={pl.dashboard.inspectTitle}
      leading={
        <View style={{ width: ICON_COLUMN, alignItems: 'center' }}>
          <MaterialCommunityIcons name="car-search" size={ENTRY_ICON} color={colors.textSecondary} />
        </View>
      }
      trailing={<Feather name="chevron-right" size={CHEVRON} color={colors.textMuted} />}
    />
  );
}

export function DashboardScreen() {
  const { state } = useGarage();

  const sections = [
    <View key="hero" style={{ gap: space[3] }}>
      <HealthSummary />
      <NextActionCard />
    </View>,
    <InspectEntry key="inspect" />,
    <TopParts key="top" />,
  ];

  return (
    <>
    <Screen contentStyle={{ gap: space[4] }}>
      <Appear index={0} baseDelay={stagger.listBase} stepDelay={stagger.listStep}>
        <DashboardHeader />
      </Appear>
      <View key={state.carId} style={{ flex: 1, gap: space[5] }}>
        {sections.map((section, index) => (
          <Appear key={section.key} index={index + 1} baseDelay={stagger.listBase} stepDelay={stagger.listStep}>
            {section}
          </Appear>
        ))}
      </View>
    </Screen>
    <EdgeSwipes />
    </>
  );
}
