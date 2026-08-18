import { router } from 'expo-router';
import {
  Building2,
  Info,
  KeyRound,
  LogOut,
  MapPinned,
  Moon,
  Palette,
  Smartphone,
  Sun,
  UserCog,
  Users,
} from 'lucide-react-native';
import { ReactNode } from 'react';
import { Alert, View } from 'react-native';

import { Badge, Button, Card, Divider, ListRow, Screen, Text } from '@/components/ui';
import { useAuthStore } from '@/features/auth/store';
import { selectActiveCenter, useCenterStore } from '@/features/center/store';
import { CENTER_STATUS_LABELS, type CenterStatus } from '@/features/center/types';
import { formatPhone } from '@/lib/format';
import { useTheme, useThemeMode, type ThemeMode } from '@/theme';

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'مدیر کل',
  CENTER_OWNER: 'صاحب مرکز',
  STAFF: 'پرسنل',
  CUSTOMER: 'مشتری',
};

const STATUS_TONE: Record<CenterStatus, 'success' | 'warning' | 'danger'> = {
  ACTIVE: 'success',
  PENDING: 'warning',
  SUSPENDED: 'danger',
};

export default function ProfileScreen() {
  const t = useTheme();
  const { mode, setMode } = useThemeMode();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const center = useCenterStore(selectActiveCenter);

  const hasLocation = center?.lat != null && center?.lng != null;

  const confirmLogout = () => {
    Alert.alert('خروج از حساب', 'می‌خواهید از حساب خود خارج شوید؟', [
      { text: 'انصراف', style: 'cancel' },
      { text: 'خروج', style: 'destructive', onPress: () => void logout() },
    ]);
  };

  const themeOptions: { value: ThemeMode; label: string; icon: ReactNode }[] = [
    { value: 'light', label: 'روشن', icon: <Sun size={14} color={t.colors.text} /> },
    { value: 'dark', label: 'تیره', icon: <Moon size={14} color={t.colors.text} /> },
    {
      value: 'system',
      label: 'سیستم',
      icon: <Smartphone size={14} color={t.colors.text} />,
    },
  ];

  return (
    <Screen scroll edges={['top']}>
      <Text variant="display">پروفایل</Text>

      {/* ── Account ─────────────────────────────── */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: t.colors.primarySoft,
            }}
          >
            <Text variant="title" tone="primary">
              {(user?.fullName ?? '؟').trim().charAt(0)}
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text variant="heading">{user?.fullName ?? 'کاربر'}</Text>
            <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
              {user ? formatPhone(user.phone) : '—'}
            </Text>
          </View>

          <Badge
            label={user ? (ROLE_LABELS[user.role] ?? user.role) : '—'}
            tone="primary"
          />
        </View>

        <View style={{ marginTop: t.spacing.sm }}>
          <Divider />
          <ListRow
            icon={<UserCog size={18} color={t.colors.primary} />}
            label="ویرایش حساب"
            hint="نام و ایمیل"
            onPress={() => router.push('/settings/account')}
          />
          <Divider />
          <ListRow
            icon={<KeyRound size={18} color={t.colors.primary} />}
            label="تغییر رمز عبور"
            onPress={() => router.push('/settings/change-password')}
          />
        </View>
      </Card>

      {/* ── Center ──────────────────────────────── */}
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
            <Text variant="heading" style={{ flex: 1 }}>
              {center.name}
            </Text>
            <Badge
              label={CENTER_STATUS_LABELS[center.status]}
              tone={STATUS_TONE[center.status]}
              dot
            />
          </View>

          <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
            {center.category?.name ?? '—'}
            {center.city ? ` · ${center.city}` : ''}
          </Text>

          <View style={{ marginTop: t.spacing.sm }}>
            <Divider />
            <ListRow
              icon={<Building2 size={18} color={t.colors.primary} />}
              label="ویرایش اطلاعات مرکز"
              hint="نام، دسته‌بندی، آدرس و توضیحات"
              onPress={() => router.push('/center/edit')}
            />
            <Divider />
            <ListRow
              icon={
                <MapPinned
                  size={18}
                  color={hasLocation ? t.colors.primary : t.colors.warning}
                />
              }
              label="موقعیت روی نقشه"
              value={hasLocation ? 'ثبت شده' : 'ثبت نشده'}
              onPress={() => router.push('/center/edit')}
            />
            <Divider />
            <ListRow
              icon={<Users size={18} color={t.colors.primary} />}
              label="سرویس‌ها و پرسنل"
              onPress={() => router.push('/(tabs)/services')}
            />
          </View>
        </Card>
      ) : null}

      {/* ── Appearance ──────────────────────────── */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs }}>
          <Palette size={18} color={t.colors.primary} />
          <Text variant="heading">نمایش</Text>
        </View>
        <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
          حالت رنگی برنامه
        </Text>

        <View style={{ flexDirection: 'row', gap: t.spacing.xs, marginTop: t.spacing.sm }}>
          {themeOptions.map((option) => (
            <Button
              key={option.value}
              label={option.label}
              size="sm"
              fullWidth={false}
              variant={mode === option.value ? 'primary' : 'outline'}
              onPress={() => setMode(option.value)}
              style={{ flex: 1 }}
            />
          ))}
        </View>
      </Card>

      {/* ── App ─────────────────────────────────── */}
      <Card>
        <ListRow
          icon={<Info size={18} color={t.colors.primary} />}
          label="درباره برنامه"
          hint="نسخه، پشتیبانی و اطلاعات تماس"
          onPress={() => router.push('/settings/about')}
        />
      </Card>

      <Button
        label="خروج از حساب"
        variant="outline"
        icon={<LogOut size={18} color={t.colors.danger} />}
        onPress={confirmLogout}
      />
    </Screen>
  );
}