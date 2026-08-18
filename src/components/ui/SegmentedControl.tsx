import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

export type SegmentedOption<T extends string> = {
  label: string;
  value: T;
  /** Optional count shown after the label, e.g. "سرویس‌ها ۱۲". */
  count?: number | string;
};

export type SegmentedControlProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  const t = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: t.colors.surfaceAlt,
        borderRadius: t.radius.md,
        padding: 4,
        gap: 4,
      }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={{
              flex: 1,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 6,
              borderRadius: t.radius.sm,
              backgroundColor: active ? t.colors.surface : 'transparent',
              ...(active ? (t.shadows.sm as object) : {}),
            }}
          >
            <Text
              variant="captionMedium"
              tone={active ? 'default' : 'muted'}
            >
              {option.label}
            </Text>
            {option.count !== undefined ? (
              <Text variant="tiny" tone={active ? 'primary' : 'muted'}>
                {option.count}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}