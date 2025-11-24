import { Text, type TextStyle } from 'react-native';

interface IconPlaceholderProps {
  name?: string;
  size?: number;
  color?: string;
  style?: TextStyle;
}

// Simple placeholder that renders a bullet or the first letter of the icon name.
// This avoids using react-native-vector-icons while keeping the UI functional.
export const IconPlaceholder = ({
  name,
  size = 20,
  color = '#999999',
  style,
}: IconPlaceholderProps) => {
  const label =
    typeof name === 'string' && name.length > 0 ? name.charAt(0).toUpperCase() : '•';

  return (
    <Text
      style={[
        {
          fontSize: size,
          color,
        },
        style,
      ]}
    >
      {label}
    </Text>
  );
};


