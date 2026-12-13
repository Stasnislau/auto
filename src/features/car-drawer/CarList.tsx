import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { ListRow } from '@/components/ListRow';
import { formatKm, pl } from '@/copy/pl';
import { carDisplayName, carSubtitle } from '@/domain/carName';
import { DEMO_TODAY } from '@/domain/dates';
import { evaluateCar } from '@/domain/evaluate';
import { pickNextAction } from '@/domain/ranking';
import { haptics } from '@/lib/haptics';
import { useGarage } from '@/state/GarageProvider';

const WARNING_DELAY_MS = 250;

/** Plain list of every car; tapping a row switches the selected car. */
export function CarList() {
  const { state, dispatch, garage } = useGarage();
  const warningTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (warningTimer.current) clearTimeout(warningTimer.current);
  }, []);

  const onSelect = (carId: string) => {
    if (carId === state.carId) return;
    dispatch({ type: 'selectCar', carId });
    const car = garage.cars.find((candidate) => candidate.id === carId);
    if (!car) return;
    const next = pickNextAction(evaluateCar(garage, carId, car.mileageKm, DEMO_TODAY));
    if (next.kind !== 'urgent') return;
    if (warningTimer.current) clearTimeout(warningTimer.current);
    warningTimer.current = setTimeout(haptics.warning, WARNING_DELAY_MS);
  };

  return (
    <View accessibilityLabel={pl.drawer.listA11y}>
      {garage.cars.map((car) => (
        <ListRow
          key={car.id}
          variant="flat"
          divider
          selected={car.id === state.carId}
          title={carDisplayName(car)}
          subtitle={`${carSubtitle(car)} · ${formatKm(car.mileageKm)}`}
          accessibilityLabel={carDisplayName(car)}
          onPress={() => onSelect(car.id)}
        />
      ))}
    </View>
  );
}
