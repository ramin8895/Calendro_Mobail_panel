import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Globe, Mail, Phone } from 'lucide-react-native';
import { Linking, View } from 'react-native';

import { Card, Divider, ListRow, Screen, Text } from '@/components/ui';
import { AuthBackButton } from '@/features/auth/components/AuthBackButton';
import { API_URL } from '@/lib/constants';
import { toPersianDigits } from '@/lib/format';
import { useTheme } from '@/theme';

const SUPPORT_EMAIL = 'support@calendro.ir';
const SUPPORT_PHONE = '02100000000';
const WEBSITE = 'https://calendro.ir';

export default function AboutScreen() {
  const t = useTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const open = (url: string) => {
    void Linking.openURL(url).catch(() => {
      /* no handler installed — nothing useful to show the user */
    });
  };

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs }}>
        <AuthBackButton />
        <Text variant="title">درباره برنامه</Text>
      </View>

      <Card>
        <Text variant="display">کلندرو</Text>
        <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>
          پنل مدیریت مرکز
        </Text>
        <Text variant="tiny" tone="muted" style={{ marginTop: t.spacing.sm }}>
          نسخه {toPersianDigits(version)}
        </Text>
      </Card>

      <Card>
        <Text variant="heading">ارتباط با ما</Text>
        <View style={{ marginTop: t.spacing.xs }}>
          <ListRow
            icon={<Phone size={18} color={t.colors.primary} />}
            label="تماس با پشتیبانی"
            onPress={() => open(`tel:${SUPPORT_PHONE}`)}
          />
          <Divider />
          <ListRow
            icon={<Mail size={18} color={t.colors.primary} />}
            label="ایمیل"
            value={SUPPORT_EMAIL}
            onPress={() => open(`mailto:${SUPPORT_EMAIL}`)}
          />
          <Divider />
          <ListRow
            icon={<Globe size={18} color={t.colors.primary} />}
            label="وب‌سایت"
            value="calendro.ir"
            onPress={() => open(WEBSITE)}
          />
        </View>
      </Card>

      <Card>
        <Text variant="heading">اطلاعات فنی</Text>
        <View style={{ gap: t.spacing.xs, marginTop: t.spacing.sm }}>
          <Row label="سرور" value={API_URL.replace('https://', '')} />
          <Divider />
          <Row label="نسخه برنامه" value={toPersianDigits(version)} />
        </View>
        <Text variant="tiny" tone="muted" style={{ marginTop: t.spacing.sm }}>
          هنگام گزارش مشکل، این اطلاعات را برای پشتیبانی ارسال کنید.
        </Text>
      </Card>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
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