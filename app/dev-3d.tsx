import { useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { CarView3D } from '@/features/car3d/CarView3D';
import type { CarLookName } from '@/features/car3d/carMaterials';
import type { BayPart } from '@/features/car3d/EngineBayParts';
import type { BodyType, PartState, PartZone } from '@/domain/types';

const LOOKS: Record<string, CarLookName> = { A: 'realistic', B: 'ghost', C: 'clay', realistic: 'realistic', ghost: 'ghost', clay: 'clay' };

const isBody = (v: unknown): v is BodyType => v === 'hatchback' || v === 'sedan' || v === 'suv';

const DEMO_ZONES: Partial<Record<PartZone, PartState>> = {
  wheels: 'dueSoon', brakes: 'urgent', engine: 'ok', filters: 'replace', battery: 'new', wipers: 'ok', suspension: 'dueSoon',
};

const ZONES: readonly PartZone[] = ['wheels', 'brakes', 'engine', 'filters', 'battery', 'wipers', 'suspension'];

const DEMO_PARTS: readonly BayPart[] = [
  { partKey: 'engine-oil-service', zone: 'engine', state: 'dueSoon' },
  { partKey: 'spark-plugs', zone: 'engine', state: 'ok' },
  { partKey: 'battery-12v', zone: 'battery', state: 'replace' },
  { partKey: 'air-filter', zone: 'filters', state: 'urgent' },
  { partKey: 'wipers', zone: 'wipers', state: 'ok' },
];

/** Dev route (removed in S12): /dev-3d?body=hatchback|sedan|suv. Tap a hotspot to select it, tap it again to deselect. */
export default function Dev3D() {
  const { body: param, zone, look: lookParam, yaw } = useLocalSearchParams<{ body?: string; zone?: string; look?: string; yaw?: string }>();
  const body: BodyType = isBody(param) ? param : 'sedan';
  const look = lookParam ? LOOKS[lookParam] : undefined;
  const { height } = useWindowDimensions();
  const [selected, setSelected] = useState<PartZone | null>(ZONES.find((z) => z === zone) ?? null);
  const [error, setError] = useState<string | null>(null);
  return (
    <View style={{ flex: 1, backgroundColor: '#fff', paddingTop: 40 }}>
      <View style={{ height: height * 0.45, margin: 12 }}>
        <CarView3D
          key={body}
          bodyType={body}
          zones={DEMO_ZONES}
          initialYaw={(Number(yaw) || 0) * (Math.PI / 180)}
          bayParts={DEMO_PARTS}
          look={look}
          selectedZone={selected}
          onZonePress={(zone) => setSelected((current) => (current === zone ? null : zone))}
          onBackgroundPress={() => setSelected(null)}
          onOpenDetails={() => setError(`details: ${selected}`)}
          onGlError={(e) => setError(e.message)}
          accessibilityLabel="dev 3d"
        />
      </View>
      <Text style={{ padding: 12 }}>{error ?? `${body} / selected: ${selected ?? 'none'}`}</Text>
    </View>
  );
}
