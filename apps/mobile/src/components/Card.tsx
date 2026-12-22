import { View, ViewStyle, StyleSheet, Pressable, Text, TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  style?: ViewStyle;
  testID?: string;
  accessibilityRole?: 'button' | 'none';
}

export function Card({
  children,
  variant = 'elevated',
  padding = 'md',
  onPress,
  style,
  testID,
  accessibilityRole = 'none',
}: CardProps) {
  const { theme } = useTheme();

  const paddingStyles: Record<string, ViewStyle> = {
    none: {},
    sm: { padding: theme.spacing.sm },
    md: { padding: theme.spacing.md },
    lg: { padding: theme.spacing.lg },
  };

  const variantStyles: Record<string, ViewStyle> = {
    elevated: {
      backgroundColor: theme.colors.surfaceElevated,
      ...theme.shadows.md,
    },
    outlined: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.outline,
    },
    filled: {
      backgroundColor: theme.colors.surface,
    },
  };

  const Component = onPress ? Pressable : View;

  return (
    <Component
      onPress={onPress}
      accessibilityRole={accessibilityRole}
      testID={testID}
      style={[
        {
          borderRadius: theme.borderRadius.lg,
          ...paddingStyles[padding],
        },
        variantStyles[variant],
        style,
      ]}
      android_ripple={onPress ? { color: theme.colors.onSurface, borderless: false } : undefined}
    >
      {children}
    </Component>
  );
}

interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  style?: ViewStyle;
}

export function CardHeader({ title, subtitle, action, style }: CardHeaderProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.header(theme), style]}>
      <View style={styles.headerContent}>
        <Text style={styles.title(theme)}>{title}</Text>
        {subtitle && <Text style={styles.subtitle(theme)}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

interface CardFooterProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function CardFooter({ children, style }: CardFooterProps) {
  const { theme } = useTheme();

  return (
    <View style={[styles.footer(theme), style]}>
      {children}
    </View>
  );
}

const styles = {
  header: (theme: ReturnType<typeof useTheme>['theme']) => StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.md,
    },
  }).header,
  headerContent: StyleSheet.create({
    headerContent: { flex: 1 },
  }).headerContent,
  title: (theme: ReturnType<typeof useTheme>['theme']) => StyleSheet.create({
    title: {
      fontFamily: theme.typography.fontFamily.semiBold,
      fontSize: theme.typography.fontSize.lg,
      lineHeight: theme.typography.lineHeight.lg,
      color: theme.colors.onSurface,
    },
  }).title,
  subtitle: (theme: ReturnType<typeof useTheme>['theme']) => StyleSheet.create({
    subtitle: {
      fontFamily: theme.typography.fontFamily.regular,
      fontSize: theme.typography.fontSize.sm,
      lineHeight: theme.typography.lineHeight.sm,
      color: theme.colors.onSurfaceVariant,
      marginTop: theme.spacing.xs,
    },
  }).subtitle,
  footer: (theme: ReturnType<typeof useTheme>['theme']) => StyleSheet.create({
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: theme.spacing.md,
      paddingTop: theme.spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.colors.outline,
    },
  }).footer,
};