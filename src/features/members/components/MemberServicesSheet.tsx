import { CalendarClock, Check, Trash2 } from 'lucide-react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';

import { Button, Divider, Sheet, Text } from '@/components/ui';
import type { Service } from '@/features/services/types';
import { ApiError } from '@/lib/errors';
import { formatPrice } from '@/lib/format';
import { formatDuration } from '@/lib/jalali';
import { useTheme } from '@/theme';

import type { CenterMember } from '../types';

export type MemberServicesSheetProps = {
  member: CenterMember | null;
  services: Service[];
  onClose: () => void;
  onAssign: (memberId: string, serviceId: string) => Promise<void>;
  onUnassign: (memberId: string, serviceId: string) => Promise<void>;
  onDeleteMember: (memberId: string) => Promise<void>;
};

export function MemberServicesSheet({
  member,
  services,
  onClose,
  onAssign,
  onUnassign,
  onDeleteMember,
}: MemberServicesSheetProps) {
  const t = useTheme();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * `member.services` is only populated if the backend includes the relation.
   * When it's undefined we can't show reliable checkmarks, so the UI says so
   * instead of silently showing everything as unassigned.
   */
  const assignments = member?.services;
  const assignmentsKnown = Array.isArray(assignments);
  const assignedIds = new Set(assignments?.map((a) => a.serviceId) ?? []);

  const toggle = async (service: Service) => {
    if (!member) return;
    setBusyId(service.id);
    setError(null);
    try {
      if (assignedIds.has(service.id)) {
        await onUnassign(member.id, service.id);
      } else {
        await onAssign(member.id, service.id);
      }
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = () => {
    if (!member) return;
    Alert.alert(
      'حذف پرسنل',
      `«${member.fullName}» حذف شود؟ این کار قابل بازگشت نیست.`,
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await onDeleteMember(member.id);
              onClose();
            } catch (e) {
              setError((e as ApiError).message);
            }
          },
        },
      ],
    );
  };

  return (
    <Sheet
      visible={Boolean(member)}
      onClose={onClose}
      title={member ? `سرویس‌های ${member.fullName}` : ''}
    >
      {member ? (
        <View style={{ gap: t.spacing.xs, paddingBottom: t.spacing.sm }}>
          {member.title ? (
            <Text variant="caption" tone="muted">
              {member.title}
            </Text>
          ) : null}

          {!assignmentsKnown ? (
            <Text variant="tiny" tone="warning">
              وضعیت فعلی سرویس‌های این عضو از سرور دریافت نشد؛ انتخاب‌ها پس از
              ذخیره اعمال می‌شوند.
            </Text>
          ) : null}

          {services.length === 0 ? (
            <Text variant="caption" tone="muted">
              ابتدا از بخش سرویس‌ها، سرویس تعریف کنید.
            </Text>
          ) : (
            services.map((service) => {
              const assigned = assignedIds.has(service.id);
              const busy = busyId === service.id;

              return (
                <Pressable
                  key={service.id}
                  onPress={() => void toggle(service)}
                  disabled={busy}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: t.spacing.sm,
                    paddingVertical: t.spacing.sm,
                    paddingHorizontal: t.spacing.xs,
                    borderRadius: t.radius.sm,
                    backgroundColor: pressed
                      ? t.colors.surfaceAlt
                      : 'transparent',
                    opacity: busy ? 0.5 : 1,
                  })}
                >
                  <View style={{ flex: 1 }}>
                    <Text variant={assigned ? 'bodyMedium' : 'body'}>
                      {service.name}
                    </Text>
                    <Text variant="tiny" tone="muted">
                      {formatDuration(service.duration)} ·{' '}
                      {formatPrice(Number(service.price))}
                    </Text>
                  </View>

                  {busy ? (
                    <ActivityIndicator size="small" color={t.colors.primary} />
                  ) : (
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 6,
                        borderWidth: 1.5,
                        borderColor: assigned
                          ? t.colors.primary
                          : t.colors.borderStrong,
                        backgroundColor: assigned
                          ? t.colors.primary
                          : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {assigned ? (
                        <Check size={16} color={t.colors.onPrimary} />
                      ) : null}
                    </View>
                  )}
                </Pressable>
              );
            })
          )}

          {error ? (
            <Text variant="caption" tone="danger">
              {error}
            </Text>
          ) : null}

          <Divider />

          <Button
            label="ساعات کاری"
            variant="secondary"
            icon={<CalendarClock size={18} color={t.colors.text} />}
            onPress={() => {
              onClose();
              router.push({
                pathname: '/member/shifts',
                params: { memberId: member.id, name: member.fullName },
              });
            }}
          />

          <Button
            label="حذف این پرسنل"
            variant="outline"
            icon={<Trash2 size={18} color={t.colors.danger} />}
            onPress={confirmDelete}
          />
        </View>
      ) : null}
    </Sheet>
  );
}