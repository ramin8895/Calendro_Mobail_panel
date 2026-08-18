import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme';

import { Sheet } from './Sheet';
import { Text } from './Text';

export type SelectOption<T extends string = string> = {
  label: string;
  value: T;
  /** Optional secondary line, e.g. a description of the category. */
  hint?: string;
};

export type SelectProps<T extends string = string> = {
  label?: string;
  placeholder?: string;
  value?: T | null;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  error?: string;
  /** Sheet heading; falls back to `label`. */
  sheetTitle?: string;
};

export function Select<T extends string = string>({
  label,
  placeholder = 'انتخاب کنید',
  value,
  options,
  onChange,
  error,
  sheetTitle,
}: SelectProps<T>) {
  const t = useTheme();
  const [open, setOpen] = useState(false);

  const selected = options.find((o) => o.value === value);

  return (
    <View style={{ gap: t.spacing.xxs }}>
      {label ? (
        <Text variant="captionMedium" tone="secondary">
          {label}
        </Text>
      ) : null}

      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: t.hitSize.control,
          paddingHorizontal: t.spacing.sm,
          borderRadius: t.radius.md,
          borderWidth: 1.5,
          borderColor: error ? t.colors.danger : t.colors.border,
          backgroundColor: pressed ? t.colors.surfaceAlt : t.colors.surface,
        })}
      >
        <Text
          variant="body"
          tone={selected ? 'default' : 'muted'}
          numberOfLines={1}
          style={{ flex: 1 }}
        >
          {selected?.label ?? placeholder}
        </Text>
        <ChevronDown size={20} color={t.colors.textMuted} />
      </Pressable>

      {error ? (
        <Text variant="tiny" tone="danger">
          {error}
        </Text>
      ) : null}

      <Sheet
        visible={open}
        onClose={() => setOpen(false)}
        title={sheetTitle ?? label}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => {
                onChange(option.value);
                setOpen(false);
              }}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: t.spacing.sm,
                paddingVertical: t.spacing.sm,
                paddingHorizontal: t.spacing.xs,
                borderRadius: t.radius.sm,
                backgroundColor: pressed ? t.colors.surfaceAlt : 'transparent',
              })}
            >
              <View style={{ flex: 1 }}>
                <Text variant={active ? 'bodyMedium' : 'body'}>
                  {option.label}
                </Text>
                {option.hint ? (
                  <Text variant="tiny" tone="muted">
                    {option.hint}
                  </Text>
                ) : null}
              </View>
              {active ? <Check size={20} color={t.colors.primary} /> : null}
            </Pressable>
          );
        })}
      </Sheet>
    </View>
  );
}