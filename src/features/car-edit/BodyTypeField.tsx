import { Text } from '@/components/Text';
import { SegmentedControl } from '@/components/SegmentedControl';
import { pl } from '@/copy/pl';
import type { BodyType } from '@/domain/types';

const BODY_SEGMENTS: { value: BodyType; label: string }[] = [
  { value: 'hatchback', label: pl.carEdit.bodyTypes.hatchback },
  { value: 'sedan', label: pl.carEdit.bodyTypes.sedan },
  { value: 'suv', label: pl.carEdit.bodyTypes.suv },
];

export interface BodyTypeFieldProps {
  value: BodyType;
  onChange: (bodyType: BodyType) => void;
}

/** "Nadwozie": the three body types we have 3D models for; shared by the add and edit forms. */
export function BodyTypeField({ value, onChange }: BodyTypeFieldProps) {
  return (
    <>
      <Text variant="label" tone="secondary">{pl.carEdit.bodyType}</Text>
      <SegmentedControl value={value} segments={BODY_SEGMENTS} onChange={onChange} accessibilityLabel={pl.carEdit.bodyTypeA11y} />
    </>
  );
}
