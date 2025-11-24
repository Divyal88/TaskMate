import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { format, isPast, isToday } from 'date-fns';
import { Button, Card, Chip, IconButton, Text } from 'react-native-paper';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { DatePickerInput } from '../components/DatePickerInput';
import { useAuth } from '../context/AuthContext';
import { deleteTask, subscribeToTask, updateTask } from '../services/firestore';
import { palette } from '../theme/colors';
import type { RootStackParamList } from '../types/navigation';
import type { Task, TaskPriority, TaskStatus } from '../types/task';

type TaskDetailsRoute = RouteProp<RootStackParamList, 'TaskDetails'>;
type TaskDetailsNavigation = NativeStackNavigationProp<
  RootStackParamList,
  'TaskDetails'
>;

const statusOptions: { label: string; value: TaskStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

const priorityOptions: { label: string; value: TaskPriority; color: string }[] = [
  { label: 'Low', value: 'low', color: '#10B981' },
  { label: 'Medium', value: 'medium', color: '#F59E0B' },
  { label: 'High', value: 'high', color: '#EF4444' },
];

export const TaskDetailsScreen = () => {
  const { user } = useAuth();
  const route = useRoute<TaskDetailsRoute>();
  const navigation = useNavigation<TaskDetailsNavigation>();
  const [task, setTask] = useState<Task | null>(
    route.params.initialTask ?? null,
  );
  const [loading, setLoading] = useState(!route.params.initialTask);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setTask(null);
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToTask(
      user.uid,
      route.params.taskId,
      nextTask => {
        setTask(nextTask);
        setLoading(false);
      },
      err => {
        setError(err.message);
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [route.params.taskId, user]);

  const handleStatusChange = async (value: TaskStatus) => {
    if (!user) {
      return;
    }
    setSaving(true);
    await updateTask(user.uid, route.params.taskId, { status: value });
    setSaving(false);
  };

  const handlePriorityChange = async (value: TaskPriority) => {
    if (!user) {
      return;
    }
    setSaving(true);
    await updateTask(user.uid, route.params.taskId, { priority: value });
    setSaving(false);
  };

  const handleDueDateChange = async (dateString: string) => {
    if (!user) {
      return;
    }
    setSaving(true);
    try {
      await updateTask(user.uid, route.params.taskId, { dueDate: dateString });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update due date');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!user) {
      return;
    }

    Alert.alert('Delete task', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTask(user.uid, route.params.taskId);
          navigation.goBack();
        },
      },
    ]);
  };

  // All hooks must be called before any conditional returns
  const humanDate = useMemo(() => {
    if (!task?.dueDate) {
      return '';
    }

    return format(new Date(task.dueDate), 'MMMM d, yyyy');
  }, [task?.dueDate]);

  const isOverdue = useMemo(() => {
    if (!task?.dueDate || task.status === 'done') {
      return false;
    }
    const dueDate = new Date(task.dueDate);
    return isPast(dueDate) && !isToday(dueDate);
  }, [task?.dueDate, task?.status]);

  const isDueToday = useMemo(() => {
    if (!task?.dueDate || task.status === 'done') {
      return false;
    }
    return isToday(new Date(task.dueDate));
  }, [task?.dueDate, task?.status]);

  const statusColor = useMemo(() => {
    if (!task) {
      return palette.primary;
    }

    if (isOverdue) {
      return palette.error;
    }

    switch (task.status) {
      case 'pending':
        return palette.warning;
      case 'in_progress':
        return palette.primary;
      case 'done':
        return palette.success;
      default:
        return palette.primary;
    }
  }, [task?.status, isOverdue]);

  const categoryColorMap: Record<string, string> = {
    Work: '#6366F1',
    Personal: '#EC4899',
    Health: '#10B981',
    Errands: '#F59E0B',
    Ideas: '#8B5CF6',
  };

  // Early return AFTER all hooks
  if (loading || !task) {
    return (
      <View style={styles.emptyState}>
        <Text>{loading ? 'Loading...' : error ?? 'Task not found.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Card style={styles.card}>
        <View style={[styles.statusBar, { backgroundColor: statusColor }]} />
        
        <View style={styles.header}>
          <Chip
            icon="tag"
            style={[
              styles.categoryChip,
              { backgroundColor: `${categoryColorMap[task.category] || palette.primary}15` },
            ]}
            textStyle={{
              color: categoryColorMap[task.category] || palette.primary,
            }}
          >
            {task.category}
          </Chip>
          <Text variant="headlineSmall" style={styles.title}>
            {task.title}
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="labelLarge" style={styles.sectionLabel}>
              Description
            </Text>
          </View>
          <Text variant="bodyLarge" style={styles.description}>
            {task.description || 'No additional notes provided.'}
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="labelLarge" style={styles.sectionLabel}>
              Due Date
            </Text>
          </View>
          <DatePickerInput
            label="Due Date"
            value={task.dueDate}
            onChange={handleDueDateChange}
            mode="date"
          />
          {isOverdue && (
            <View style={styles.overdueBanner}>
              <Text variant="bodyMedium" style={styles.overdueText}>
                This task is overdue! The task will be automatically removed.
              </Text>
            </View>
          )}
          {isDueToday && !isOverdue && (
            <View style={styles.dueTodayBanner}>
              <Text variant="bodyMedium" style={styles.dueTodayText}>
                This task is due today!
              </Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="labelLarge" style={styles.sectionLabel}>
              Priority
            </Text>
          </View>
          <View style={styles.priorityRow}>
            {priorityOptions.map(option => {
              const isSelected = (task.priority || 'medium') === option.value;
              return (
                <Button
                  key={option.value}
                  mode={isSelected ? 'contained' : 'outlined'}
                  onPress={() => handlePriorityChange(option.value)}
                  style={[
                    styles.priorityButton,
                    isSelected && { backgroundColor: option.color, borderColor: option.color },
                  ]}
                  icon="flag"
                  contentStyle={styles.priorityButtonContent}
                  labelStyle={[
                    styles.priorityButtonLabel,
                    isSelected && styles.priorityButtonLabelActive,
                  ]}
                >
                  {option.label}
                </Button>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="labelLarge" style={styles.sectionLabel}>
              Status
            </Text>
          </View>
          <View style={styles.statusRow}>
            {statusOptions.map(option => {
              const isSelected = task.status === option.value;
              const optionColor =
                option.value === 'pending'
                  ? palette.warning
                  : option.value === 'in_progress'
                    ? palette.primary
                    : palette.success;
              return (
                <Chip
                  key={option.value}
                  selected={isSelected}
                  onPress={() => handleStatusChange(option.value)}
                  style={[
                    styles.statusChip,
                    isSelected && { backgroundColor: optionColor },
                  ]}
                  textStyle={
                    isSelected
                      ? styles.statusChipTextActive
                      : { color: optionColor }
                  }
                  icon={isSelected ? 'check-circle' : 'circle-outline'}
                >
                  {option.label}
                </Chip>
              );
            })}
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            mode="contained"
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() => handleStatusChange('done')}
            loading={saving}
            icon="check-circle"
            contentStyle={styles.buttonContent}
          >
            Mark as Done
          </Button>

          <Button
            mode="outlined"
            style={[styles.actionButton, styles.dangerButton]}
            textColor={palette.error}
            onPress={handleDelete}
            icon="delete-outline"
            contentStyle={styles.buttonContent}
          >
            Delete Task
          </Button>
        </View>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText} variant="bodyMedium">
              {error}
            </Text>
          </View>
        ) : null}
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
  },
  card: {
    borderRadius: 20,
    backgroundColor: palette.surface,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: palette.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statusBar: {
    height: 4,
    width: '100%',
  },
  header: {
    padding: 24,
    paddingBottom: 20,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  title: {
    color: palette.text,
    fontWeight: '700',
    lineHeight: 32,
  },
  section: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIcon: {
    margin: 0,
    marginRight: -8,
  },
  sectionLabel: {
    color: palette.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 12,
    fontWeight: '600',
  },
  description: {
    color: palette.textSecondary,
    lineHeight: 22,
  },
  dateText: {
    color: palette.text,
    fontWeight: '600',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  priorityButton: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: palette.border,
    flex: 1,
    minWidth: 100,
  },
  priorityButtonContent: {
    paddingVertical: 8,
  },
  priorityButtonLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: palette.textSecondary,
  },
  priorityButtonLabelActive: {
    color: palette.surface,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusChip: {
    borderRadius: 20,
    borderWidth: 1.5,
  },
  statusChipTextActive: {
    color: palette.surface,
    fontWeight: '600',
  },
  actions: {
    padding: 24,
    paddingTop: 8,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: palette.border,
  },
  actionButton: {
    borderRadius: 12,
  },
  primaryButton: {
    backgroundColor: palette.primary,
  },
  dangerButton: {
    borderColor: palette.error,
  },
  buttonContent: {
    paddingVertical: 6,
  },
  errorContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  errorText: {
    color: palette.error,
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  overdueBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: `${palette.error}15`,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: palette.error,
  },
  overdueText: {
    flex: 1,
    color: palette.error,
    fontWeight: '600',
  },
  dueTodayBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 12,
    backgroundColor: `${palette.warning}15`,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: palette.warning,
  },
  dueTodayText: {
    flex: 1,
    color: palette.warning,
    fontWeight: '600',
  },
});

