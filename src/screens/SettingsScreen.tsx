import React from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Avatar, Card, Divider, List, Text } from 'react-native-paper';

import { AppLogo } from '../components/AppLogo';
import { useAuth } from '../context/AuthContext';
import { palette } from '../theme/colors';

export const SettingsScreen = () => {
  const { user, logout } = useAuth();

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map(part => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : user?.email?.slice(0, 2).toUpperCase();

  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = React.useState(false);

  return (
    <View style={styles.container}>
      <View style={styles.headerGradient}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleRow}>
              <Text variant="headlineMedium" style={styles.title}>
                Settings
              </Text>
            </View>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Manage your preferences
            </Text>
          </View>
          <AppLogo size={50} variant="white" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.profileCard}>
          <Card.Content style={styles.profileContent}>
            <Avatar.Text
              label={initials ?? 'TM'}
              size={64}
              style={styles.avatar}
              labelStyle={styles.avatarLabel}
            />
            <View style={styles.profileInfo}>
              <Text variant="titleLarge" style={styles.profileName}>
                {user?.displayName ?? 'TaskMate User'}
              </Text>
              <Text variant="bodyMedium" style={styles.profileEmail}>
                {user?.email}
              </Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              App Preferences
            </Text>
            <Divider style={styles.divider} />
            <List.Item
              title="Notifications"
              description="Receive reminders for your tasks"
              left={props => (
                <List.Icon
                  {...props}
                  icon="bell-outline"
                  color={palette.primary}
                />
              )}
              right={() => (
                <Switch
                  value={notificationsEnabled}
                  onValueChange={setNotificationsEnabled}
                  thumbColor={notificationsEnabled ? palette.primary : palette.textMuted}
                />
              )}
            />
            <List.Item
              title="Dark Mode"
              description="Switch to dark theme"
              left={props => (
                <List.Icon
                  {...props}
                  icon="theme-light-dark"
                  color={palette.primary}
                />
              )}
              right={() => (
                <Switch
                  value={darkModeEnabled}
                  onValueChange={setDarkModeEnabled}
                  thumbColor={darkModeEnabled ? palette.primary : palette.textMuted}
                />
              )}
            />
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Task Management
            </Text>
            <Divider style={styles.divider} />
            <List.Item
              title="Auto-remove Overdue"
              description="Automatically delete overdue tasks"
            />
            <List.Item
              title="Default Priority"
              description="Set default priority for new tasks"
              left={props => (
                <List.Icon
                  {...props}
                  icon="flag-outline"
                  color={palette.primary}
                />
              )}
              right={() => (
                <Text variant="bodyMedium" style={styles.settingValue}>
                  Medium
                </Text>
              )}
            />
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              About
            </Text>
            <Divider style={styles.divider} />
            <List.Item
              title="App Version"
              description="Current version of TaskMate"
              left={props => (
                <List.Icon
                  {...props}
                  icon="information-outline"
                  color={palette.primary}
                />
              )}
              right={() => (
                <Text variant="bodyMedium" style={styles.settingValue}>
                  1.0.0
                </Text>
              )}
            />
            <List.Item
              title="Help & Support"
              description="Get help and report issues"
            />
            <List.Item
              title="Privacy Policy"
              description="Read our privacy policy"
            />
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <List.Item
              title="Sign Out"
              description="Sign out of your account"
              titleStyle={styles.signOutTitle}
              left={props => (
                <List.Icon
                  {...props}
                  icon="logout-variant"
                  color={palette.error}
                />
              )}
              onPress={logout}
            />
          </Card.Content>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  headerGradient: {
    backgroundColor: palette.primary,
    paddingTop: 16,
    paddingBottom: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    elevation: 6,
    shadowColor: palette.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  title: {
    fontWeight: '800',
    color: palette.surface,
    fontSize: 28,
    letterSpacing: 0.5,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: 15,
    fontWeight: '500',
  },
  content: {
    padding: 24,
    paddingTop: 20,
  },
  profileCard: {
    borderRadius: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  avatar: {
    backgroundColor: palette.primary,
    marginRight: 16,
  },
  avatarLabel: {
    fontSize: 24,
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontWeight: '700',
    color: palette.text,
    marginBottom: 4,
  },
  profileEmail: {
    color: palette.textMuted,
  },
  sectionCard: {
    borderRadius: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontWeight: '700',
    color: palette.text,
    marginBottom: 12,
  },
  divider: {
    marginBottom: 8,
  },
  settingValue: {
    color: palette.textMuted,
    fontWeight: '600',
  },
  signOutTitle: {
    color: palette.error,
    fontWeight: '600',
  },
});

