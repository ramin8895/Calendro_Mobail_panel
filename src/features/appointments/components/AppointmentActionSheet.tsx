import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Button, Divider, Sheet, Text } from '@/components/ui';
import { ApiError } from '@/lib/errors';
import { formatPhone, formatPrice } from '@/lib/format';
import { formatDayLabel, formatDuration, formatTime } from '@/lib/jalali';
import { useTheme } from '@/theme';

import {
  OWNER_TRANSITIONS,
  STATUS_LABELS,
  STATUS_TONES,
  type AppointmentStatus,
  type CenterAppointment,
} from '../types';

const ACTION_LABELS: Record<AppointmentStatus, string> = {
  CONFIRMED: 'تأیید نوبت',
  CANCELLED: 'لغو نوبت',
  DONE: 'انجام شد',
  NO_SHOW: 'مراجعه نکرد',
  PENDING: 'بازگشت به انتظار',
};

export type AppointmentActionSheetProps = {
  appointment: CenterAppointment | null;
  onClose: () => void;
  onChangeStatus: (id: string, status: AppointmentStatus) => Promise<void>;
};

export function AppointmentActionSheet({
  appointment,
  onClose,
  onChangeStatus,
}: AppointmentActionSheetProps) {
  const t = useTheme();
  const [busy, setBusy] = useState<AppointmentStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const transitions = appointment
    ? OWNER_TRANSITIONS[appointment.status]
    : [];

  const handle = async (status: AppointmentStatus) => {
    if (!appointment) return;
    setBusy(status);
    setError(null);
    try {
      await onChangeStatus(appointment.id, status);
      onClose();
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Sheet
      visible={Boolean(appointment)}
      onClose={onClose}
      title="جزئیات نوبت"
    >
      {appointment ? (
        <View style={{ gap: t.spacing.sm, paddingBottom: t.spacing.sm }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: t.spacing.sm,
            }}
          >
            <Text variant="heading" style={{ flex: 1 }}>
              {appointment.customer?.fullName || 'مشتری بدون نام'}
            </Text>
            <Badge
              label={STATUS_LABELS[appointment.status]}
              tone={STATUS_TONES[appointment.status]}
              dot
            />
          </View>

          <View style={{ gap: t.spacing.xs }}>
            <DetailRow
              label="زمان"
              value={`${formatDayLabel(appointment.startTime)} · ${formatTime(appointment.startTime)} تا ${formatTime(appointment.endTime)}`}
            />
            <Divider />
            <DetailRow label="سرویس" value={appointment.service?.name ?? '—'} />
            <Divider />
            <DetailRow
              label="ارائه‌دهنده"
              value={appointment.member?.fullName ?? '—'}
            />
            <Divider />
            <DetailRow
              label="مدت"
              value={formatDuration(appointment.durationSnapshot)}
            />
            <Divider />
            <DetailRow
              label="مبلغ"
              value={formatPrice(Number(appointment.priceSnapshot))}
            />
            {appointment.customer?.phone ? (
              <>
                <Divider />
                <DetailRow
                  label="تماس"
                  value={formatPhone(appointment.customer.phone)}
                />
              </>
            ) : null}
            {appointment.note ? (
              <>
                <Divider />
                <DetailRow label="یادداشت" value={appointment.note} />
              </>
            ) : null}
          </View>

          {error ? (
            <Text variant="caption" tone="danger">
              {error}
            </Text>
          ) : null}

          {transitions.length > 0 ? (
            <View style={{ gap: t.spacing.xs, marginTop: t.spacing.xs }}>
              {transitions.map((status) => (
                <Button
                  key={status}
                  label={ACTION_LABELS[status]}
                  variant={
                    status === 'CANCELLED' || status === 'NO_SHOW'
                      ? 'outline'
                      : 'primary'
                  }
                  loading={busy === status}
                  disabled={busy !== null && busy !== status}
                  onPress={() => void handle(status)}
                />
              ))}
            </View>
          ) : (
            <Text variant="caption" tone="muted" center>
              این نوبت در وضعیت نهایی است و تغییر نمی‌کند.
            </Text>
          )}
        </View>
      ) : null}
    </Sheet>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="caption" style={{ flex: 1, textAlign: 'left' }}>
        {value}
      </Text>
    </View>
  );
}