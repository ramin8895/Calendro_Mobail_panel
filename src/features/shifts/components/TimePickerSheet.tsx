import { Pressable, View } from 'react-native';

import { Sheet, Text } from '@/components/ui';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export type TimePickerSheetProps = {
  visible: boolean;
  title: string;
  /** "HH:MM" or empty. */
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
};

/**
 * Grid instead of a native wheel: the backend wants a strict HH:MM string and
 * 15-minute steps cover every realistic salon slot, so free typing only invites
 * validation errors.
 */
export function TimePickerSheet({
  visible,
  title,
  value,
  onChange,
  onClose,
}: TimePickerSheetProps) {
  const t = useTheme();

  const [currentHour, currentMinute] = value
    ? value.split(':').map(Number)
    : [null, null];

  const commit = (hour: number, minute: number) => {
    onChange(`${pad(hour)}:${pad(minute)}`);
  };

  const cell = (active: boolean) => ({
    minWidth: 56,
    height: 44,
    paddingHorizontal: t.spacing.xs,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: t.radius.sm,
    borderWidth: 1,
    borderColor: active ? t.colors.primary : t.colors.border,
    backgroundColor: active ? t.colors.primary : t.colors.surface,
  });

  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <View style={{ gap: t.spacing.md, paddingBottom: t.spacing.md }}>
        <View style={{ gap: t.spacing.xs }}>
          <Text variant="captionMedium" tone="secondary">
            ساعت
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.xs }}>
            {HOURS.map((hour) => {
              const active = currentHour === hour;
              return (
                <Pressable
                  key={hour}
                  onPress={() => commit(hour, currentMinute ?? 0)}
                  style={cell(active)}
                >
                  <Text
                    variant="captionMedium"
                    style={{ color: active ? t.colors.onPrimary : t.colors.text }}
                  >
                    {toPersianDigits(pad(hour))}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: t.spacing.xs }}>
          <Text variant="captionMedium" tone="secondary">
            دقیقه
          </Text>
          <View style={{ flexDirection: 'row', gap: t.spacing.xs }}>
            {MINUTES.map((minute) => {
              const active = currentMinute === minute;
              return (
                <Pressable
                  key={minute}
                  onPress={() => commit(currentHour ?? 9, minute)}
                  style={[cell(active), { flex: 1 }]}
                >
                  <Text
                    variant="captionMedium"
                    style={{ color: active ? t.colors.onPrimary : t.colors.text }}
                  >
                    {toPersianDigits(pad(minute))}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {value ? (
          <Text variant="heading" center tone="primary">
            {toPersianDigits(value)}
          </Text>
        ) : null}
      </View>
    </Sheet>
  );
}