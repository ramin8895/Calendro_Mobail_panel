import { router, useLocalSearchParams } from 'expo-router';
import { Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { Button, Card, Screen, Skeleton, Text } from '@/components/ui';
import { AuthBackButton } from '@/features/auth/components/AuthBackButton';
import { selectActiveCenter, useCenterStore } from '@/features/center/store';
import { ShiftFormSheet } from '@/features/shifts/components/ShiftFormSheet';
import { useMemberShifts } from '@/features/shifts/hooks';
import { WEEKDAY_LABELS, WEEKDAY_ORDER, type Weekday } from '@/features/shifts/types';
import { ApiError } from '@/lib/errors';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

export default function MemberShiftsScreen() {
  const t = useTheme();
  const params = useLocalSearchParams<{ memberId?: string; name?: string }>();
  const center = useCenterStore(selectActiveCenter);

  const memberId = params.memberId ?? null;
  const [addingDay, setAddingDay] = useState<Weekday | null>(null);

  const { byWeekday, loading, refreshing, error, add, remove, reload, refresh } =
    useMemberShifts(center?.id ?? null, memberId);

  const confirmDelete = (shiftId: string, label: string) => {
    Alert.alert('حذف شیفت', `شیفت ${label} حذف شود؟`, [
      { text: 'انصراف', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          try {
            await remove(shiftId);
          } catch (e) {
            Alert.alert('خطا', (e as ApiError).message);
          }
        },
      },
    ]);
  };

  if (!memberId) {
    return (
      <Screen>
        <Text center>پرسنل مشخص نشده است.</Text>
        <Button label="بازگشت" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: t.spacing.md, paddingTop: t.spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs }}>
          <AuthBackButton />
          <View style={{ flex: 1 }}>
            <Text variant="title">ساعات کاری</Text>
            {params.name ? (
              <Text variant="caption" tone="muted">
                {params.name}
              </Text>
            ) : null}
          </View>
        </View>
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
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={t.colors.primary}
            colors={[t.colors.primary]}
          />
        }
      >
        {loading ? (
          <>
            <Skeleton height={72} radius={t.radius.lg} />
            <Skeleton height={72} radius={t.radius.lg} />
            <Skeleton height={72} radius={t.radius.lg} />
          </>
        ) : error ? (
          <Card>
            <Text variant="heading">خطا در دریافت شیفت‌ها</Text>
            <Text variant="caption" tone="danger" style={{ marginTop: t.spacing.xs }}>
              {error}
            </Text>
            <Button label="تلاش دوباره" onPress={reload} style={{ marginTop: t.spacing.sm }} />
          </Card>
        ) : (
          WEEKDAY_ORDER.map((day) => {
            const shifts = byWeekday[day];
            return (
              <Card key={day}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text variant="bodyMedium">{WEEKDAY_LABELS[day]}</Text>
                  <Pressable
                    onPress={() => setAddingDay(day)}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel={`افزودن شیفت ${WEEKDAY_LABELS[day]}`}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: t.colors.primarySoft,
                    }}
                  >
                    <Plus size={18} color={t.colors.primary} />
                  </Pressable>
                </View>

                {shifts.length === 0 ? (
                  <Text variant="caption" tone="muted" style={{ marginTop: t.spacing.xs }}>
                    تعطیل
                  </Text>
                ) : (
                  <View style={{ gap: t.spacing.xs, marginTop: t.spacing.sm }}>
                    {shifts.map((shift) => {
                      const label = `${toPersianDigits(shift.startTime)} تا ${toPersianDigits(shift.endTime)}`;
                      return (
                        <View
                          key={shift.id}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingVertical: t.spacing.xs,
                            paddingHorizontal: t.spacing.sm,
                            borderRadius: t.radius.sm,
                            backgroundColor: t.colors.surfaceAlt,
                          }}
                        >
                          <Text variant="caption">{label}</Text>
                          <Pressable
                            onPress={() => confirmDelete(shift.id, label)}
                            hitSlop={12}
                            accessibilityRole="button"
                          >
                            <Trash2 size={16} color={t.colors.danger} />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                )}
              </Card>
            );
          })
        )}

        <Text variant="tiny" tone="muted" center>
          مرخصی و تعطیلی روزهای خاص هنوز در سرور پیاده‌سازی نشده است.
        </Text>
      </ScrollView>

      <ShiftFormSheet
        weekday={addingDay}
        existing={addingDay ? byWeekday[addingDay] : []}
        onClose={() => setAddingDay(null)}
        onSubmit={add}
      />
    </Screen>
  );
}