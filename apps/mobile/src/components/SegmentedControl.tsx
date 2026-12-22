import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

interface SegmentedControlProps {
  values: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  selectedTextColor?: string;
  tintColor?: string;
  accessibilityLabel?: string;
  testID?: string;
  disabled?: boolean;
}

export function SegmentedControl({
  values,
  selectedIndex,
  onChange,
  selectedTextColor,
  tintColor,
  accessibilityLabel,
  testID,
  disabled = false,
}: SegmentedControlProps) {
  const { theme } = useTheme();

  const selectedColor = selectedTextColor || theme.colors.onPrimary;
  const activeColor = tintColor || theme.colors.primary;
  const inactiveColor = theme.colors.onSurfaceVariant;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      role="tablist"
    >
      {values.map((value, index) => {
        const isSelected = index === selectedIndex;
        return (
          <Pressable
            key={value}
            onPress={() => { if (!disabled) onChange(index); }}
            disabled={disabled}
            accessibilityRole="tab"
            accessibilitySelected={isSelected}
            accessibilityLabel={value}
            style={[
              styles.segment,
              isSelected && styles.segmentSelected,
              { backgroundColor: isSelected ? activeColor : 'transparent' },
            ]}
            testID={`${testID}-segment-${index}`}
          >
            <Text
              style={[
                styles.segmentText,
                isSelected && styles.segmentTextSelected,
                { color: isSelected ? selectedColor : inactiveColor },
              ]}
            >
              {value}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  segmentSelected: {
    // Background color applied inline
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_500Medium',
  },
  segmentTextSelected: {
    // Color applied inline
  },
});