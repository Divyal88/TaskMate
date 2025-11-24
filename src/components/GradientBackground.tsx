import { StyleSheet, View } from 'react-native';

import { palette } from '../theme/colors';

interface GradientBackgroundProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warm' | 'cool';
  style?: any;
}

export const GradientBackground = ({
  children,
  variant = 'primary',
  style,
}: GradientBackgroundProps) => {
  const backgroundColor = {
    primary: palette.primary,
    secondary: '#FF6584',
    success: '#34C759',
    warm: '#FF6B6B',
    cool: '#4ECDC4',
  }[variant];

  return (
    <View style={[styles.container, { backgroundColor }, style]}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <View style={styles.circle3} />
      <View style={styles.overlay}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  circle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    top: -100,
    right: -50,
  },
  circle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    bottom: -50,
    left: -30,
  },
  circle3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    top: '40%',
    right: '10%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
});

