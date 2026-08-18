import { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

export type ScreenProps = {
  children: ReactNode;
  /** Wrap content in a ScrollView. Never use with a FlatList inside. */
  scroll?: boolean;
  /** Apply the standard horizontal page padding. */
  padded?: boolean;
  /** Lift content above the keyboard — turn on for any screen with inputs. */
  keyboardAvoiding?: boolean;
  /**
   * Which sides get safe-area padding.
   * Inside a tab navigator pass ['top'] — the tab bar already handles the
   * bottom inset, and applying it twice adds a dead strip above the bar.
   */
  edges?: readonly Edge[];
  /** Sticky element pinned to the bottom, outside the scroll area. */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  scroll = false,
  padded = true,
  keyboardAvoiding = false,
  edges = ['top', 'bottom'],
  footer,
  contentStyle,
}: ScreenProps) {
  const t = useTheme();

  const padding: ViewStyle = padded
    ? { paddingHorizontal: t.spacing.md, paddingVertical: t.spacing.md }
    : {};

  const body = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[
        padding,
        { paddingBottom: t.spacing.xxxl, gap: t.spacing.md },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, gap: t.spacing.md }, padding, contentStyle]}>
      {children}
    </View>
  );

  const inner = (
    <>
      {body}
      {footer ? (
        <View
          style={{
            paddingHorizontal: t.spacing.md,
            paddingTop: t.spacing.sm,
            paddingBottom: t.spacing.sm,
            borderTopWidth: 1,
            borderTopColor: t.colors.divider,
            backgroundColor: t.colors.surface,
          }}
        >
          {footer}
        </View>
      ) : null}
    </>
  );

  return (
    <SafeAreaView
      edges={edges}
      style={{ flex: 1, backgroundColor: t.colors.background }}
    >
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {inner}
        </KeyboardAvoidingView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}