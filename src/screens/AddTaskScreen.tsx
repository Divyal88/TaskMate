import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, HelperText, SegmentedButtons, Text, TextInput } from 'react-native-paper';
import { format } from 'date-fns';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

import { AppLogo } from '../components/AppLogo';
import { useAuth } from '../context/AuthContext';
import { createTask } from '../services/firestore';
import { palette } from '../theme/colors';
import type { TaskPriority, TaskStatus } from '../types/task';

const categories = ['Work', 'Personal', 'Health', 'Errands', 'Ideas'];

const categoryIcons: Record<string, string> = {
  Work: 'briefcase',
  Personal: 'heart',
  Health: 'medical-bag',
  Errands: 'cart',
  Ideas: 'lightbulb',
};

const priorities: { label: string; value: TaskPriority; icon: string; color: string }[] = [
  { label: 'Low', value: 'low', icon: 'flag-outline', color: '#10B981' },
  { label: 'Medium', value: 'medium', icon: 'flag', color: '#F59E0B' },
  { label: 'High', value: 'high', icon: 'flag', color: '#EF4444' },
];

export const AddTaskScreen = () => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      return;
    }

    if (!title.trim()) {
      setError('Please add a title for your task.');
      return;
    }

    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Please use a valid date (YYYY-MM-DD).');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccess(false);

      await createTask(user.uid, {
        title: title.trim(),
        description: description.trim(),
        category,
        dueDate: parsedDate.toISOString(),
        status,
        priority,
      });

      setTitle('');
      setDescription('');
      setCategory(categories[0]);
      setDueDate(format(new Date(), 'yyyy-MM-dd'));
      setStatus('pending');
      setPriority('medium');
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save task. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.headerGradient}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.titleRow}>
              <Text variant="headlineMedium" style={styles.title}>
                Create Task
              </Text>
            </View>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Add a new task to your list
            </Text>
          </View>
          <AppLogo size={50} variant="white" />
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.mainCard} elevation={4}>
          <View style={styles.cardHeader}>
            <Text variant="titleLarge" style={styles.cardHeaderText}>
              Task Details
            </Text>
          </View>

          <View style={styles.inputSection}>
            <View style={styles.inputWrapper}>
              <TextInput
                label="Task Title"
                value={title}
                onChangeText={setTitle}
                mode="outlined"
                style={styles.input}
                placeholder="What needs to be done?"
                placeholderTextColor={palette.textMuted}
                outlineColor={palette.border}
                activeOutlineColor={palette.primary}
              />
            </View>

            <View style={styles.inputWrapper}>
              <TextInput
                label="Description (Optional)"
                value={description}
                onChangeText={setDescription}
                mode="outlined"
                style={styles.input}
                multiline
                numberOfLines={4}
                placeholder="Add any additional details, notes, or context..."
                placeholderTextColor={palette.textMuted}
                outlineColor={palette.border}
                activeOutlineColor={palette.primary}
              />
            </View>

            <View style={styles.inputWrapper}>
              <TextInput
                label="Due Date"
                value={dueDate}
                onChangeText={setDueDate}
                mode="outlined"
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={palette.textMuted}
                outlineColor={palette.border}
                activeOutlineColor={palette.primary}
              />
              <HelperText type="info" visible>
                Format: YYYY-MM-DD (e.g., 2024-12-31)
              </HelperText>
            </View>
          </View>
        </Card>

        <Card style={styles.optionsCard} elevation={4}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text variant="titleMedium" style={styles.sectionLabel}>
                Category
              </Text>
            </View>
            <View style={styles.categoryContainer}>
              {categories.map(cat => (
                <Button
                  key={cat}
                  mode={category === cat ? 'contained' : 'outlined'}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.categoryButton,
                    category === cat && styles.categoryButtonActive,
                  ]}
                  contentStyle={styles.categoryButtonContent}
                  labelStyle={[
                    styles.categoryButtonLabel,
                    category === cat && styles.categoryButtonLabelActive,
                  ]}
                >
                  {cat}
                </Button>
              ))}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons
                name="flag-variant"
                size={20}
                color={palette.primary}
              />
              <Text variant="titleMedium" style={styles.sectionLabel}>
                Priority
              </Text>
            </View>
            <View style={styles.priorityContainer}>
              {priorities.map(option => (
                <Button
                  key={option.value}
                  mode={priority === option.value ? 'contained' : 'outlined'}
                  onPress={() => setPriority(option.value)}
                  style={[
                    styles.priorityButton,
                    priority === option.value && {
                      backgroundColor: option.color,
                      borderColor: option.color,
                    },
                  ]}
                  icon={option.icon}
                  contentStyle={styles.priorityButtonContent}
                  labelStyle={[
                    styles.priorityButtonLabel,
                    priority === option.value && styles.priorityButtonLabelActive,
                  ]}
                >
                  {option.label}
                </Button>
              ))}
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons
                name="flag-variant"
                size={20}
                color={palette.primary}
              />
              <Text variant="titleMedium" style={styles.sectionLabel}>
                Status
              </Text>
            </View>
            <View style={styles.statusContainer}>
              {[
                { label: 'Pending', value: 'pending', icon: 'clock-outline' },
                { label: 'Active', value: 'in_progress', icon: 'play-circle' },
                { label: 'Done', value: 'done', icon: 'check-circle' },
              ].map(option => (
                <Button
                  key={option.value}
                  mode={status === option.value ? 'contained' : 'outlined'}
                  onPress={() => setStatus(option.value as TaskStatus)}
                  style={[
                    styles.statusButton,
                    status === option.value && styles.statusButtonActive,
                  ]}
                  icon={option.icon}
                  contentStyle={styles.statusButtonContent}
                  labelStyle={[
                    styles.statusButtonLabel,
                    status === option.value && styles.statusButtonLabelActive,
                  ]}
                >
                  {option.label}
                </Button>
              ))}
            </View>
          </View>
        </Card>

        <View style={styles.actionSection}>
          <Button
            mode="contained"
            onPress={handleSubmit}
            style={styles.submitButton}
            loading={submitting}
            disabled={submitting}
            icon="check-circle"
            contentStyle={styles.submitButtonContent}
            labelStyle={styles.submitButtonLabel}
          >
            {submitting ? 'Creating Task...' : 'Create Task'}
          </Button>

          {success && (
            <View style={styles.successContainer}>
              <MaterialCommunityIcons
                name="check-circle"
                size={20}
                color={palette.success}
              />
              <Text variant="bodyMedium" style={styles.successText}>
                Task created successfully!
              </Text>
            </View>
          )}

          {error && (
            <View style={styles.errorContainer}>
              <MaterialCommunityIcons
                name="alert-circle"
                size={20}
                color={palette.error}
              />
              <HelperText type="error" visible={!!error} style={styles.errorText}>
                {error}
              </HelperText>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingBottom: 32,
  },
  mainCard: {
    backgroundColor: palette.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  cardHeaderText: {
    color: palette.text,
    fontWeight: '700',
  },
  inputSection: {
    gap: 20,
  },
  inputWrapper: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 50,
    zIndex: 1,
  },
  input: {
    backgroundColor: palette.surface,
    paddingLeft: 48,
  },
  optionsCard: {
    backgroundColor: palette.surface,
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionLabel: {
    color: palette.text,
    fontWeight: '700',
    fontSize: 16,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: palette.border,
    marginRight: 8,
    marginBottom: 8,
  },
  categoryButtonActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  categoryButtonContent: {
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  categoryButtonLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: palette.textSecondary,
  },
  categoryButtonLabelActive: {
    color: palette.surface,
  },
  divider: {
    height: 1,
    backgroundColor: palette.border,
    marginVertical: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  statusButton: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: palette.border,
    flex: 1,
    minWidth: 100,
  },
  statusButtonActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  statusButtonContent: {
    paddingVertical: 8,
  },
  statusButtonLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: palette.textSecondary,
  },
  statusButtonLabelActive: {
    color: palette.surface,
  },
  priorityContainer: {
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
  actionSection: {
    marginTop: 8,
  },
  submitButton: {
    borderRadius: 16,
    elevation: 4,
    shadowColor: palette.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    paddingVertical: 4,
  },
  submitButtonContent: {
    paddingVertical: 12,
  },
  submitButtonLabel: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  successContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    padding: 12,
    backgroundColor: `${palette.success}15`,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${palette.success}30`,
  },
  successText: {
    color: palette.success,
    fontWeight: '600',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    padding: 12,
    backgroundColor: `${palette.error}10`,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${palette.error}30`,
  },
  errorText: {
    color: palette.error,
    fontSize: 13,
    fontWeight: '600',
  },
});

