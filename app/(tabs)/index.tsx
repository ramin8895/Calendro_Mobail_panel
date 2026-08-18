import { router } from 'expo-router';
import { CalendarCheck, ChevronLeft, Clock, ListChecks } from 'lucide-react-native';
import { ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { Badge, Card, Screen, Skeleton, Text } from '@/components/ui';
import { AppointmentCard } from '@/features/appointments/components/AppointmentCard';
import { useCenterAppointments } from '@/features/appointments/hooks';
import { useAuthStore } from '@/features/auth/store';
import { selectActiveCenter, useCenterStore } from '@/features/center/store';
import { CENTER_STATUS_LABELS, type CenterStatus } from '@/features/center/types';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

const STATUS_TONE: Record<CenterStatus, 'success' | 'warning' | 'danger'> = {
  ACTIVE: 'success',
  PENDING: 'warning',
  SUSPENDED: 'danger',
};

export default function DashboardScreen() {
  const t = useTheme();
  const user = useAuthStore((s) => s.user);
  const center = useCenterStore(selectActiveCenter);

  const { loading, refreshing, counts, filter, refresh } = useCenterAppointments(
    center?.id ?? null,
  );

  const todays = filter('today').slice(0, 3);

  return (
    <Screen padded={false} edges={['top']}>
      <ScrollView
        contentContainerStyle={{
          padding: t.spacing.md,
          paddingBottom: t.spacing.xxxl,
          gap: t.spacing.md,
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
      >
        <View style={{ gap: 2 }}>
          <Text variant="caption" tone="muted">
            سلام{user?.fullName ? `، ${user.fullName}` : ''}
          </Text>
          <Text variant="display">{center?.name ?? 'داشبورد'}</Text>
        </View>

        {center ? (
          <Card>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: t.spacing.sm,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text variant="heading">{center.category?.name ?? 'مرکز'}</Text>
                {center.city ? (
                  <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
                    {center.city}
                  </Text>
                ) : null}
              </View>
              <Badge
                label={CENTER_STATUS_LABELS[center.status]}
                tone={STATUS_TONE[center.status]}
                dot
              />
            </View>
          </Card>
        ) : null}

        <View style={{ flexDirection: 'row', gap: t.spacing.xs }}>
          <StatCard
            icon={<CalendarCheck size={20} color={t.colors.primary} />}
            label="نوبت امروز"
            value={loading ? null : toPersianDigits(counts.today)}
          />
          <StatCard
            icon={<Clock size={20} color={t.colors.accent} />}
            label="در انتظار تأیید"
            value={loading ? null : toPersianDigits(counts.pending)}
          />
          <StatCard
            icon={<ListChecks size={20} color={t.colors.info} />}
            label="کل نوبت‌ها"
            value={loading ? null : toPersianDigits(counts.total)}
          />
        </View>

        <View style={{ gap: t.spacing.sm }}>
          <Pressable
            onPress={() => router.push('/(tabs)/appointments')}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text variant="heading">نوبت‌های امروز</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text variant="caption" tone="primary">
                مشاهده همه
              </Text>
              <ChevronLeft size={16} color={t.colors.primary} />
            </View>
          </Pressable>

          {loading ? (
            <>
              <Skeleton height={120} radius={t.radius.lg} />
              <Skeleton height={120} radius={t.radius.lg} />
            </>
          ) : todays.length === 0 ? (
            <Card>
              <Text variant="caption" tone="muted">
                امروز نوبتی ثبت نشده است.
              </Text>
            </Card>
          ) : (
            todays.map((item) => (
              <AppointmentCard
                key={item.id}
                appointment={item}
                showDay={false}
                onPress={() => router.push('/(tabs)/appointments')}
              />
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string | null;
}) {
  const t = useTheme();
  return (
    <Card style={{ flex: 1 }} elevation="none">
      <View style={{ gap: t.spacing.xxs }}>
        {icon}
        {value === null ? (
          <Skeleton width={32} height={24} />
        ) : (
          <Text variant="title">{value}</Text>
        )}
        <Text variant="tiny" tone="muted">
          {label}
        </Text>
      </View>
    </Card>
  );
}