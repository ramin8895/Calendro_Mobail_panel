import { Plus, Scissors, Trash2, Users } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, View } from 'react-native';

import {
  Button,
  Card,
  EmptyState,
  Screen,
  SegmentedControl,
  Skeleton,
  Text,
} from '@/components/ui';
import { selectActiveCenter, useCenterStore } from '@/features/center/store';
import { MemberFormSheet } from '@/features/members/components/MemberFormSheet';
import { MemberServicesSheet } from '@/features/members/components/MemberServicesSheet';
import { useMembers } from '@/features/members/hooks';
import type { CenterMember } from '@/features/members/types';
import { ServiceFormSheet } from '@/features/services/components/ServiceFormSheet';
import { useServices } from '@/features/services/hooks';
import { ApiError } from '@/lib/errors';
import { formatPrice, toPersianDigits } from '@/lib/format';
import { formatDuration } from '@/lib/jalali';
import { useTheme } from '@/theme';

type Tab = 'services' | 'members';

export default function ServicesScreen() {
  const t = useTheme();
  const center = useCenterStore(selectActiveCenter);
  const centerId = center?.id ?? null;

  const [tab, setTab] = useState<Tab>('services');
  const [serviceFormOpen, setServiceFormOpen] = useState(false);
  const [memberFormOpen, setMemberFormOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<CenterMember | null>(null);

  const services = useServices(centerId);
  const members = useMembers(centerId);

  const active = tab === 'services' ? services : members;

  const confirmDeleteService = (id: string, name: string) => {
    Alert.alert('حذف سرویس', `«${name}» حذف شود؟`, [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            await services.remove(id);
          } catch (e) {
            Alert.alert('خطا', (e as ApiError).message);
          }
        },
      },
    ]);
  };

  return (
    <Screen padded={false} edges={['top']}>
      <View style={{ paddingHorizontal: t.spacing.md, paddingTop: t.spacing.md, gap: t.spacing.sm }}>
        <Text variant="display">مدیریت مرکز</Text>

        <SegmentedControl<Tab>
          value={tab}
          onChange={setTab}
          options={[
            {
              label: 'سرویس‌ها',
              value: 'services',
              count: services.loading ? undefined : toPersianDigits(services.items.length),
            },
            {
              label: 'پرسنل',
              value: 'members',
              count: members.loading ? undefined : toPersianDigits(members.items.length),
            },
          ]}
        />

        <Button
          label={tab === 'services' ? 'افزودن سرویس' : 'افزودن پرسنل'}
          icon={<Plus size={18} color={t.colors.onPrimary} />}
          onPress={() =>
            tab === 'services' ? setServiceFormOpen(true) : setMemberFormOpen(true)
          }
        />
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: t.spacing.md,
          paddingBottom: t.spacing.xxxl,
          gap: t.spacing.sm,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={active.refreshing}
            onRefresh={active.refresh}
            tintColor={t.colors.primary}
            colors={[t.colors.primary]}
          />
        }
      >
        {active.loading ? (
          <>
            <Skeleton height={88} radius={t.radius.lg} />
            <Skeleton height={88} radius={t.radius.lg} />
            <Skeleton height={88} radius={t.radius.lg} />
          </>
        ) : active.error ? (
          <Card>
            <Text variant="heading">خطا در دریافت اطلاعات</Text>
            <Text variant="caption" tone="danger" style={{ marginTop: t.spacing.xs }}>
              {active.error}
            </Text>
            <Button
              label="تلاش دوباره"
              onPress={active.reload}
              style={{ marginTop: t.spacing.sm }}
            />
          </Card>
        ) : tab === 'services' ? (
          services.items.length === 0 ? (
            <EmptyState
              icon={<Scissors size={32} color={t.colors.primary} />}
              title="هنوز سرویسی تعریف نشده"
              description="سرویس‌ها پایه‌ی نوبت‌دهی هستند؛ ابتدا آن‌ها را اضافه کنید."
              actionLabel="افزودن سرویس"
              onAction={() => setServiceFormOpen(true)}
            />
          ) : (
            services.items.map((service) => (
              <Card key={service.id}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: t.spacing.sm,
                  }}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text variant="bodyMedium">{service.name}</Text>
                    <Text variant="caption" tone="muted">
                      {formatDuration(service.duration)} ·{' '}
                      {formatPrice(Number(service.price))}
                    </Text>
                    {service.description ? (
                      <Text variant="tiny" tone="muted" numberOfLines={2}>
                        {service.description}
                      </Text>
                    ) : null}
                  </View>

                  <Pressable
                    onPress={() => confirmDeleteService(service.id, service.name)}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={`حذف ${service.name}`}
                  >
                    <Trash2 size={18} color={t.colors.danger} />
                  </Pressable>
                </View>
              </Card>
            ))
          )
        ) : members.items.length === 0 ? (
          <EmptyState
            icon={<Users size={32} color={t.colors.primary} />}
            title="هنوز پرسنلی اضافه نشده"
            description="برای هر پرسنل مشخص کنید چه سرویس‌هایی ارائه می‌دهد."
            actionLabel="افزودن پرسنل"
            onAction={() => setMemberFormOpen(true)}
          />
        ) : (
          members.items.map((member) => (
            <Card key={member.id} onPress={() => setSelectedMember(member)}>
              <View style={{ gap: 2 }}>
                <Text variant="bodyMedium">{member.fullName}</Text>
                {member.title ? (
                  <Text variant="caption" tone="muted">
                    {member.title}
                  </Text>
                ) : null}
                <Text variant="tiny" tone="primary" style={{ marginTop: 4 }}>
                  {member.services
                    ? `${toPersianDigits(member.services.length)} سرویس`
                    : 'مدیریت سرویس‌ها'}
                </Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <ServiceFormSheet
        visible={serviceFormOpen}
        onClose={() => setServiceFormOpen(false)}
        onSubmit={services.add}
      />

      <MemberFormSheet
        visible={memberFormOpen}
        onClose={() => setMemberFormOpen(false)}
        onSubmit={members.add}
      />

      <MemberServicesSheet
        member={selectedMember}
        services={services.items}
        onClose={() => setSelectedMember(null)}
        onAssign={(memberId, serviceId) => members.assign(memberId, { serviceId })}
        onUnassign={members.unassign}
        onDeleteMember={members.remove}
      />
    </Screen>
  );
}