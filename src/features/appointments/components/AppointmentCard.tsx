import { Clock, Phone, Scissors, User } from 'lucide-react-native';
import { memo } from 'react';
import { View } from 'react-native';

import { Badge, Card, Text } from '@/components/ui';
import { formatPhone, formatPrice } from '@/lib/format';
import { formatDayLabel, formatDuration, formatTime } from '@/lib/jalali';
import { useTheme } from '@/theme';

import { STATUS_LABELS, STATUS_TONES, type CenterAppointment } from '../types';

export type AppointmentCardProps = {
  appointment: CenterAppointment;
  onPress: (appointment: CenterAppointment) => void;
  /** Hide the day line when the list is already grouped by day. */
  showDay?: boolean;
};

function AppointmentCardBase({
  appointment,
  onPress,
  showDay = true,
}: AppointmentCardProps) {
  const t = useTheme();
  const cancelled = appointment.status === 'CANCELLED';

  return (
    <Card onPress={() => onPress(appointment)} style={{ opacity: cancelled ? 0.6 : 1 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: t.spacing.sm,
        }}
      >
        <View style={{ flex: 1, gap: t.spacing.xxs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <User size={14} color={t.colors.textMuted} />
            <Text variant="bodyMedium" numberOfLines={1}>
              {appointment.customer?.fullName || 'مشتری بدون نام'}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Scissors size={14} color={t.colors.textMuted} />
            <Text variant="caption" tone="secondary" numberOfLines={1}>
              {appointment.service?.name ?? '—'}
              {appointment.member?.fullName
                ? ` · ${appointment.member.fullName}`
                : ''}
            </Text>
          </View>
        </View>

        <Badge
          label={STATUS_LABELS[appointment.status]}
          tone={STATUS_TONES[appointment.status]}
          dot
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: t.spacing.sm,
          marginTop: t.spacing.sm,
          paddingTop: t.spacing.sm,
          borderTopWidth: 1,
          borderTopColor: t.colors.divider,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Clock size={14} color={t.colors.primary} />
          <Text variant="captionMedium">
            {showDay ? `${formatDayLabel(appointment.startTime)} · ` : ''}
            {formatTime(appointment.startTime)}
          </Text>
          <Text variant="tiny" tone="muted">
            ({formatDuration(appointment.durationSnapshot)})
          </Text>
        </View>

        <Text variant="captionMedium" tone="primary">
          {formatPrice(Number(appointment.priceSnapshot))}
        </Text>
      </View>

      {appointment.customer?.phone ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            marginTop: t.spacing.xs,
          }}
        >
          <Phone size={12} color={t.colors.textMuted} />
          <Text variant="tiny" tone="muted">
            {formatPhone(appointment.customer.phone)}
          </Text>
        </View>
      ) : null}
    </Card>
  );
}

/** Memoized — these render inside a FlatList. */
export const AppointmentCard = memo(AppointmentCardBase);