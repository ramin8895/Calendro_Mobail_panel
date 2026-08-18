import { ChevronLeft } from 'lucide-react-native';
import { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

export type ListRowProps = {
  icon?: ReactNode;
  label: string;
  /** Secondary text on the left side of the row. */
  value?: string;
  /** Small caption under the label. */
  hint?: string;
  onPress?: () => void;
  /** Renders the label in danger tone for destructive actions. */
  destructive?: boolean;
  /** Replaces the chevron — e.g. a Switch. */
  accessory?: ReactNode;
};

export function ListRow({
  icon,
  label,
  value,
  hint,
  onPress,
  destructive,
  accessory,
}: ListRowProps) {
  const t = useTheme();

  const content = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.spacing.sm,
        minHeight: 52,
        paddingVertical: t.spacing.xs,
      }}
    >
      {icon ? <View style={{ width: 22, alignItems: 'center' }}>{icon}</View> : null}

      <View style={{ flex: 1 }}>
        <Text variant="body" tone={destructive ? 'danger' : 'default'}>
          {label}
        </Text>
        {hint ? (
          <Text variant="tiny" tone="muted" style={{ marginTop: 2 }}>
            {hint}
          </Text>
        ) : null}
      </View>

      {value ? (
        <Text variant="caption" tone="muted" numberOfLines={1} style={{ maxWidth: 140 }}>
          {value}
        </Text>
      ) : null}

      {accessory ?? (onPress ? <ChevronLeft size={18} color={t.colors.textMuted} /> : null)}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {content}
    </Pressable>
  );
}