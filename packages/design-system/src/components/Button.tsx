import { Pressable, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '../tokens';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  accessibilityLabel?: string;
  testID?: string;
  colorScheme?: 'dark' | 'light';
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  accessibilityLabel,
  testID,
  colorScheme = 'dark',
}: ButtonProps) {
  const c = colors[colorScheme];
  const sh = shadows[colorScheme];

  const baseStyles: ViewStyle = {
    borderRadius: borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    ...(fullWidth && { width: '100%' }),
  };

  const textStyles: TextStyle = {
    fontFamily: typography.fontFamily.medium,
  };

  const variantStyles: Record<string, ViewStyle> = {
    primary: {
      backgroundColor: c.primary,
    },
    secondary: {
      backgroundColor: c.secondary,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: c.primary,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    danger: {
      backgroundColor: c.error,
    },
  };

  const variantTextStyles: Record<string, TextStyle> = {
    primary: { color: c.onPrimary },
    secondary: { color: c.onPrimary },
    outline: { color: c.primary },
    ghost: { color: c.primary },
    danger: { color: c.onPrimary },
  };

  const sizeStyles: Record<string, { container: ViewStyle; text: TextStyle }> = {
    sm: {
      container: { paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
      text: { fontSize: typography.fontSize.sm, lineHeight: typography.lineHeight.sm },
    },
    md: {
      container: { paddingVertical: spacing.sm, paddingHorizontal: spacing.lg },
      text: { fontSize: typography.fontSize.md, lineHeight: typography.lineHeight.md },
    },
    lg: {
      container: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl },
      text: { fontSize: typography.fontSize.lg, lineHeight: typography.lineHeight.lg },
    },
  };

  const disabledOpacity = disabled || loading ? 0.5 : 1;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      testID={testID}
      style={[
        baseStyles,
        variantStyles[variant],
        sizeStyles[size].container,
        { opacity: disabledOpacity },
      ]}
      android_ripple={{ color: c.onSurface, borderless: false }}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? c.primary : c.onPrimary}
        />
      ) : (
        <>
          {leftIcon}
          <Text style={[textStyles, variantTextStyles[variant], sizeStyles[size].text]}>{title}</Text>
          {rightIcon}
        </>
      )}
    </Pressable>
  );
}