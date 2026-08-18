import { CalendarX2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { Button, Card, EmptyState, Screen, Skeleton, Text } from '@/components/ui';
import { AppointmentActionSheet } from '@/features/appointments/components/AppointmentActionSheet';
import { AppointmentCard } from '@/features/appointments/components/AppointmentCard';
import {
  FILTER_LABELS,
  useCenterAppointments,
  type AppointmentFilter,
} from '@/features/appointments/hooks';
import type { CenterAppointment } from '@/features/appointments/types';
import { selectActiveCenter, useCenterStore } from '@/features/center/store';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

const FILTERS: AppointmentFilter[] = ['today', 'upcoming', 'pending', 'all'];

export default function AppointmentsScreen() {
  const t = useTheme();
  const center = useCenterStore(selectActiveCenter);
  const [activeFilter, setActiveFilter] = useState<AppointmentFilter>('today');
  const [selected, setSelected] = useState<CenterAppointment | null>(null);

  const { loading, refreshing, error, filter, changeStatus, reload, refresh } =
    useCenterAppointments(center?.id ?? null);

  const data = filter(activeFilter);

  const renderItem = useCallback(
    ({ item }: { item: CenterAppointment }) => (
      <AppointmentCard
        appointment={item}
        onPress={setSelected}
        showDay={activeFilter !== 'today'}
      />
    ),
    [activeFilter],
  );

  const keyExtractor = useCallback((item: CenterAppointment) => item.id, []);

  return (
    <Screen padded={false} edges={['top']}>
      <View style={{ paddingHorizontal: t.spacing.md, paddingTop: t.spacing.md }}>
        <Text variant="display">نوبت‌ها</Text>

        <View
          style={{
            flexDirection: 'row',
            gap: t.spacing.xs,
            marginTop: t.spacing.sm,
            marginBottom: t.spacing.sm,
          }}
        >
          {FILTERS.map((mode) => (
            <Button
              key={mode}
              label={FILTER_LABELS[mode]}
              size="sm"
              fullWidth={false}
              variant={activeFilter === mode ? 'primary' : 'outline'}
              onPress={() => setActiveFilter(mode)}
              style={{ flex: 1, paddingHorizontal: t.spacing.xs }}
            />
          ))}
        </View>
      </View>

      {loading ? (
        <View style={{ paddingHorizontal: t.spacing.md, gap: t.spacing.sm }}>
          <Skeleton height={120} radius={t.radius.lg} />
          <Skeleton height={120} radius={t.radius.lg} />
          <Skeleton height={120} radius={t.radius.lg} />
        </View>
      ) : error ? (
        <View style={{ paddingHorizontal: t.spacing.md }}>
          <Card>
            <Text variant="heading">خطا در دریافت نوبت‌ها</Text>
            <Text variant="caption" tone="danger" style={{ marginTop: t.spacing.xs }}>
              {error}
            </Text>
            <Button
              label="تلاش دوباره"
              onPress={reload}
              style={{ marginTop: t.spacing.sm }}
            />
          </Card>
        </View>
      ) : (
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={{
            paddingHorizontal: t.spacing.md,
            paddingBottom: t.spacing.xxxl,
            gap: t.spacing.sm,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={t.colors.primary}
              colors={[t.colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={<CalendarX2 size={32} color={t.colors.primary} />}
              title={
                activeFilter === 'today'
                  ? 'امروز نوبتی ندارید'
                  : 'نوبتی در این بخش نیست'
              }
              description="با کشیدن صفحه به پایین، فهرست را به‌روزرسانی کنید."
            />
          }
          ListFooterComponent={
            data.length > 0 ? (
              <Text
                variant="tiny"
                tone="muted"
                center
                style={{ marginTop: t.spacing.sm }}
              >
                {toPersianDigits(data.length)} نوبت
              </Text>
            ) : null
          }
        />
      )}

      <AppointmentActionSheet
        appointment={selected}
        onClose={() => setSelected(null)}
        onChangeStatus={changeStatus}
      />
    </Screen>
  );
}