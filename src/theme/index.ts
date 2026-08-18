import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { Theme, useTheme } from '@/theme/ThemeProvider';

export * from '@/theme/tokens';
export { ThemeProvider, useTheme, useThemeMode } from '@/theme/ThemeProvider';
export type { Theme, ThemeMode } from '@/theme/ThemeProvider';

/**
 * Builds a theme-aware StyleSheet hook.
 *
 *   const useStyles = createStyles((t) => ({
 *     card: { backgroundColor: t.colors.surface, padding: t.spacing.md },
 *   }));
 *
 *   function Card() {
 *     const s = useStyles();
 *     return <View style={s.card} />;
 *   }
 *
 * Styles are memoized per color scheme, so switching light/dark rebuilds them
 * once instead of on every render.
 */
export function createStyles<T extends StyleSheet.NamedStyles<T>>(
  factory: (theme: Theme) => T,
) {
  return function useStyles(): T {
    const theme = useTheme();
    return useMemo(() => StyleSheet.create(factory(theme)), [theme]);
  };
}