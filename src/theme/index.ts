import { MD3LightTheme, type MD3Theme } from 'react-native-paper';

import { palette } from './colors';

export const theme: MD3Theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.primary,
    primaryContainer: `${palette.primary}15`,
    secondary: palette.accent,
    background: palette.background,
    surface: palette.surface,
    surfaceVariant: palette.border,
    outline: palette.border,
    onPrimary: palette.surface,
    onSurface: palette.text,
    onSurfaceVariant: palette.textSecondary,
  },
  roundness: 16,
};

