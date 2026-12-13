import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { BottomSheet, behindSheetProps } from '@/components/BottomSheet/BottomSheet';
import { useSheet } from '@/components/BottomSheet/useSheet';
import { pl } from '@/copy/pl';
import { AddCarForm } from '@/features/car-edit/AddCarForm';
import { CarEditForm } from '@/features/car-edit/CarEditForm';
import { useGarage } from '@/state/GarageProvider';
import { space } from '@/theme/layout';
import { CarList } from './CarList';

export interface CarDrawerApi {
  open: () => void;      // left drawer: car list + edit form
  openAdd: () => void;   // bottom drawer: add a car
  close: () => void;
}

const CarDrawerContext = createContext<CarDrawerApi | null>(null);

const contentStyle = { padding: space[4], gap: space[5], paddingBottom: space[8] };

export function CarDrawerProvider({ children }: { children: ReactNode }) {
  const { car } = useGarage();
  const sheet = useSheet(undefined, 'left');
  const addSheet = useSheet(undefined, 'bottom');
  const [openCount, setOpenCount] = useState(0);
  const { open: openSheet, close } = sheet;
  const { open: openAddSheet, close: closeAdd } = addSheet;

  const api = useMemo<CarDrawerApi>(() => {
    const open = () => { setOpenCount((n) => n + 1); openSheet(); };
    return {
      open,
      openAdd: () => { setOpenCount((n) => n + 1); openAddSheet(); },
      close,
    };
  }, [openSheet, openAddSheet, close]);

  // After a car is added it is already selected: move on to the details in the left drawer.
  const onAdded = () => {
    closeAdd();
    api.open();
  };

  return (
    <CarDrawerContext.Provider value={api}>
      <View style={styles.root}>
        <View style={styles.root} {...behindSheetProps({ isMounted: sheet.isMounted || addSheet.isMounted })}>{children}</View>
        <BottomSheet sheet={sheet} accessibilityLabel={pl.drawer.a11y} title={pl.drawer.title}>
          <View style={contentStyle}>
            <CarList />
            <CarEditForm key={`${car.id}-${openCount}`} onClose={close} />
          </View>
        </BottomSheet>
        <BottomSheet sheet={addSheet} accessibilityLabel={pl.carAdd.a11y} title={pl.carAdd.title}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={contentStyle}>
            <AddCarForm key={openCount} onClose={onAdded} />
          </ScrollView>
        </BottomSheet>
      </View>
    </CarDrawerContext.Provider>
  );
}

export function useCarDrawer(): CarDrawerApi {
  const value = useContext(CarDrawerContext);
  if (!value) throw new Error('useCarDrawer must be used inside CarDrawerProvider');
  return value;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
