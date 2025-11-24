import { useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Chip, IconButton, Text } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { isPast, isToday } from 'date-fns';
import {
  useNavigation,
  type CompositeNavigationProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

import { useAuth } from '../context/AuthContext';
import { AppLogo } from '../components/AppLogo';
import { EmptyState } from '../components/EmptyState';
import { FilterChips } from '../components/FilterChips';
import { SearchBar } from '../components/SearchBar';
import { TaskCard } from '../components/TaskCard';
import { useTasks } from '../hooks/useTasks';
import { deleteTask, updateTask } from '../services/firestore';
import { palette } from '../theme/colors';
import type { AppTabParamList, RootStackParamList } from '../types/navigation';
import type { Task } from '../types/task';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

const categories = ['All', 'Work', 'Personal', 'Health', 'Errands', 'Ideas'];

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<AppTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const HomeScreen = () => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const navigation = useNavigation<HomeNavigationProp>();
  const {
    tasks,
    loading,
  } = useTasks(user?.uid);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedSort, setSelectedSort] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Auto-remove overdue tasks
  useEffect(() => {
    if (!user || tasks.length === 0) {
      return;
    }

    const removeOverdueTasks = async () => {
      const overdueTasks = tasks.filter(task => {
        if (task.status === 'done') {
          return false;
        }
        if (!task.dueDate) {
          return false;
        }
        const dueDate = new Date(task.dueDate);
        return isPast(dueDate) && !isToday(dueDate);
      });

      for (const task of overdueTasks) {
        try {
          await deleteTask(user.uid, task.id);
        } catch (err) {
          console.error('Failed to remove overdue task:', err);
        }
      }
    };

    removeOverdueTasks();
  }, [tasks, user]);

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks;

    // Filter out overdue tasks (they will be auto-removed, but filter for display)
    filtered = filtered.filter(task => {
      if (task.status === 'done') {
        return true;
      }
      if (!task.dueDate) {
        return true;
      }
      const dueDate = new Date(task.dueDate);
      return !isPast(dueDate) || isToday(dueDate);
    });

    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(task => task.category === selectedCategory);
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(task => task.status === selectedStatus);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        task =>
          task.title.toLowerCase().includes(query) ||
          task.description.toLowerCase().includes(query) ||
          task.category.toLowerCase().includes(query),
      );
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      switch (selectedSort) {
        case 'newest':
          return (
            new Date(b.createdAt as any).getTime() -
            new Date(a.createdAt as any).getTime()
          );
        case 'oldest':
          return (
            new Date(a.createdAt as any).getTime() -
            new Date(b.createdAt as any).getTime()
          );
        case 'dueDate':
          return (
            new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
          );
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          const aPriority = priorityOrder[a.priority || 'medium'];
          const bPriority = priorityOrder[b.priority || 'medium'];
          return bPriority - aPriority;
        default:
          return 0;
      }
    });

    return sorted;
  }, [tasks, selectedCategory, selectedStatus, selectedSort, searchQuery]);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleToggleStatus = async (task: Task) => {
    if (!user) {
      return;
    }

    try {
      const nextStatus: Task['status'] =
        task.status === 'pending'
          ? 'in_progress'
          : task.status === 'in_progress'
            ? 'done'
            : 'pending';

      await updateTask(user.uid, task.id, { status: nextStatus });
    } catch (err) {
      console.error(err);
    }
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
      onToggleStatus={() => handleToggleStatus(item)}
    />
  );

  const stats = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const done = tasks.filter(t => t.status === 'done').length;
    const overdue = tasks.filter(t => {
      if (t.status === 'done') return false;
      return new Date(t.dueDate) < new Date();
    }).length;
    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, pending, inProgress, done, overdue, completionRate };
  }, [tasks]);

  return (
    <View style={styles.container}>
      <View style={[styles.headerGradient, { paddingTop: (insets.top || 0) + 18 }] }>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.greetingRow}>
              <Text variant="labelLarge" style={styles.greeting}>
                Hello, {user?.displayName?.split(' ')[0] ?? 'there'}
              </Text>
            </View>
            <View style={styles.titleRow}>
              <Text variant="headlineMedium" style={styles.title}>
                Your Tasks
              </Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <IconButton
              icon="bell-outline"
              iconColor={palette.surface}
              size={24}
              onPress={() => {}}
              style={styles.notificationButton}
              accessibilityLabel="Notifications"
            />
            <View style={styles.logoMini}>
              <AppLogo size={40} variant="white" />
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.statsContainer}
        style={styles.statsScroll}
      >
        <Card style={[styles.statCard, { backgroundColor: '#6366F115' }]}>
          <Text variant="headlineMedium" style={[styles.statValue, { color: '#6366F1' }]}>
            {stats.total}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Total
          </Text>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: '#FFB34715' }]}>
          <Text variant="headlineMedium" style={[styles.statValue, { color: palette.warning }]}>
            {stats.pending}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Pending
          </Text>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: '#6C63FF15' }]}>
          <Text variant="headlineMedium" style={[styles.statValue, { color: palette.primary }]}>
            {stats.inProgress}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Active
          </Text>
        </Card>
        <Card style={[styles.statCard, { backgroundColor: '#34C75915' }]}>
          <Text variant="headlineMedium" style={[styles.statValue, { color: palette.success }]}>
            {stats.done}
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Done
          </Text>
        </Card>
        {stats.overdue > 0 && (
          <Card style={[styles.statCard, { backgroundColor: '#FF3B3015' }]}>
            <Text variant="headlineMedium" style={[styles.statValue, { color: palette.error }]}>
              {stats.overdue}
            </Text>
            <Text variant="labelSmall" style={styles.statLabel}>
              Overdue
            </Text>
          </Card>
        )}
        <Card style={[styles.statCard, { backgroundColor: '#6C63FF20' }]}>
          <MaterialCommunityIcons
            name="chart-line"
            size={24}
            color={palette.primary}
            style={styles.statIcon}
          />
          <Text variant="headlineMedium" style={[styles.statValue, { color: palette.primary }]}>
            {stats.completionRate}%
          </Text>
          <Text variant="labelSmall" style={styles.statLabel}>
            Complete
          </Text>
        </Card>
      </ScrollView>

      <View style={styles.contentWrapper}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        <FilterChips
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedSort={selectedSort}
          onSortChange={setSelectedSort}
        />

        <View style={styles.categorySection}>
        <View style={styles.categoryHeader}>
          <MaterialCommunityIcons
            name="tag-multiple"
            size={20}
            color={palette.textSecondary}
          />
          <Text variant="labelLarge" style={styles.categoryHeaderText}>
            Categories
          </Text>
        </View>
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

        <FlatList
        data={filteredAndSortedTasks}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          filteredAndSortedTasks.length === 0 && styles.listEmptyContent,
        ]}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              title={
                searchQuery.trim()
                  ? 'No tasks found'
                  : 'No tasks yet'
              }
              description={
                searchQuery.trim()
                  ? 'Try adjusting your search or filters.'
                  : 'Create your first task to stay on top of your goals.'
              }
              ctaLabel={searchQuery.trim() ? undefined : 'Add a task'}
              onCtaPress={
                searchQuery.trim()
                  ? undefined
                  : () => navigation.navigate('AddTask')
              }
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  headerContent: {
    flex: 1,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  greeting: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '500',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    color: palette.surface,
    fontWeight: '800',
    fontSize: 28,
    letterSpacing: 0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  notificationButton: {
    margin: 0,
  },
  logoMini: {
    marginLeft: 4,
  },
  statsScroll: {
    maxHeight: 120,
    marginTop: 12,
    marginBottom: 8,
  },
  statsContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    width: 100,
    padding: 16,
    borderRadius: 20,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statIcon: {
    marginBottom: 8,
  },
  statValue: {
    fontWeight: '700',
    marginBottom: 4,
    fontSize: 24,
  },
  statLabel: {
    color: palette.textMuted,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  categorySection: {
    backgroundColor: palette.surface,
    paddingVertical: 12,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },

  contentWrapper: {
    paddingHorizontal: 24,
    marginTop: 8,
    flex: 1,
    backgroundColor: 'transparent',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  categoryHeaderText: {
    color: palette.text,
    fontWeight: '700',
    fontSize: 14,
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
    backgroundColor: palette.primary,
    borderColor: palette.primary,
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

