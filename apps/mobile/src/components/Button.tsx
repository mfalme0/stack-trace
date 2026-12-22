import { Pressable, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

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
}: ButtonProps) {
  const { theme } = useTheme();

  const baseStyles: ViewStyle = {
    borderRadius: theme.borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    ...(fullWidth && { width: '100%' }),
  };

  const textStyles: TextStyle = {
    fontFamily: theme.typography.fontFamily.medium,
  };

  const variantStyles: Record<string, ViewStyle> = {
    primary: {
      backgroundColor: theme.colors.primary,
    },
    secondary: {
      backgroundColor: theme.colors.secondary,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: theme.colors.primary,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    danger: {
      backgroundColor: theme.colors.error,
    },
  };

  const variantTextStyles: Record<string, TextStyle> = {
    primary: { color: theme.colors.onPrimary },
    secondary: { color: theme.colors.onPrimary },
    outline: { color: theme.colors.primary },
    ghost: { color: theme.colors.primary },
    danger: { color: theme.colors.onPrimary },
  };

  const sizeStyles: Record<string, { container: ViewStyle; text: TextStyle }> = {
    sm: {
      container: { paddingVertical: theme.spacing.xs, paddingHorizontal: theme.spacing.md },
      text: { fontSize: theme.typography.fontSize.sm, lineHeight: theme.typography.lineHeight.sm },
    },
    md: {
      container: { paddingVertical: theme.spacing.sm, paddingHorizontal: theme.spacing.lg },
      text: { fontSize: theme.typography.fontSize.md, lineHeight: theme.typography.lineHeight.md },
    },
    lg: {
      container: { paddingVertical: theme.spacing.md, paddingHorizontal: theme.spacing.xl },
      text: { fontSize: theme.typography.fontSize.lg, lineHeight: theme.typography.lineHeight.lg },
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
      android_ripple={{ color: theme.colors.onSurface, borderless: false }}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? theme.colors.primary : theme.colors.onPrimary}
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