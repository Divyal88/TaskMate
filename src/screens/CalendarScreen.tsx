import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Card, Chip, Text } from 'react-native-paper';
import { format, isSameDay, isToday, parseISO } from 'date-fns';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AppLogo } from '../components/AppLogo';
import { TaskCard } from '../components/TaskCard';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { palette } from '../theme/colors';
import type { RootStackParamList } from '../types/navigation';
import type { Task } from '../types/task';

type CalendarNavigation = NativeStackNavigationProp<RootStackParamList>;

export const CalendarScreen = () => {
  const { user } = useAuth();
  const { tasks } = useTasks(user?.uid);
  const navigation = useNavigation<CalendarNavigation>();
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Get dates for the calendar view (current month)
  const calendarDays = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - startDate.getDay());

    const days: Date[] = [];
    const currentDate = new Date(startDate);
    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return days;
  }, [selectedDate]);

  // Group tasks by date
  const tasksByDate = useMemo(() => {
    const grouped: Record<string, Task[]> = {};
    tasks.forEach(task => {
      if (task.dueDate) {
        try {
          const dateKey = format(parseISO(task.dueDate), 'yyyy-MM-dd');
          if (!grouped[dateKey]) {
            grouped[dateKey] = [];
          }
          grouped[dateKey].push(task);
        } catch {
          // Invalid date, skip
        }
      }
    });
    return grouped;
  }, [tasks]);

  // Get tasks for selected date
  const selectedDateTasks = useMemo(() => {
    const dateKey = format(selectedDate, 'yyyy-MM-dd');
    return tasksByDate[dateKey] || [];
  }, [selectedDate, tasksByDate]);

  const monthName = format(selectedDate, 'MMMM yyyy');

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setSelectedDate(newDate);
  };

  const renderCalendarDay = (date: Date, index: number) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    const dayTasks = tasksByDate[dateKey] || [];
    const isSelected = isSameDay(date, selectedDate);
    const isCurrentMonth = date.getMonth() === selectedDate.getMonth();
    const isCurrentDay = isToday(date);

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.calendarDay,
          !isCurrentMonth && styles.calendarDayOtherMonth,
          isSelected && styles.calendarDaySelected,
        ]}
        onPress={() => setSelectedDate(date)}
        activeOpacity={0.7}
      >
        <Text
          variant="bodyMedium"
          style={[
            styles.dayNumber,
            !isCurrentMonth && styles.dayNumberOtherMonth,
            isSelected && styles.dayNumberSelected,
            isCurrentDay && !isSelected && styles.dayNumberToday,
          ]}
        >
          {format(date, 'd')}
        </Text>
        {dayTasks.length > 0 && (
          <View style={styles.dayTasksIndicator}>
            <View
              style={[
                styles.taskDot,
                { backgroundColor: dayTasks.some(t => t.status === 'done') ? palette.success : palette.primary },
              ]}
            />
            {dayTasks.length > 1 && (
              <Text variant="labelSmall" style={styles.taskCount}>
                {dayTasks.length}
              </Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <View style={styles.container}>
      <View style={styles.headerGradient}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleRow}>
              <Text variant="headlineMedium" style={styles.title}>
                Calendar
              </Text>
            </View>
            <Text variant="bodyMedium" style={styles.subtitle}>
              {monthName}
            </Text>
          </View>
          <AppLogo size={50} variant="white" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.calendarCard}>
          <Card.Content>
            <View style={styles.calendarHeader}>
              <TouchableOpacity onPress={() => navigateMonth('prev')} style={styles.navButton}>
                <Text style={{ color: palette.primary }}>{'<'}</Text>
              </TouchableOpacity>
              <Text variant="titleLarge" style={styles.monthTitle}>
                {monthName}
              </Text>
              <TouchableOpacity onPress={() => navigateMonth('next')} style={styles.navButton}>
                <Text style={{ color: palette.primary }}>{'>'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.weekDaysRow}>
              {weekDays.map(day => (
                <View key={day} style={styles.weekDay}>
                  <Text variant="labelSmall" style={styles.weekDayText}>
                    {day}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.calendarGrid}>
              {calendarDays.map((date, index) => renderCalendarDay(date, index))}
            </View>
          </Card.Content>
        </Card>

        <View style={styles.selectedDateSection}>
            <View style={styles.selectedDateHeader}>
            <Text variant="titleLarge" style={styles.selectedDateTitle}>
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </Text>
          </View>
          {selectedDateTasks.length > 0 ? (
            <FlatList
              data={selectedDateTasks}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TaskCard
                  task={item}
                  onPress={() =>
                    navigation.navigate('TaskDetails', {
                      taskId: item.id,
                      initialTask: item,
                    })
                  }
                />
              )}
              scrollEnabled={false}
              contentContainerStyle={styles.tasksList}
            />
          ) : (
            <Card style={styles.emptyCard}>
              <Card.Content style={styles.emptyContent}>
                <Text variant="bodyLarge" style={styles.emptyText}>
                  No tasks scheduled for this date
                </Text>
              </Card.Content>
            </Card>
          )}
        </View>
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
  calendarCard: {
    borderRadius: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  navButton: {
    padding: 8,
  },
  monthTitle: {
    fontWeight: '700',
    color: palette.text,
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayText: {
    color: palette.textMuted,
    fontWeight: '600',
    fontSize: 12,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    margin: 2,
    position: 'relative',
  },
  calendarDayOtherMonth: {
    opacity: 0.3,
  },
  calendarDaySelected: {
    backgroundColor: `${palette.primary}20`,
  },
  dayNumber: {
    color: palette.text,
    fontWeight: '600',
    fontSize: 14,
  },
  dayNumberOtherMonth: {
    color: palette.textMuted,
  },
  dayNumberSelected: {
    color: palette.primary,
    fontWeight: '800',
  },
  dayNumberToday: {
    color: palette.primary,
    fontWeight: '700',
  },
  dayTasksIndicator: {
    position: 'absolute',
    bottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  taskDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  taskCount: {
    fontSize: 8,
    color: palette.textMuted,
    fontWeight: '600',
  },
  selectedDateSection: {
    marginTop: 8,
  },
  selectedDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  selectedDateTitle: {
    fontWeight: '700',
    color: palette.text,
  },
  tasksList: {
    gap: 12,
  },
  emptyCard: {
    borderRadius: 20,
    backgroundColor: palette.surface,
  },
  emptyContent: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: palette.textMuted,
    marginTop: 16,
    textAlign: 'center',
  },
});

