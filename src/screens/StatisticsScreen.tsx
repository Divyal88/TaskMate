import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { isPast, isToday } from 'date-fns';

import { AppLogo } from '../components/AppLogo';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { palette } from '../theme/colors';

export const StatisticsScreen = () => {
  const { user } = useAuth();
  const { tasks } = useTasks(user?.uid);

  const stats = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter(t => t.status === 'pending').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const done = tasks.filter(t => t.status === 'done').length;
    const overdue = tasks.filter(t => {
      if (t.status === 'done' || !t.dueDate) return false;
      const dueDate = new Date(t.dueDate);
      return isPast(dueDate) && !isToday(dueDate);
    }).length;

    const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

    // Category breakdown
    const categoryStats: Record<string, number> = {};
    tasks.forEach(task => {
      categoryStats[task.category] = (categoryStats[task.category] || 0) + 1;
    });

    // Priority breakdown
    const priorityStats = {
      high: tasks.filter(t => t.priority === 'high').length,
      medium: tasks.filter(t => t.priority === 'medium' || !t.priority).length,
      low: tasks.filter(t => t.priority === 'low').length,
    };

    // Weekly completion trend (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toDateString();
    });

    const weeklyTrend = last7Days.map(day => {
      const dayTasks = tasks.filter(t => {
        if (!t.createdAt) return false;
        const createdDate = new Date(t.createdAt as any);
        return createdDate.toDateString() === day;
      });
      return {
        date: day,
        count: dayTasks.length,
        completed: dayTasks.filter(t => t.status === 'done').length,
      };
    }).reverse();

    return {
      total,
      pending,
      inProgress,
      done,
      overdue,
      completionRate,
      categoryStats,
      priorityStats,
      weeklyTrend,
    };
  }, [tasks]);

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: 'clipboard-list',
      color: palette.primary,
      bgColor: `${palette.primary}15`,
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: 'clock-outline',
      color: palette.warning,
      bgColor: `${palette.warning}15`,
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: 'play-circle',
      color: '#6366F1',
      bgColor: '#6366F115',
    },
    {
      label: 'Completed',
      value: stats.done,
      icon: 'check-circle',
      color: palette.success,
      bgColor: `${palette.success}15`,
    },
    {
      label: 'Overdue',
      value: stats.overdue,
      icon: 'alert-circle',
      color: palette.error,
      bgColor: `${palette.error}15`,
    },
    {
      label: 'Completion Rate',
      value: `${stats.completionRate}%`,
      icon: 'chart-line',
      color: palette.primary,
      bgColor: `${palette.primary}15`,
    },
  ];

  const categories = Object.entries(stats.categoryStats).sort(
    (a, b) => b[1] - a[1],
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerGradient}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleRow}>
              <Text variant="headlineMedium" style={styles.title}>
                Statistics
              </Text>
            </View>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Your productivity insights
            </Text>
          </View>
          <AppLogo size={50} variant="white" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsGrid}>
          {statCards.map((stat, index) => (
            <Card key={index} style={[styles.statCard, { backgroundColor: stat.bgColor }]}>
              <Card.Content style={styles.statCardContent}>
                <View style={[styles.statIconContainer, { backgroundColor: `${stat.color}20` }]}>
                </View>
                <Text variant="headlineLarge" style={[styles.statValue, { color: stat.color }]}>
                  {stat.value}
                </Text>
                <Text variant="labelMedium" style={styles.statLabel}>
                  {stat.label}
                </Text>
              </Card.Content>
            </Card>
          ))}
        </View>

        {categories.length > 0 && (
          <Card style={styles.sectionCard}>
            <Card.Content>
              <View style={styles.sectionHeader}>
                <Text variant="titleLarge" style={styles.sectionTitle}>
                  Tasks by Category
                </Text>
              </View>
              <View style={styles.categoryList}>
                {categories.map(([category, count]) => {
                  const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                  const categoryColors: Record<string, string> = {
                    Work: '#6366F1',
                    Personal: '#EC4899',
                    Health: '#10B981',
                    Errands: '#F59E0B',
                    Ideas: '#8B5CF6',
                  };
                  const color = categoryColors[category] || palette.primary;

                  return (
                    <View key={category} style={styles.categoryItem}>
                      <View style={styles.categoryInfo}>
                        <Text variant="bodyLarge" style={styles.categoryName}>
                          {category}
                        </Text>
                        <Text variant="bodyMedium" style={styles.categoryCount}>
                          {count} tasks ({percentage}%)
                        </Text>
                      </View>
                      <View style={styles.progressBar}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${percentage}%`, backgroundColor: color },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </Card.Content>
          </Card>
        )}

          <Card style={styles.sectionCard}>
            <Card.Content>
              <View style={styles.sectionHeader}>
              <Text variant="titleLarge" style={styles.sectionTitle}>
                Tasks by Priority
              </Text>
            </View>
            <View style={styles.priorityGrid}>
              <View style={styles.priorityItem}>
                <Text variant="headlineMedium" style={styles.priorityValue}>
                  {stats.priorityStats.high}
                </Text>
                <Text variant="labelMedium" style={styles.priorityLabel}>
                  High
                </Text>
              </View>
              <View style={styles.priorityItem}>
                <Text variant="headlineMedium" style={styles.priorityValue}>
                  {stats.priorityStats.medium}
                </Text>
                <Text variant="labelMedium" style={styles.priorityLabel}>
                  Medium
                </Text>
              </View>
              <View style={styles.priorityItem}>
                <Text variant="headlineMedium" style={styles.priorityValue}>
                  {stats.priorityStats.low}
                </Text>
                <Text variant="labelMedium" style={styles.priorityLabel}>
                  Low
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {stats.weeklyTrend.some(day => day.count > 0) && (
          <Card style={styles.sectionCard}>
            <Card.Content>
              <View style={styles.sectionHeader}>
                <Text variant="titleLarge" style={styles.sectionTitle}>
                  Weekly Activity
                </Text>
              </View>
              <View style={styles.weeklyChart}>
                {stats.weeklyTrend.map((day, index) => {
                  const maxCount = Math.max(...stats.weeklyTrend.map(d => d.count), 1);
                  const height = maxCount > 0 ? (day.count / maxCount) * 100 : 0;
                  const completedHeight = day.count > 0 ? (day.completed / day.count) * 100 : 0;

                  return (
                    <View key={index} style={styles.chartBar}>
                      <View style={styles.barContainer}>
                        <View style={[styles.bar, { height: `${height}%`, backgroundColor: `${palette.primary}30` }]} />
                        <View
                          style={[
                            styles.barCompleted,
                            {
                              height: `${completedHeight}%`,
                              backgroundColor: palette.success,
                            },
                          ]}
                        />
                      </View>
                      <Text variant="labelSmall" style={styles.chartLabel}>
                        {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </Text>
                      <Text variant="labelSmall" style={styles.chartValue}>
                        {day.count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </Card.Content>
          </Card>
        )}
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    width: '47%',
    borderRadius: 20,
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
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontWeight: '800',
    marginBottom: 4,
  },
  statLabel: {
    color: palette.textMuted,
    fontSize: 12,
    fontWeight: '600',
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: '700',
    color: palette.text,
  },
  categoryList: {
    gap: 16,
  },
  categoryItem: {
    marginBottom: 12,
  },
  categoryInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontWeight: '600',
    color: palette.text,
  },
  categoryCount: {
    color: palette.textMuted,
    fontSize: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: palette.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  priorityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  priorityItem: {
    alignItems: 'center',
    flex: 1,
  },
  priorityValue: {
    fontWeight: '800',
    color: palette.text,
    marginTop: 8,
    marginBottom: 4,
  },
  priorityLabel: {
    color: palette.textMuted,
    fontSize: 12,
  },
  weeklyChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    gap: 8,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    width: '100%',
    height: 120,
    justifyContent: 'flex-end',
    marginBottom: 8,
    position: 'relative',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    position: 'absolute',
    bottom: 0,
  },
  barCompleted: {
    width: '100%',
    borderRadius: 4,
    position: 'absolute',
    bottom: 0,
  },
  chartLabel: {
    color: palette.textMuted,
    fontSize: 10,
    marginBottom: 4,
  },
  chartValue: {
    color: palette.text,
    fontWeight: '600',
    fontSize: 11,
  },
});

