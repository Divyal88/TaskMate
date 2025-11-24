import { StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { palette } from '../theme/colors';

interface EmptyStateProps {
  title: string;
  description: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
}

export const EmptyState = ({
  title,
  description,
  ctaLabel,
  onCtaPress,
}: EmptyStateProps) => (
  <View style={styles.container}>
    <View style={styles.illustrationContainer}>
      <View style={styles.backgroundCircle1} />
      <View style={styles.backgroundCircle2} />
      <View style={styles.backgroundCircle3} />
      <View style={styles.iconWrapper}>
        <View style={styles.iconBackground} />
        <View style={styles.decorativeDots}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>
      </View>
    </View>
    
    <View style={styles.content}>
      <Text variant="headlineSmall" style={styles.title}>
        {title}
      </Text>
      <Text variant="bodyLarge" style={styles.description}>
        {description}
      </Text>
      
      {ctaLabel && onCtaPress ? (
        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={onCtaPress}
            style={styles.button}
            icon="plus-circle"
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            {ctaLabel}
          </Button>
          <View style={styles.hintContainer}>
            <Text variant="bodySmall" style={styles.hintText}>
              Tap to get started
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    minHeight: 320,
  },
  illustrationContainer: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    position: 'relative',
  },
  backgroundCircle1: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: `${palette.primary}08`,
    top: 6,
    left: 8,
  },
  backgroundCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: `${palette.primary}12`,
    top: 20,
    right: 12,
  },
  backgroundCircle3: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${palette.primary}15`,
    bottom: 12,
    left: 18,
  },
  iconWrapper: {
    position: 'relative',
    zIndex: 1,
  },
  iconBackground: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: `${palette.primary}10`,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: `${palette.primary}20`,
  },
  decorativeDots: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primary,
  },
  dot1: {
    top: -10,
    right: 20,
  },
  dot2: {
    bottom: 10,
    left: -15,
  },
  dot3: {
    top: 30,
    right: -20,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    color: palette.text,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
    fontSize: 22,
    letterSpacing: 0.3,
  },
  description: {
    textAlign: 'center',
    color: palette.textMuted,
    marginBottom: 24,
    lineHeight: 22,
    fontSize: 14,
    paddingHorizontal: 10,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    borderRadius: 16,
    elevation: 4,
    shadowColor: palette.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    paddingHorizontal: 8,
  },
  buttonContent: {
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
  },
  hintText: {
    color: palette.textMuted,
    fontSize: 12,
    fontStyle: 'italic',
  },
});

