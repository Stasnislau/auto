import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { CatalogField } from '@/components/CatalogField';
import { DateField } from '@/components/DateField';
import { TextField } from '@/components/TextField';
import { formatDate, pl } from '@/copy/pl';
import { modelsFor } from '@/data/partModelCatalog';
import { DEMO_TODAY } from '@/domain/dates';
import { haptics } from '@/lib/haptics';
import { hasErrors, partEditRequest, replacedToday, validateCarEdit } from '@/state/garageEdit';
import { useGarage } from '@/state/GarageProvider';
import type { EvaluatedPart } from '@/domain/types';
import { space } from '@/theme/layout';
import { errorKey, toPartDraft, toPartEdit, type FieldKind, type PartDraft } from './draft';
import type { EditErrorCode } from '@/state/garageEdit';

function message(code: EditErrorCode | undefined, kind: FieldKind): string | undefined {
  return code ? pl.carEdit.errors[errorKey(code, kind)] : undefined;
}

export interface PartEditFormProps {
  part: EvaluatedPart;
  onClose: () => void;
}

/** Edit form for one installed part (dates, km, model); rendered inside the parts drawer. Remount (key) to reload. */
export function PartEditForm({ part, onClose }: PartEditFormProps) {
  const { car, garage, dispatch } = useGarage();
  const { installed, type } = part;
  const catalogue = modelsFor(type.partKey);
  const [draft, setDraft] = useState<PartDraft>(() => toPartDraft(installed, catalogue));
  const [submitted, setSubmitted] = useState(false);

  const request = partEditRequest(car, toPartEdit(installed.id, draft));
  const errors = (submitted ? validateCarEdit(garage, request).parts[installed.id] : undefined) ?? {};

  const patch = (change: Partial<PartDraft>) => setDraft((current) => ({ ...current, ...change }));

  const onReplacedToday = () => {
    const today = replacedToday(car.mileageKm);
    patch({ installedAt: formatDate(today.installedAt), installedAtKm: String(today.installedAtKm) });
    haptics.select();
  };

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
    <View style={{ gap: space[3] }}>
      <DateField
        label={pl.partEdit.installedAt}
        value={draft.installedAt}
        onChange={(installedAt) => patch({ installedAt })}
        max={DEMO_TODAY}
        error={message(errors.installedAt, 'date')}
      />
      <TextField
        label={pl.partEdit.installedAtKm}
        value={draft.installedAtKm}
        onChangeText={(installedAtKm) => patch({ installedAtKm })}
        keyboardType="number-pad"
        error={message(errors.installedAtKm, 'km')}
      />
      <Button variant="secondary" icon="check" label={pl.partEdit.replacedToday} onPress={onReplacedToday} />
      <CatalogField
        choice={draft.modelChoice}
        custom={draft.customModel}
        options={catalogue}
        onChoiceChange={(modelChoice) => patch({ modelChoice })}
        onCustomChange={(customModel) => patch({ customModel })}
        accessibilityLabel={pl.partEdit.modelA11y}
        customLabel={pl.partEdit.modelOtherLabel}
        noneLabel={pl.partEdit.modelNone}
      />
      <Button label={pl.partEdit.save} onPress={onSave} />
      <Button variant="secondary" label={pl.partEdit.cancel} onPress={onClose} />
    </View>
  );
}
