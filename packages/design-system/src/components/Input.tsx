import { forwardRef, TextInputProps, TextInput } from 'react-native';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { LucideIcon, Eye, EyeOff } from 'lucide-react-native';

export interface InputProps extends Omit<TextInputProps, 'onChangeText' | 'value' | 'defaultValue'> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  secureTextEntry?: boolean;
  showPasswordToggle?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  defaultValue?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      hint,
      error,
      leftIcon,
      rightIcon,
      secureTextEntry = false,
      showPasswordToggle = false,
      value,
      onChangeText,
      defaultValue,
      style,
      disabled,
      required,
      accessibilityLabel,
      testID,
      ...props
    },
    ref
  ) => {
    const { colors, spacing, typography } = useTheme();
    const [isSecure, setIsSecure] = React.useState(secureTextEntry);
    const [isFocused, setIsFocused] = React.useState(false);

    const hasError = !!error;
    const borderColor = hasError
      ? colors.semantic.danger.primary
      : isFocused
      ? colors.border.focus
      : colors.border.primary;

    const backgroundColor = disabled ? colors.surface.tertiary : colors.surface.primary;

    const handlePasswordToggle = () => {
      if (showPasswordToggle) {
        setIsSecure(!isSecure);
      }
    };

    return (
      <View style={styles.container} testID={testID}>
        {label && (
          <Text
            style={[
              styles.label,
              { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: colors.text.primary },
            ]}
          >
            {label} {required && <Text style={{ color: colors.semantic.danger.primary }}>*</Text>}
          </Text>
        )}
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor,
              borderColor,
              borderWidth: 1,
              borderRadius: 12,
            },
          ]}
        >
          {leftIcon && (
            <View style={styles.iconLeft}>
              {React.isValidElement(leftIcon)
                ? React.cloneElement(leftIcon as React.ReactElement, { color: colors.text.tertiary, size: 20 })
                : leftIcon}
            </View>
          )}
          <TextInput
            ref={ref}
            value={value}
            onChangeText={onChangeText}
            defaultValue={defaultValue}
            secureTextEntry={isSecure}
            disabled={disabled}
            style={[
              styles.input,
              {
                flex: 1,
                fontSize: typography['body-md'].size,
                lineHeight: typography['body-md'].lineHeight,
                color: colors.text.primary,
                paddingVertical: spacing[3],
                paddingHorizontal: leftIcon ? 0 : spacing[4],
              },
              style,
            ]}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            accessibilityLabel={accessibilityLabel}
            accessibilityInvalid={hasError}
            accessibilityRequired={required}
            {...props}
          />
          {(showPasswordToggle || rightIcon) && (
            <View style={styles.iconRight}>
              {showPasswordToggle && (
                <TouchableOpacity onPress={handlePasswordToggle} accessibilityLabel={isSecure ? 'Show password' : 'Hide password'}>
                  {React.isValidElement(isSecure ? <EyeOff /> : <Eye />)
                    ? React.cloneElement(isSecure ? <EyeOff /> : <Eye />, { color: colors.text.tertiary, size: 20, strokeWidth: 2 })
                    : isSecure
                    ? <EyeOff size={20} color={colors.text.tertiary} strokeWidth={2} />
                    : <Eye size={20} color={colors.text.tertiary} strokeWidth={2} />}
                </TouchableOpacity>
              )}
              {rightIcon && !showPasswordToggle && (
                <View>
                  {React.isValidElement(rightIcon)
                    ? React.cloneElement(rightIcon as React.ReactElement, { color: colors.text.tertiary, size: 20 })
                    : rightIcon}
                </View>
              )}
            </View>
          )}
        </View>
        {(hint || error) && (
          <Text
            style={[
              styles.hint,
              { fontSize: typography['caption'].size, lineHeight: typography['caption'].lineHeight },
              hasError ? { color: colors.semantic.danger.primary } : { color: colors.text.tertiary },
            ]}
            accessibilityLiveRegion={hasError ? 'assertive' : 'polite'}
          >
            {hasError ? error : hint}
          </Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';

import React, { TouchableOpacity } from 'react';

const styles = StyleSheet.create({
  container: {
    gap: 6,
    width: '100%',
  },
  label: {
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconLeft: {
    paddingLeft: 16,
    paddingRight: 8,
  },
  iconRight: {
    paddingRight: 16,
    paddingLeft: 8,
  },
  input: {
    flex: 1,
  },
  hint: {},
});