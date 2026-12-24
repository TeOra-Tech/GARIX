import { View } from 'react-native';
import { IRISH_COUNTIES } from '@/shared/validation/auth';
import { Checkbox } from '@/components/ui';

/** Tick list of all 26 counties, in two columns. */
export function CountyChecklist({ value, onChange }: { value: string[]; onChange: (counties: string[]) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {IRISH_COUNTIES.map((c) => (
        <View key={c} style={{ width: '50%' }}>
          <Checkbox
            label={c}
            checked={value.includes(c)}
            onChange={(on) => onChange(on ? [...value, c] : value.filter((x) => x !== c))}
          />
        </View>
      ))}
    </View>
  );
}
