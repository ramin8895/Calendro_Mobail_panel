import { View } from 'react-native';

import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

import { Text } from './Text';

export type StepperProps = {
  /** Zero-based index of the active step. */
  current: number;
  labels: string[];
};

export function Stepper({ current, labels }: StepperProps) {
  const t = useTheme();

  return (
    <View style={{ gap: t.spacing.xs }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text variant="captionMedium" tone="primary">
          {labels[current]}
        </Text>
        <Text variant="tiny" tone="muted">
          گام {toPersianDigits(current + 1)} از {toPersianDigits(labels.length)}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 4 }}>
        {labels.map((label, index) => (
          <View
            key={label}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor:
                index <= current ? t.colors.primary : t.colors.surfaceAlt,
            }}
          />
        ))}
      </View>
    </View>
  );
}