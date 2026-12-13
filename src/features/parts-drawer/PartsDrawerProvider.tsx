import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheet, behindSheetProps } from '@/components/BottomSheet/BottomSheet';
import { useSheet } from '@/components/BottomSheet/useSheet';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { pl } from '@/copy/pl';
import { PartEditForm } from '@/features/car-edit/PartEditForm';
import { useGarage } from '@/state/GarageProvider';
import { space } from '@/theme/layout';
import { PartsList } from './PartsList';

export interface PartsDrawerApi {
  open: () => void;      // right drawer: all parts of the car, each editable
  close: () => void;
}

const PartsDrawerContext = createContext<PartsDrawerApi | null>(null);

const contentStyle = { padding: space[4], gap: space[4], paddingBottom: space[8] };

export function PartsDrawerProvider({ children }: { children: ReactNode }) {
  const { car, parts } = useGarage();
  const sheet = useSheet(() => setEditingId(null), 'right');
  const [editingId, setEditingId] = useState<string | null>(null);
  const { open, close } = sheet;
  const api = useMemo<PartsDrawerApi>(() => ({ open, close }), [open, close]);
  const editing = parts.find((p) => p.installed.id === editingId) ?? null;

  return (
    <PartsDrawerContext.Provider value={api}>
      <View style={styles.root}>
        <View style={styles.root} {...behindSheetProps(sheet)}>{children}</View>
        <BottomSheet sheet={sheet} accessibilityLabel={pl.partsDrawer.a11y} title={pl.partsDrawer.title}>
          <View style={contentStyle}>
            {editing ? (
              <>
                <View style={styles.editHeader}>
                  <IconButton icon="arrow-left" size={40} onPress={() => setEditingId(null)} accessibilityLabel={pl.partsDrawer.back} />
                  <Text variant="heading" numberOfLines={1} style={styles.root}>{editing.type.namePl}</Text>
                </View>
                <PartEditForm key={`${car.id}-${editing.installed.id}`} part={editing} onClose={() => setEditingId(null)} />
              </>
            ) : (
              <PartsList onEdit={(part) => setEditingId(part.installed.id)} />
            )}
          </View>
        </BottomSheet>
      </View>
    </PartsDrawerContext.Provider>
  );
}

export function usePartsDrawer(): PartsDrawerApi {
  const value = useContext(PartsDrawerContext);
  if (!value) throw new Error('usePartsDrawer must be used inside PartsDrawerProvider');
  return value;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  editHeader: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
});
