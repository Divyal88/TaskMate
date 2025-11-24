import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip } from 'react-native-paper';

import { palette } from '../theme/colors';
import type { TaskStatus } from '../types/task';

interface FilterChipsProps {
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  selectedSort: string;
  onSortChange: (sort: string) => void;
}

const statusOptions = [
  { label: 'All', value: 'all', icon: 'view-grid' },
  { label: 'Pending', value: 'pending', icon: 'clock-outline' },
  { label: 'Active', value: 'in_progress', icon: 'play-circle' },
  { label: 'Done', value: 'done', icon: 'check-circle' },
];

const sortOptions = [
  { label: 'Newest', value: 'newest', icon: 'sort-clock-descending' },
  { label: 'Oldest', value: 'oldest', icon: 'sort-clock-ascending' },
  { label: 'Due Date', value: 'dueDate', icon: 'calendar-clock' },
  { label: 'Priority', value: 'priority', icon: 'flag' },
];

export const FilterChips = ({
  selectedStatus,
  onStatusChange,
  selectedSort,
  onSortChange,
}: FilterChipsProps) => {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.filterGroup}>
          {statusOptions.map(option => (
            <Chip
              key={option.value}
              selected={selectedStatus === option.value}
              onPress={() => onStatusChange(option.value)}
              style={[
                styles.chip,
                selectedStatus === option.value && styles.chipActive,
              ]}
              textStyle={
                selectedStatus === option.value
                  ? styles.chipTextActive
                  : styles.chipText
              }
              icon={option.icon}
            >
              {option.label}
            </Chip>
          ))}
        </View>

        <View style={styles.separator} />

        <View style={styles.filterGroup}>
          {sortOptions.map(option => (
            <Chip
              key={option.value}
              selected={selectedSort === option.value}
              onPress={() => onSortChange(option.value)}
              style={[
                styles.chip,
                selectedSort === option.value && styles.chipActive,
              ]}
              textStyle={
                selectedSort === option.value
                  ? styles.chipTextActive
                  : styles.chipText
              }
              icon={option.icon}
            >
              {option.label}
            </Chip>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default FilterChips;

const styles = StyleSheet.create({
  container: {
    backgroundColor: palette.surface,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  scrollContent: {
    paddingHorizontal: 24,
    alignItems: 'center',
    gap: 12,
  },
  filterGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  groupIcon: {
    marginRight: 2,
  },
  chip: {
    backgroundColor: palette.background,
    borderWidth: 1.5,
    borderColor: palette.border,
    height: 40,
    minWidth: 72,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
    elevation: 3,
    shadowColor: palette.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  chipText: {
    color: palette.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  chipTextActive: {
    color: palette.surface,
    fontSize: 14,
    fontWeight: '700',
  },
  separator: {
    width: 1,
    height: 28,
    backgroundColor: palette.border,
    marginHorizontal: 8,
  },
  
});

