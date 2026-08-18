import { View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export type BadgeProps = {
  label: string;
  tone?: BadgeTone;
  /** Small dot before the label — useful for appointment status lists. */
  dot?: boolean;
};

export function Badge({ label, tone = 'neutral', dot = false }: BadgeProps) {
  const t = useTheme();

  const map: Record<BadgeTone, { bg: string; fg: string }> = {
    neutral: { bg: t.colors.surfaceAlt, fg: t.colors.textSecondary },
    primary: { bg: t.colors.primarySoft, fg: t.colors.primary },
    accent: { bg: t.colors.accentSoft, fg: t.colors.accent },
    success: { bg: t.colors.successSoft, fg: t.colors.success },
    warning: { bg: t.colors.warningSoft, fg: t.colors.warning },
    danger: { bg: t.colors.dangerSoft, fg: t.colors.danger },
    info: { bg: t.colors.infoSoft, fg: t.colors.info },
  };

  const c = map[tone];

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.spacing.xxs,
        alignSelf: 'flex-start',
        backgroundColor: c.bg,
        borderRadius: t.radius.full,
        paddingHorizontal: t.spacing.sm,
        paddingVertical: 4,
      }}
    >
      {dot ? (
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: c.fg,
          }}
        />
      ) : null}
      <Text variant="tiny" style={{ color: c.fg }}>
        {label}
      </Text>
    </View>
  );
}