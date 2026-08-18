import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Sheet, Text } from '@/components/ui';
import { ApiError } from '@/lib/errors';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

import {
  rangesOverlap,
  toMinutes,
  WEEKDAY_LABELS,
  type CreateWeeklyShiftPayload,
  type Weekday,
  type WeeklyShift,
} from '../types';
import { TimePickerSheet } from './TimePickerSheet';

export type ShiftFormSheetProps = {
  weekday: Weekday | null;
  /** Existing shifts for that day, used to reject overlaps before submitting. */
  existing: WeeklyShift[];
  onClose: () => void;
  onSubmit: (payload: CreateWeeklyShiftPayload) => Promise<void>;
};

export function ShiftFormSheet({
  weekday,
  existing,
  onClose,
  onSubmit,
}: ShiftFormSheetProps) {
  const t = useTheme();
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (): string | null => {
    if (toMinutes(endTime) <= toMinutes(startTime)) {
      return 'ساعت پایان باید بعد از ساعت شروع باشد.';
    }
    const clash = existing.find((s) =>
      rangesOverlap(startTime, endTime, s.startTime, s.endTime),
    );
    if (clash) {
      return `این بازه با شیفت ${toPersianDigits(clash.startTime)} تا ${toPersianDigits(clash.endTime)} تداخل دارد.`;
    }
    return null;
  };

  const submit = async () => {
    if (!weekday) return;
    const problem = validate();
    setError(problem);
    if (problem) return;

    setSubmitting(true);
    try {
      await onSubmit({ weekday, startTime, endTime });
      setStartTime('09:00');
      setEndTime('17:00');
      onClose();
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (label: string, value: string, onPress: () => void) => (
    <View style={{ flex: 1, gap: t.spacing.xxs }}>
      <Text variant="captionMedium" tone="secondary">
        {label}
      </Text>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          height: t.hitSize.control,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: t.radius.md,
          borderWidth: 1.5,
          borderColor: t.colors.border,
          backgroundColor: pressed ? t.colors.surfaceAlt : t.colors.surface,
        })}
      >
        <Text variant="heading">{toPersianDigits(value)}</Text>
      </Pressable>
    </View>
  );

  return (
    <>
      <Sheet
        visible={Boolean(weekday) && picking === null}
        onClose={onClose}
        title={weekday ? `افزودن شیفت ${WEEKDAY_LABELS[weekday]}` : ''}
      >
        <View style={{ gap: t.spacing.md, paddingBottom: t.spacing.sm }}>
          <View style={{ flexDirection: 'row', gap: t.spacing.sm }}>
            {field('از ساعت', startTime, () => setPicking('start'))}
            {field('تا ساعت', endTime, () => setPicking('end'))}
          </View>

          {error ? (
            <Text variant="caption" tone="danger">
              {error}
            </Text>
          ) : null}

          <Button label="افزودن شیفت" onPress={submit} loading={submitting} />
        </View>
      </Sheet>

      <TimePickerSheet
        visible={picking !== null}
        title={picking === 'start' ? 'ساعت شروع' : 'ساعت پایان'}
        value={picking === 'start' ? startTime : endTime}
        onChange={picking === 'start' ? setStartTime : setEndTime}
        onClose={() => setPicking(null)}
      />
    </>
  );
}