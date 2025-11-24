import { StyleSheet, View } from 'react-native';
import { Searchbar } from 'react-native-paper';

import { palette } from '../theme/colors';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBar = ({
  value,
  onChangeText,
  placeholder = 'Search tasks...',
}: SearchBarProps) => {
  return (
    <View style={styles.container}>
      <Searchbar
        placeholder={placeholder}
        onChangeText={onChangeText}
        value={value}
        style={styles.searchbar}
        inputStyle={styles.input}
        icon={undefined}
        iconColor={palette.textMuted}
        clearIcon={undefined}
        elevation={2}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: palette.surface,
  },
  searchbar: {
    backgroundColor: palette.background,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  input: {
    fontSize: 15,
    color: palette.text,
  },
});

