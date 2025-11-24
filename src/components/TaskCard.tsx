import { format, isPast, isToday } from 'date-fns';
import { StyleSheet, View } from 'react-native';
import { Card, Chip, IconButton, Text } from 'react-native-paper';

import { palette } from '../theme/colors';
import type { Task } from '../types/task';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onToggleStatus?: () => void;
}

const statusColorMap: Record<Task['status'], string> = {
  pending: palette.warning,
  in_progress: palette.primary,
  done: palette.success,
};

const statusIconMap: Record<Task['status'], string> = {
  pending: 'clock-outline',
  in_progress: 'play-circle-outline',
  done: 'check-circle',
};

const categoryColorMap: Record<string, string> = {
  Work: '#6366F1',
  Personal: '#EC4899',
  Health: '#10B981',
  Errands: '#F59E0B',
  Ideas: '#8B5CF6',
};

export const TaskCard = ({
  task,
  onPress,
  onToggleStatus,
}: TaskCardProps) => {
  const dueDateLabel = (() => {
    try {
      return format(new Date(task.dueDate), 'MMM d, yyyy');
    } catch {
      return 'No due date';
    }
  })();

  const nextStatus: Task['status'] =
    task.status === 'pending'
      ? 'in_progress'
      : task.status === 'in_progress'
        ? 'done'
        : 'pending';

  const toggleLabel =
    task.status === 'done'
      ? 'Mark pending'
      : task.status === 'pending'
        ? 'Start task'
        : 'Complete';

  const categoryColor = categoryColorMap[task.category] || palette.primary;
  const statusColor = statusColorMap[task.status];

  const isOverdue = (() => {
    if (task.status === 'done' || !task.dueDate) {
      return false;
    }
    try {
      const dueDate = new Date(task.dueDate);
      return isPast(dueDate) && !isToday(dueDate);
    } catch {
      return false;
    }
  })();

  const priorityColorMap: Record<string, string> = {
    high: '#EF4444',
    medium: '#F59E0B',
    low: '#10B981',
  };

  const priority = task.priority || 'medium';
  const priorityColor = priorityColorMap[priority];

  return (
    <Card
      mode="elevated"
      style={styles.card}
      onPress={onPress}
      contentStyle={styles.cardContent}
    >
      <View style={[styles.statusIndicator, { backgroundColor: statusColor }]} />
      
      <Card.Content style={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.titleContainer}>
            <Text variant="titleMedium" style={styles.title} numberOfLines={2}>
              {task.title}
            </Text>
            <View style={styles.metaRow}>
              <View style={styles.dateRow}>
                <Text
                  variant="bodySmall"
                  style={[
                    styles.dateText,
                    isOverdue && styles.overdueText,
                  ]}
                >
                  {isOverdue ? 'Overdue: ' : ''}
                  {dueDateLabel}
                </Text>
              </View>
              {task.priority && (
                <View style={styles.priorityBadge}>
                  <Text
                    variant="labelSmall"
                    style={[styles.priorityText, { color: priorityColor }]}
                  >
                    {priority.toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
          </View>
          {onToggleStatus && (
            <IconButton
              icon={statusIconMap[nextStatus]}
              iconColor={statusColorMap[nextStatus]}
              size={28}
              onPress={event => {
                event.stopPropagation();
                onToggleStatus();
              }}
              style={styles.toggleButton}
              accessibilityLabel={toggleLabel}
            />
          )}
        </View>

        {task.description ? (
          <Text numberOfLines={2} style={styles.description}>
            {task.description}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <Chip
            icon="tag"
            style={[styles.categoryChip, { backgroundColor: `${categoryColor}15` }]}
            textStyle={[styles.categoryText, { color: categoryColor }]}
            compact
          >
            {task.category}
          </Chip>
          {task.priority && (
            <Chip
              icon="flag"
              style={[
                styles.priorityChip,
                { backgroundColor: `${priorityColor}15` },
              ]}
              textStyle={[styles.priorityChipText, { color: priorityColor }]}
              compact
            >
              {priority}
            </Chip>
          )}
          <Chip
            icon={statusIconMap[task.status]}
            style={[styles.statusChip, { backgroundColor: `${statusColor}15` }]}
            textStyle={[styles.statusText, { color: statusColor }]}
            compact
          >
            {task.status.replace('_', ' ')}
          </Chip>
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 20,
    backgroundColor: palette.surface,
    elevation: 2,
    shadowColor: palette.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    overflow: 'hidden',
  },
  cardContent: {
    padding: 0,
  },
  statusIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  content: {
    padding: 18,
    paddingLeft: 22,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    color: palette.text,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    margin: 0,
    marginRight: -4,
  },
  dateText: {
    color: palette.textMuted,
    fontSize: 12,
  },
  overdueText: {
    color: palette.error,
    fontWeight: '600',
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: '#F59E0B15',
  },
  priorityText: {
    fontSize: 10,
    fontWeight: '700',
  },
  toggleButton: {
    margin: 0,
  },
  description: {
    color: palette.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  categoryChip: {
    height: 28,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  priorityChip: {
    height: 28,
  },
  priorityChipText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  statusChip: {
    height: 28,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});

