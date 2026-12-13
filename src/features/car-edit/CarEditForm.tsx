import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { OTHER_CHOICE } from '@/components/catalogChoice';
import { CatalogField } from '@/components/CatalogField';
import { DateField } from '@/components/DateField';
import { SectionHeader } from '@/components/SectionHeader';
import { TextField } from '@/components/TextField';
import { pl } from '@/copy/pl';
import { enginesFor } from '@/data/engineCatalog';
import { DEMO_TODAY } from '@/domain/dates';
import { haptics } from '@/lib/haptics';
import { validateCarEdit, hasErrors, type EditErrorCode } from '@/state/garageEdit';
import { useGarage } from '@/state/GarageProvider';
import { space } from '@/theme/layout';
import { BodyTypeField } from './BodyTypeField';
import { errorKey, toDraft, toRequest, type CarDraft, type FieldKind } from './draft';

function message(code: EditErrorCode | undefined, kind: FieldKind): string | undefined {
  return code ? pl.carEdit.errors[errorKey(code, kind)] : undefined;
}

export interface CarEditFormProps {
  onClose: () => void;
}

/** Edit form for the selected car; rendered inside the car drawer. Remount (key) to reload the draft. */
export function CarEditForm({ onClose }: CarEditFormProps) {
  const { car, mileageKm, parts, garage, dispatch } = useGarage();
  const [draft, setDraft] = useState<CarDraft>(() => toDraft(car, mileageKm, parts));
  const [submitted, setSubmitted] = useState(false);
  const engines = enginesFor(car.make, car.model, car.engineLabel);
  const [engineOther, setEngineOther] = useState(false);

  // Parts are edited in the parts drawer; this form sends car fields only.
  const request = { ...toRequest(car.id, draft), parts: [] };
  const errors = submitted ? validateCarEdit(garage, request) : { car: {}, parts: {} };

  const setCarField = (patch: Partial<CarDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const onSave = () => {
    setSubmitted(true);
    if (hasErrors(validateCarEdit(garage, request))) {
      haptics.warning();
      return;
    }
    dispatch({ type: 'editCar', request });
    haptics.success();
    onClose();
  };

  return (
    <View style={{ gap: space[5] }}>
      <View style={{ gap: space[3] }}>
        <SectionHeader title={pl.carEdit.carSection} />
        <TextField
          label={pl.carEdit.name}
          value={draft.name}
          onChangeText={(name) => setCarField({ name })}
        />
        <TextField
          label={pl.carEdit.mileage}
          value={draft.mileageKm}
          onChangeText={(mileageKm) => setCarField({ mileageKm })}
          keyboardType="number-pad"
          error={message(errors.car.mileageKm, 'km')}
        />
        <DateField
          label={pl.carEdit.firstRegistration}
          value={draft.firstRegistration}
          onChange={(firstRegistration) => setCarField({ firstRegistration })}
          max={DEMO_TODAY}
          error={message(errors.car.firstRegistration, 'date')}
        />
        <CatalogField
          choice={engineOther ? OTHER_CHOICE : draft.engineLabel}
          custom={engineOther ? draft.engineLabel : ''}
          options={engines}
          onChoiceChange={(choice) => {
            setEngineOther(choice === OTHER_CHOICE);
            setCarField({ engineLabel: choice === OTHER_CHOICE ? '' : choice });
          }}
          onCustomChange={(engineLabel) => setCarField({ engineLabel })}
          label={pl.carEdit.engine}
          accessibilityLabel={pl.carEdit.engineA11y}
          customLabel={pl.carEdit.engineOtherLabel}
          error={message(errors.car.engineLabel, 'engine')}
        />
        <BodyTypeField value={draft.bodyType} onChange={(bodyType) => setCarField({ bodyType })} />
      </View>

      <View style={{ gap: space[3] }}>
        <Button label={pl.carEdit.save} onPress={onSave} />
        <Button variant="secondary" label={pl.carEdit.cancel} onPress={onClose} />
      </View>
    </View>
  );
}
