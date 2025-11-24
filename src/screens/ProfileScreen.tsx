import { StyleSheet, View } from 'react-native';
import { Avatar, Button, Card, Divider, Text } from 'react-native-paper';
import { format } from 'date-fns';

import { AppLogo } from '../components/AppLogo';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { palette } from '../theme/colors';

export const ProfileScreen = () => {
  const { user, logout } = useAuth();
  const { tasks } = useTasks(user?.uid);

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map(part => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : user?.email?.slice(0, 2).toUpperCase();

  const stats = [
    { label: 'Total', value: tasks.length },
    { label: 'Active', value: tasks.filter(task => task.status !== 'done').length },
    { label: 'Done', value: tasks.filter(task => task.status === 'done').length },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headerGradient}>
        <View style={styles.headerContent}>
          <View style={styles.logoSection}>
            <AppLogo size={70} variant="white" />
          </View>
          <Card style={styles.profileCard}>
            <View style={styles.headerRow}>
              <Avatar.Text
                label={initials ?? 'TM'}
                size={80}
                style={styles.avatar}
                labelStyle={styles.avatarLabel}
              />
              <View style={styles.userInfo}>
                <View style={styles.nameRow}>
                  <Text variant="headlineSmall" style={styles.name}>
                    {user?.displayName ?? 'TaskMate user'}
                  </Text>
                </View>
                <View style={styles.emailRow}>
                  <Text variant="bodyMedium" style={styles.email}>
                    {user?.email}
                  </Text>
                </View>
                <View style={styles.memberSince}>
                  <Text variant="bodySmall" style={styles.joined}>
                    Member since{' '}
                    {user?.metadata?.creationTime
                      ? format(new Date(user.metadata.creationTime), 'MMM yyyy')
                      : 'today'}
                  </Text>
                </View>
              </View>
            </View>
          </Card>
        </View>
      </View>

      <Card style={styles.statsCard}>
        <View style={styles.statsHeader}>
          <Text variant="titleMedium" style={styles.statsTitle}>
            Your Statistics
          </Text>
        </View>
        <Divider style={styles.divider} />
        <View style={styles.statsRow}>
          {stats.map((stat, index) => {
            const statColors = ['#6366F1', palette.warning, palette.success];
            return (
              <View key={stat.label} style={styles.stat}>
                <View
                  style={[
                    styles.statIconContainer,
                    {
                      backgroundColor: `${statColors[index]}15`,
                    },
                  ]}
                >
                </View>
                <Text
                  variant="headlineLarge"
                  style={[
                    styles.statValue,
                    {
                      color: statColors[index],
                    },
                  ]}
                >
                  {stat.value}
                </Text>
                <Text variant="labelMedium" style={styles.statLabel}>
                  {stat.label}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

        <Button
          mode="outlined"
          style={styles.button}
          onPress={logout}
          textColor={palette.error}
          icon="logout-variant"
          contentStyle={styles.buttonContent}
        >
          Sign Out
        </Button>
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
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  profileCard: {
    borderRadius: 24,
    padding: 24,
    backgroundColor: palette.surface,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  headerRow: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: palette.primary,
    elevation: 2,
  },
  avatarLabel: {
    fontSize: 32,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  name: {
    color: palette.text,
    fontWeight: '700',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  email: {
    color: palette.textSecondary,
    flex: 1,
  },
  memberSince: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  joined: {
    color: palette.textMuted,
    fontSize: 12,
  },
  statsCard: {
    borderRadius: 24,
    padding: 24,
    backgroundColor: palette.surface,
    margin: 24,
    marginTop: -10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  statsTitle: {
    color: palette.text,
    fontWeight: '700',
  },
  divider: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontWeight: '700',
    fontSize: 28,
  },
  statLabel: {
    color: palette.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 11,
    fontWeight: '600',
  },
  button: {
    marginHorizontal: 24,
    marginTop: 8,
    marginBottom: 24,
    borderRadius: 12,
    borderColor: palette.error,
  },
  buttonContent: {
    paddingVertical: 8,
  },
});

