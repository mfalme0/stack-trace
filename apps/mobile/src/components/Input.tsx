import { View, TextInput, TextInputProps, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { forwardRef, useImperativeHandle } from 'react';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: ViewStyle;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      style,
      disabled = false,
      required = false,
      ...props
    },
    ref
  ) => {
    const { theme } = useTheme();

    const hasError = !!error;

    useImperativeHandle(ref, () => ({
      focus: () => ref.current?.focus(),
      blur: () => ref.current?.blur(),
      clear: () => ref.current?.clear(),
    }));

    const containerStyles: ViewStyle = {
      gap: theme.spacing.xs,
      ...(style as ViewStyle),
    };

    const labelStyles: TextStyle = {
      fontFamily: theme.typography.fontFamily.medium,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
      color: hasError ? theme.colors.error : theme.colors.onSurface,
    };

    const inputContainerStyles: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: disabled ? theme.colors.surface : theme.colors.background,
      borderWidth: 1,
      borderColor: hasError ? theme.colors.error : theme.colors.outline,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      gap: theme.spacing.sm,
      minHeight: 48,
    };

    const inputStyles: TextStyle = {
      flex: 1,
      fontFamily: theme.typography.fontFamily.regular,
      fontSize: theme.typography.fontSize.md,
      lineHeight: theme.typography.lineHeight.md,
      color: theme.colors.onSurface,
      paddingVertical: theme.spacing.sm,
    };

    const helperStyles: TextStyle = {
      fontFamily: theme.typography.fontFamily.regular,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
      color: hasError ? theme.colors.error : theme.colors.onSurfaceVariant,
    };

    return (
      <View style={containerStyles}>
        {label && (
          <Text style={labelStyles}>
            {label}
            {required && <Text style={{ color: theme.colors.error, marginLeft: 4 }}>*</Text>}
          </Text>
        )}
        <View style={inputContainerStyles}>
          {leftIcon && <View style={{ marginRight: theme.spacing.xs }}>{leftIcon}</View>}
          <TextInput
            ref={ref as any}
            style={inputStyles}
            disabled={disabled}
            {...props}
          />
          {rightIcon && <View style={{ marginLeft: theme.spacing.xs }}>{rightIcon}</View>}
        </View>
        {(error || helperText) && (
          <Text style={helperStyles}>{error || helperText}</Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';

interface TextAreaProps extends Omit<TextInputProps, 'style' | 'multiline' | 'numberOfLines'> {
  label?: string;
  error?: string;
  helperText?: string;
  style?: ViewStyle;
  minHeight?: number;
}

export const TextArea = forwardRef<TextInput, TextAreaProps>(
  ({ label, error, helperText, style, minHeight = 100, disabled = false, required = false, ...props }, ref) => {
    const { theme } = useTheme();
    const hasError = !!error;

    const containerStyles: ViewStyle = {
      gap: theme.spacing.xs,
      ...(style as ViewStyle),
    };

    const labelStyles: TextStyle = {
      fontFamily: theme.typography.fontFamily.medium,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
      color: hasError ? theme.colors.error : theme.colors.onSurface,
    };

    const inputContainerStyles: ViewStyle = {
      backgroundColor: disabled ? theme.colors.surface : theme.colors.background,
      borderWidth: 1,
      borderColor: hasError ? theme.colors.error : theme.colors.outline,
      borderRadius: theme.borderRadius.md,
      minHeight,
    };

    const inputStyles: TextStyle = {
      fontFamily: theme.typography.fontFamily.regular,
      fontSize: theme.typography.fontSize.md,
      lineHeight: theme.typography.lineHeight.md,
      color: theme.colors.onSurface,
      padding: theme.spacing.md,
      textAlignVertical: 'top',
    };

    const helperStyles: TextStyle = {
      fontFamily: theme.typography.fontFamily.regular,
      fontSize: theme.typography.fontSize.xs,
      lineHeight: theme.typography.lineHeight.xs,
      color: hasError ? theme.colors.error : theme.colors.onSurfaceVariant,
    };

    return (
      <View style={containerStyles}>
        {label && (
          <Text style={labelStyles}>
            {label}
            {required && <Text style={{ color: theme.colors.error, marginLeft: 4 }}>*</Text>}
          </Text>
        )}
        <View style={inputContainerStyles}>
          <TextInput
            ref={ref as any}
            style={inputStyles}
            multiline
            disabled={disabled}
            {...props}
          />
        </View>
        {(error || helperText) && (
          <Text style={helperStyles}>{error || helperText}</Text>
        )}
      </View>
    );
  }
);

TextArea.displayName = 'TextArea';