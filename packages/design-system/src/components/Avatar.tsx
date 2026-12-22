import { forwardRef, ReactNode } from 'react';
import { Image, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export interface AvatarProps {
  source?: { uri: string } | number;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  statusSize?: 'sm' | 'md' | 'lg';
  badge?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  testID?: string;
  style?: any;
}

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 72,
  '2xl': 96,
};

const statusSizeMap = {
  sm: 8,
  md: 12,
  lg: 16,
};

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      source,
      name,
      size = 'md',
      shape = 'circle',
      status,
      statusSize = 'md',
      badge,
      onPress,
      accessibilityLabel,
      testID,
      style,
    },
    ref
  ) => {
    const { colors, spacing } = useTheme();
    const dimension = sizeMap[size];
    const statusDimension = statusSizeMap[statusSize];

    const borderRadius = shape === 'circle' ? dimension / 2 : 8;

    const getInitials = (displayName: string) => {
      const parts = displayName.trim().split(/\s+/);
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return parts[0].slice(0, 2).toUpperCase();
    };

    const getColorFromName = (displayName: string) => {
      const colors = [
        '#BB86FC', '#00E676', '#FFD600', '#FF5252', '#2979FF',
        '#FF6D00', '#00E5FF', '#76FF03', '#D500F9', '#2962FF',
      ];
      let hash = 0;
      for (let i = 0; i < displayName.length; i++) {
        hash = displayName.charCodeAt(i) + ((hash << 5) - hash);
      }
      return colors[Math.abs(hash) % colors.length];
    };

    const backgroundColor = source ? 'transparent' : name ? getColorFromName(name) : colors.border.secondary;
    const initials = name ? getInitials(name) : '?';

    const avatarContent = source ? (
      <Image
        source={source}
        style={[
          styles.image,
          { width: dimension, height: dimension, borderRadius },
        ]}
        resizeMode="cover"
      />
    ) : (
      <View
        style={[
          styles.initials,
          { width: dimension, height: dimension, borderRadius, backgroundColor },
        ]}
      >
        <Text style={[styles.initialsText, { fontSize: dimension * 0.35, color: colors.background.primary }]}>
          {initials}
        </Text>
      </View>
    );

    const statusIndicator = status ? (
      <View
        style={[
          styles.status,
          {
            width: statusDimension,
            height: statusDimension,
            borderRadius: statusDimension / 2,
            borderWidth: 2,
            borderColor: colors.background.primary,
            backgroundColor:
              status === 'online'
                ? colors.semantic.success.primary
                : status === 'busy'
                ? colors.semantic.danger.primary
                : status === 'away'
                ? colors.semantic.warning.primary
                : colors.text.tertiary,
          },
        ]}
      />
    ) : null;

    const handlePress = () => {
      if (onPress) onPress();
    };

    return (
      <View
        ref={ref as any}
        style={[styles.container, { position: 'relative' }, style]}
        onPress={handlePress}
        accessibilityLabel={accessibilityLabel || name}
        accessibilityRole={onPress ? 'button' : 'image'}
        accessibilityState={{ busy: !!status && status !== 'online' }}
        testID={testID}
      >
        {avatarContent}
        {statusIndicator}
        {badge && <View style={styles.badge}>{badge}</View>}
      </View>
    );
  }
);

Avatar.displayName = 'Avatar';

export interface AvatarGroupProps {
  avatars: Array<{ source?: { uri: string }; name?: string; id: string }>;
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  onPress?: (id: string) => void;
  testID?: string;
}

export function AvatarGroup({ avatars, max = 5, size = 'md', onPress, testID }: AvatarGroupProps) {
  const { colors, spacing } = useTheme();
  const dimension = sizeMap[size];
  const overlap = dimension * 0.25;
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <View style={styles.group} testID={testID} accessibilityLabel={`${avatars.length} people`}>
      {visibleAvatars.map((avatar, index) => (
        <View
          key={avatar.id}
          style={[
            styles.groupItem,
            { zIndex: max - index, marginLeft: index === 0 ? 0 : -overlap },
          ]}
        >
          <Avatar
            source={avatar.source}
            name={avatar.name}
            size={size}
            onPress={() => onPress?.(avatar.id)}
            accessibilityLabel={avatar.name}
          />
        </View>
      ))}
      {remainingCount > 0 && (
        <View
          style={[
            styles.groupItem,
            styles.moreIndicator,
            { zIndex: 0, marginLeft: -overlap, width: dimension, height: dimension },
          ]}
        >
          <Text style={styles.moreText}>+{remainingCount}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  image: {},
  initials: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontWeight: '600',
  },
  status: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupItem: {},
  moreIndicator: {
    backgroundColor: colors.surface.primary,
    borderWidth: 2,
    borderColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: sizeMap.md / 2,
  },
  moreText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text.secondary,
  },
});