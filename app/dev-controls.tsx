import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Dropdown } from '@/components/Dropdown';
import { Screen } from '@/components/Screen';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Text } from '@/components/Text';
import { formatKm, pl } from '@/copy/pl';
import { space } from '@/theme/layout';

type CarId = 'octavia' | 'golf' | 'chr';
type Forecast = '0' | '5' | '10' | '20';
type Mode = '3d' | 'list';

const CARS: { value: CarId; label: string; sublabel: string }[] = [
  { value: 'octavia', label: 'Skoda Octavia III', sublabel: `2.0 TDI · ${formatKm(218400)}` },
  { value: 'golf', label: 'Volkswagen Golf VII', sublabel: `1.4 TSI · ${formatKm(142000)}` },
  { value: 'chr', label: 'Toyota C-HR', sublabel: `1.8 Hybrid · ${formatKm(61500)}` },
];

const MAKES = ['Skoda', 'Volkswagen', 'Toyota', 'Łada', 'Škoda', 'Opel', 'Ford', 'Renault', 'Peugeot', 'Fiat'];
const MODELS = ['Octavia', 'Golf', 'C-HR', 'Niva', 'Astra', 'Focus', 'Clio', 'Partner', 'Panda', 'Corolla'];

function dummyCars(count: number): { value: string; label: string; sublabel: string }[] {
  return Array.from({ length: count }, (_, i) => ({
    value: `car-${i}`,
    label: `${MAKES[i % MAKES.length]} ${MODELS[(i * 3) % MODELS.length]} #${i + 1}`,
    sublabel: `${1.0 + (i % 12) / 5} TDI · ${formatKm(20000 + i * 937)}`,
  }));
}

const FORECAST_VALUES: Forecast[] = ['0', '5', '10', '20'];

/** Dev-only check of Dropdown and SegmentedControl; deleted in wave 4. */
export default function DevControls() {
  const [car, setCar] = useState<CarId>('octavia');
  const manyCars = useMemo(() => dummyCars(300), []);
  const [manyCar, setManyCar] = useState('car-120');
  const [forecast, setForecast] = useState<Forecast>('0');
  const [mode, setMode] = useState<Mode>('3d');

  return (
    <Screen scroll contentStyle={{ gap: space[6], paddingVertical: space[6] }}>
      <View style={{ gap: space[2] }}>
        <Text variant="overline" tone="secondary">{pl.dashboard.carOverline}</Text>
        <Dropdown value={car} options={CARS} onChange={setCar} accessibilityLabel={pl.dashboard.carPickerA11y} />
      </View>
      <View style={{ gap: space[2] }}>
        <Text variant="overline" tone="secondary">300 aut</Text>
        <Dropdown value={manyCar} options={manyCars} onChange={setManyCar} accessibilityLabel={pl.dashboard.carPickerA11y} />
      </View>
      <View style={{ gap: space[2] }}>
        <Text variant="heading">{pl.dashboard.forecastTitle}</Text>
        <SegmentedControl
          value={forecast}
          onChange={setForecast}
          accessibilityLabel={pl.dashboard.forecastA11y}
          segments={FORECAST_VALUES.map((v, i) => ({ value: v, label: pl.dashboard.forecastSegments[i] }))}
        />
      </View>
      <View style={{ gap: space[2] }}>
        <Text variant="heading">{pl.inspect.title}</Text>
        <SegmentedControl
          value={mode}
          onChange={setMode}
          accessibilityLabel={pl.inspect.modeA11y}
          segments={[
            { value: '3d', label: pl.inspect.modes['3d'] },
            { value: 'list', label: pl.inspect.modes.list },
          ]}
        />
      </View>
    </Screen>
  );
}
