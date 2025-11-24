import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Button, Modal, Portal, Text, TextInput } from 'react-native-paper';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

import { palette } from '../theme/colors';

interface DatePickerInputProps {
  label: string;
  value: string; // ISO string
  onChange: (date: string) => void;
  mode?: 'date' | 'time' | 'datetime';
  disabled?: boolean;
  minimumDate?: Date;
}

export const DatePickerInput = ({
  label,
  value,
  onChange,
  mode = 'date',
  disabled = false,
  minimumDate,
}: DatePickerInputProps) => {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState(
    value ? new Date(value) : new Date(),
  );

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
      if (event.type === 'set' && selectedDate) {
        onChange(selectedDate.toISOString());
      }
    } else {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  const handleConfirm = () => {
    onChange(tempDate.toISOString());
    setShowPicker(false);
  };

  const handleCancel = () => {
    setTempDate(value ? new Date(value) : new Date());
    setShowPicker(false);
  };

  const displayValue = value
    ? format(new Date(value), mode === 'date' ? 'MMMM d, yyyy' : 'PPpp')
    : 'Not set';

  if (Platform.OS === 'android') {
    return (
      <View>
        <TextInput
          label={label}
          value={displayValue}
          mode="outlined"
          editable={false}
          disabled={disabled}
          style={styles.input}
          right={
            <TextInput.Icon
              icon="calendar"
              onPress={() => !disabled && setShowPicker(true)}
            />
          }
          onPressIn={() => !disabled && setShowPicker(true)}
        />
        {showPicker && (
          <DateTimePicker
            value={tempDate}
            mode={mode}
            display="default"
            onChange={handleDateChange}
            minimumDate={minimumDate}
          />
        )}
      </View>
    );
  }

  return (
    <View>
      <TextInput
        label={label}
        value={displayValue}
        mode="outlined"
        editable={false}
        disabled={disabled}
        style={styles.input}
        right={
          <TextInput.Icon
            icon="calendar"
            onPress={() => !disabled && setShowPicker(true)}
          />
        }
        onPressIn={() => !disabled && setShowPicker(true)}
      />
      <Portal>
        <Modal
          visible={showPicker}
          onDismiss={handleCancel}
          contentContainerStyle={styles.modalContent}
        >
          <View style={styles.modalHeader}>
            <Text variant="titleMedium" style={styles.modalTitle}>
              Select {label}
            </Text>
          </View>
          <DateTimePicker
            value={tempDate}
            mode={mode}
            display="spinner"
            onChange={(event, date) => {
              if (date) {
                setTempDate(date);
              }
            }}
            minimumDate={minimumDate}
            style={styles.picker}
          />
          <View style={styles.modalActions}>
            <Button onPress={handleCancel} mode="outlined">
              Cancel
            </Button>
            <Button onPress={handleConfirm} mode="contained">
              Confirm
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    backgroundColor: palette.surface,
  },
  modalContent: {
    backgroundColor: palette.surface,
    padding: 20,
    margin: 20,
    borderRadius: 16,
  },
  modalHeader: {
    marginBottom: 16,
  },
  modalTitle: {
    fontWeight: '700',
    color: palette.text,
  },
  picker: {
    alignSelf: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
  },
});

