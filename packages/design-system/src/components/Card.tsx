import { forwardRef, ReactNode } from 'react';
import { View, ViewStyle, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export interface CardProps {
  children: ReactNode;
  variant?: 'default' | 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: ViewStyle;
  testID?: string;
}

const paddingValues = {
  none: 0,
  sm: 12,
  md: 16,
  lg: 24,
};

export const Card = forwardRef<
  HTMLDivElement,
  CardProps
>(
  (
    {
      children,
      variant = 'default',
      padding = 'md',
      onPress,
      accessibilityLabel,
      style,
      testID,
      ...props
    },
    ref
  ) => {
    const { colors, spacing } = useTheme();
    const p = paddingValues[padding];

    const baseStyle: ViewStyle = {
      borderRadius: 16,
      padding: p,
      ...style,
    };

    let containerStyle: ViewStyle;
    switch (variant) {
      case 'elevated':
        containerStyle = {
          ...baseStyle,
          backgroundColor: colors.surface.primary,
          ...StyleSheet.flatten(require('@/tokens/shadows').shadows['elevation-2']),
        };
        break;
      case 'outlined':
        containerStyle = {
          ...baseStyle,
          backgroundColor: colors.surface.primary,
          borderWidth: 1,
          borderColor: colors.border.primary,
        };
        break;
      case 'filled':
        containerStyle = {
          ...baseStyle,
          backgroundColor: colors.surface.secondary,
        };
        break;
      default:
        containerStyle = {
          ...baseStyle,
          backgroundColor: colors.surface.primary,
        };
    }

    if (onPress) {
      return (
        <TouchableOpacity
          ref={ref as any}
          style={containerStyle}
          onPress={onPress}
          activeOpacity={0.9}
          accessibilityLabel={accessibilityLabel}
          accessibilityRole="button"
          testID={testID}
          {...props}
        >
          {children}
        </TouchableOpacity>
      );
    }

    return (
      <View ref={ref as any} style={containerStyle} testID={testID} {...props}>
        {children}
      </View>
    );
  }
);

Card.displayName = 'Card';

export interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  style?: ViewStyle;
}

export function CardHeader({ title, subtitle, action, style }: CardHeaderProps) {
  const { colors, typography } = useTheme();

  return (
    <View style={[styles.header, style]}>
      <View style={styles.headerContent}>
        <Text style={[styles.title, { fontSize: typography['heading-md'].size, lineHeight: typography['heading-md'].lineHeight, fontWeight: typography['heading-md'].weight, color: colors.text.primary }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.subtitle, { fontSize: typography['body-sm'].size, lineHeight: typography['body-sm'].lineHeight, color: colors.text.secondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
      {action && <View style={styles.action}>{action}</View>}
    </View>
  );
}

export interface CardContentProps {
  children: ReactNode;
  style?: ViewStyle;
}

export function CardContent({ children, style }: CardContentProps) {
  return <View style={[styles.content, style]}>{children}</View>;
}

export interface CardFooterProps {
  children: ReactNode;
  style?: ViewStyle;
}

export function CardFooter({ children, style }: CardFooterProps) {
  const { colors, spacing } = useTheme();
  return (
    <View style={[styles.footer, { borderTopColor: colors.border.primary, paddingTop: spacing[4] }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {},
  action: {},
  content: {},
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
  },
});