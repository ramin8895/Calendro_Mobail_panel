import { ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';

import { Button } from './Button';
import { Text } from './Text';

export type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/**
 * Every list must render this when empty — never an empty white screen.
 */
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const t = useTheme();

  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: t.spacing.xxxl,
        paddingHorizontal: t.spacing.lg,
        gap: t.spacing.sm,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: t.radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: t.colors.primarySoft,
            marginBottom: t.spacing.xxs,
          }}
        >
          {icon}
        </View>
      ) : null}

      <Text variant="heading" center>
        {title}
      </Text>

      {description ? (
        <Text variant="caption" tone="muted" center>
          {description}
        </Text>
      ) : null}

      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="primary"
          size="sm"
          fullWidth={false}
          style={{ marginTop: t.spacing.xs }}
        />
      ) : null}
    </View>
  );
}