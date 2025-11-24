import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Card, Chip, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AppLogo } from '../components/AppLogo';
import { EmptyState } from '../components/EmptyState';
import { TaskCard } from '../components/TaskCard';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { palette } from '../theme/colors';
import type { RootStackParamList } from '../types/navigation';
import type { Task } from '../types/task';

type CompletedNavigation = NativeStackNavigationProp<RootStackParamList>;

export const CompletedScreen = () => {
  const { user } = useAuth();
  const { tasks, loading } = useTasks(user?.uid);
  const navigation = useNavigation<CompletedNavigation>();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const completedTasks = useMemo(() => {
    let filtered = tasks.filter(task => task.status === 'done');

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(task => task.category === selectedCategory);
    }

    return filtered.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt as any).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt as any).getTime() : 0;
      return dateB - dateA;
    });
  }, [tasks, selectedCategory]);

  const categories = useMemo(() => {
    const uniqueCategories = new Set(
      tasks.filter(t => t.status === 'done').map(t => t.category),
    );
    return ['All', ...Array.from(uniqueCategories).sort()];
  }, [tasks]);

  const stats = useMemo(() => {
    const total = completedTasks.length;
    const thisWeek = completedTasks.filter(task => {
      if (!task.createdAt) return false;
      const taskDate = new Date(task.createdAt as any);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return taskDate >= weekAgo;
    }).length;
    const thisMonth = completedTasks.filter(task => {
      if (!task.createdAt) return false;
      const taskDate = new Date(task.createdAt as any);
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return taskDate >= monthAgo;
    }).length;

    return { total, thisWeek, thisMonth };
  }, [completedTasks]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const renderItem = ({ item }: { item: Task }) => (
    <TaskCard
      task={item}
      onPress={() =>
        navigation.navigate('TaskDetails', {
          taskId: item.id,
          initialTask: item,
        })
      }
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerGradient}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleRow}>
              <Text variant="headlineMedium" style={styles.title}>
                Completed
              </Text>
            </View>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Your accomplished tasks
            </Text>
          </View>
          <AppLogo size={50} variant="white" />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.statsScroll}
        style={styles.statsContainer}
      >
        <Card style={[styles.statCard, { backgroundColor: `${palette.success}15` }]}>
          <Card.Content style={styles.statCardContent}>
            <Text variant="headlineMedium" style={[styles.statValue, { color: palette.success }]}>
              {stats.total}
            </Text>
            <Text variant="labelSmall" style={styles.statLabel}>
              Total Completed
            </Text>
          </Card.Content>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: `${palette.primary}15` }]}>
          <Card.Content style={styles.statCardContent}>
            <Text variant="headlineMedium" style={[styles.statValue, { color: palette.primary }]}>
              {stats.thisWeek}
            </Text>
            <Text variant="labelSmall" style={styles.statLabel}>
              This Week
            </Text>
          </Card.Content>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: `${palette.warning}15` }]}>
          <Card.Content style={styles.statCardContent}>
            <Text variant="headlineMedium" style={[styles.statValue, { color: palette.warning }]}>
              {stats.thisMonth}
            </Text>
            <Text variant="labelSmall" style={styles.statLabel}>
              This Month
            </Text>
          </Card.Content>
        </Card>
      </ScrollView>

      {categories.length > 1 && (
        <View style={styles.categorySection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}
          >
            {categories.map(category => {
              const categoryIcons: Record<string, string> = {
                All: 'view-grid',
                Work: 'briefcase',
                Personal: 'heart',
                Health: 'medical-bag',
                Errands: 'cart',
                Ideas: 'lightbulb',
              };
              return (
                <Chip
                  key={category}
                  selected={selectedCategory === category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.categoryChip,
                    selectedCategory === category && styles.categoryChipActive,
                  ]}
                  textStyle={
                    selectedCategory === category
                      ? styles.categoryChipTextActive
                      : styles.categoryChipText
                  }
                  icon={categoryIcons[category] || 'tag'}
                  compact
                >
                  {category}
                </Chip>
              );
            })}
          </ScrollView>
        </View>
      )}

      <FlatList
        data={completedTasks}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          completedTasks.length === 0 && styles.listEmptyContent,
        ]}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              title="No completed tasks yet"
              description="Complete your tasks to see them here!"
              ctaLabel="View Active Tasks"
              onCtaPress={() => {}}
            />
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.primary}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  headerGradient: {
    backgroundColor: palette.success,
    paddingTop: 16,
    paddingBottom: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    elevation: 6,
    shadowColor: palette.success,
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
  statsContainer: {
    maxHeight: 120,
    marginTop: 16,
  },
  statsScroll: {
    paddingHorizontal: 24,
    gap: 12,
  },
  statCard: {
    borderRadius: 16,
    minWidth: 140,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statCardContent: {
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    color: palette.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  categorySection: {
    backgroundColor: palette.surface,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  categoryRow: {
    paddingHorizontal: 24,
    gap: 10,
  },
  categoryChip: {
    backgroundColor: palette.background,
    borderWidth: 1.5,
    borderColor: palette.border,
    marginRight: 8,
    height: 36,
  },
  categoryChipActive: {
    backgroundColor: palette.success,
    borderColor: palette.success,
  },
  categoryChipText: {
    color: palette.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryChipTextActive: {
    color: palette.surface,
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  listEmptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});

