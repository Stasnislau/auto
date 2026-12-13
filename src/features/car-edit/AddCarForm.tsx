import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { DateField } from '@/components/DateField';
import { Dropdown } from '@/components/Dropdown';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { pl } from '@/copy/pl';
import { DEMO_TODAY } from '@/domain/dates';
import { haptics } from '@/lib/haptics';
import { baseModels, validateAddCar } from '@/state/garageAdd';
import { useGarage } from '@/state/GarageProvider';
import { space } from '@/theme/layout';
import { BodyTypeField } from './BodyTypeField';
import { toAddRequest, type AddCarDraft } from './draft';

const TOP_YEAR = DEMO_TODAY.slice(0, 4);
const [TODAY_Y, TODAY_M, TODAY_D] = DEMO_TODAY.split('-');
const TODAY_DISPLAY = `${TODAY_D}.${TODAY_M}.${TODAY_Y}`;

export interface AddCarFormProps {
  onClose: () => void;   // after a successful save
}

/** "Dodaj auto": clones a base model; rendered inside the car drawer. Remount (key) to reset the draft. */
export function AddCarForm({ onClose }: AddCarFormProps) {
  const { garage, dispatch } = useGarage();
  const models = baseModels(garage);
  const [draft, setDraft] = useState<AddCarDraft>(() => ({
    baseCarId: models[0]?.id ?? '', name: '', bodyType: models[0]?.bodyType ?? 'hatchback', firstRegistrationYear: TOP_YEAR, mileageKm: '',
  }));
  const [submitted, setSubmitted] = useState(false);
  const [registered, setRegistered] = useState(TODAY_DISPLAY);

  const request = toAddRequest(draft);
  const errors = submitted ? validateAddCar(request) : {};
  const setField = (patch: Partial<AddCarDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const onSave = () => {
    setSubmitted(true);
    if (Object.keys(validateAddCar(request)).length > 0) {
      haptics.warning();
      return;
    }
    dispatch({ type: 'addCar', request });
    haptics.success();
    onClose();
  };

  return (
    <View style={{ gap: space[5] }}>
      <View style={{ gap: space[3] }}>
        <Text variant="label" tone="secondary">{pl.carAdd.baseModel}</Text>
        <Dropdown
          value={draft.baseCarId}
          options={models.map((car) => ({
            value: car.id,
            label: `${car.make} ${car.model} ${car.generation}`,
            sublabel: car.engineLabel,
          }))}
          onChange={(baseCarId) => setField({ baseCarId, bodyType: models.find((car) => car.id === baseCarId)?.bodyType ?? draft.bodyType })}
          accessibilityLabel={pl.carAdd.baseModelA11y}
          searchable={false}
        />
        <TextField
          label={pl.carAdd.name}
          value={draft.name}
          onChangeText={(name) => setField({ name })}
        />
        <BodyTypeField value={draft.bodyType} onChange={(bodyType) => setField({ bodyType })} />
        <DateField
          label={pl.carAdd.firstRegistration}
          value={registered}
          max={DEMO_TODAY}
          onChange={(date) => {
            setRegistered(date);
            setField({ firstRegistrationYear: date.slice(-4) });
          }}
        />
        <TextField
          label={pl.carEdit.mileage}
          value={draft.mileageKm}
          onChangeText={(mileageKm) => setField({ mileageKm })}
          keyboardType="number-pad"
          error={errors.mileageKm ? pl.carEdit.errors.number : undefined}
        />
      </View>
      <Button label={pl.carAdd.save} onPress={onSave} />
    </View>
  );
}
