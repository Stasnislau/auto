import { View } from 'react-native';
import { pl } from '@/copy/pl';
import { space } from '@/theme/layout';
import { OTHER_CHOICE } from './catalogChoice';
import { Dropdown, type DropdownOption } from './Dropdown';
import { Text } from './Text';
import { TextField } from './TextField';

export interface CatalogFieldProps {
  choice: string;                       // '', a catalogue entry or OTHER_CHOICE
  custom: string;
  options: string[];
  onChoiceChange: (choice: string) => void;
  onCustomChange: (custom: string) => void;
  accessibilityLabel: string;
  customLabel: string;
  label?: string;                       // visible caption above the dropdown
  noneLabel?: string;                   // adds a leading "not chosen" row
  error?: string;
}

/** Known options plus "Inny", which reveals a free-text field. */
export function CatalogField({
  choice, custom, options, onChoiceChange, onCustomChange, accessibilityLabel, customLabel, label, noneLabel, error,
}: CatalogFieldProps) {
  const rows: DropdownOption<string>[] = [
    ...(noneLabel === undefined ? [] : [{ value: '', label: noneLabel }]),
    ...options.map((option) => ({ value: option, label: option })),
    { value: OTHER_CHOICE, label: pl.catalogField.other },
  ];
  return (
    <View style={{ gap: space[3] }}>
      {label ? <Text variant="label" tone="secondary">{label}</Text> : null}
      <Dropdown value={choice} options={rows} onChange={onChoiceChange} accessibilityLabel={accessibilityLabel} />
      {choice === OTHER_CHOICE ? (
        <TextField label={customLabel} value={custom} onChangeText={onCustomChange} error={error} />
      ) : null}
    </View>
  );
}
