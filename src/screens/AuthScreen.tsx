import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput } from 'react-native-paper';

import { AppLogo } from '../components/AppLogo';
import { GradientBackground } from '../components/GradientBackground';
import { useAuth } from '../context/AuthContext';
import { palette } from '../theme/colors';

type AuthMode = 'login' | 'signup';

export const AuthScreen = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMode = () =>
    setMode(current => (current === 'login' ? 'signup' : 'login'));

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(email, password, name);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const ctaLabel = mode === 'login' ? 'Sign in' : 'Create account';
  const hintLabel =
    mode === 'login'
      ? "Don't have an account?"
      : 'Already have an account?';

  return (
    <GradientBackground variant="primary" style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.logoSection}>
          <AppLogo size={80} variant="white" />
          <View style={styles.titleContainer}>
            <Text variant="headlineLarge" style={styles.title}>
              TaskMate
            </Text>
            <Text variant="bodyLarge" style={styles.subtitle}>
              Your personal productivity companion
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text variant="titleLarge" style={styles.cardTitle}>
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </Text>
          </View>

          {mode === 'signup' ? (
            <TextInput
              label="Full Name"
              value={name}
              mode="outlined"
              style={styles.input}
              onChangeText={setName}
              left={<TextInput.Icon icon="account-circle" />}
              placeholder="Enter your full name"
              autoCapitalize="words"
            />
          ) : null}

          <TextInput
            label="Email Address"
            value={email}
            autoCapitalize="none"
            keyboardType="email-address"
            mode="outlined"
            style={styles.input}
            onChangeText={setEmail}
            left={<TextInput.Icon icon="email-outline" />}
            placeholder="your.email@example.com"
            textContentType="emailAddress"
          />

          <TextInput
            label="Password"
            value={password}
            mode="outlined"
            secureTextEntry={!showPassword}
            style={styles.input}
            onChangeText={setPassword}
            left={<TextInput.Icon icon="lock-outline" />}
            placeholder="Enter your password"
            right={
              password.length > 0 ? (
                <TextInput.Icon
                  icon={showPassword ? 'eye-off' : 'eye'}
                  onPress={() => setShowPassword(!showPassword)}
                />
              ) : undefined
            }
            textContentType={mode === 'login' ? 'password' : 'newPassword'}
          />

          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.button}
            loading={submitting}
            disabled={submitting}
            icon={mode === 'login' ? 'login' : 'account-plus'}
            contentStyle={styles.buttonContent}
          >
            {ctaLabel}
          </Button>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text variant="bodySmall" style={styles.dividerText}>
              OR
            </Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            mode="text"
            onPress={toggleMode}
            labelStyle={styles.hintLabel}
            disabled={submitting}
            icon={mode === 'login' ? 'account-plus' : 'login'}
          >
            {hintLabel}
          </Button>

          <HelperText type="error" visible={!!error} style={styles.errorText}>
            {error}
          </HelperText>
        </View>

        <View style={styles.footer}>
          <Text variant="bodySmall" style={styles.footerText}>
            Secure & Private
          </Text>
        </View>
      </View>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  titleContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  title: {
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  card: {
    borderRadius: 28,
    padding: 28,
    backgroundColor: '#FFFFFF',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  cardTitle: {
    fontWeight: '700',
    color: palette.text,
  },
  input: {
    backgroundColor: '#FFFFFF',
  },
  button: {
    marginTop: 8,
    borderRadius: 12,
    elevation: 2,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: palette.border,
  },
  dividerText: {
    marginHorizontal: 16,
    color: palette.textMuted,
    fontWeight: '600',
  },
  hintLabel: {
    color: palette.primary,
    fontWeight: '600',
  },
  errorText: {
    marginTop: -8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
});

