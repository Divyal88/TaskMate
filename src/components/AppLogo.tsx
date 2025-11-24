import { StyleSheet, View } from 'react-native';

import { palette } from '../theme/colors';

interface AppLogoProps {
  size?: number;
  showText?: boolean;
  variant?: 'default' | 'white' | 'gradient';
}

export const AppLogo = ({
  size = 60,
  showText = false,
  variant = 'default',
}: AppLogoProps) => {
  const iconColor =
    variant === 'white'
      ? '#FFFFFF'
      : variant === 'gradient'
        ? palette.primary
        : palette.primary;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.logoContainer,
          {
            width: size,
            height: size,
            borderRadius: size * 0.3,
            backgroundColor:
              variant === 'white'
                ? 'rgba(255, 255, 255, 0.2)'
                : variant === 'gradient'
                  ? `${palette.primary}15`
                  : `${palette.primary}15`,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  textContainer: {
    marginTop: 8,
  },
  textIcon: {
    opacity: 0.8,
  },
});

