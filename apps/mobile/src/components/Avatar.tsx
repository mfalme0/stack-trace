import { View, Image, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

interface AvatarProps {
  source?: { uri: string } | number;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  shape?: 'circle' | 'rounded';
  style?: ViewStyle;
  testID?: string;
}

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 56,
  xl: 72,
  xxl: 96,
};

const fontSizeMap = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 20,
  xl: 26,
  xxl: 34,
};

export function Avatar({
  source,
  name,
  size = 'md',
  shape = 'circle',
  style,
  testID,
}: AvatarProps) {
  const { theme } = useTheme();
  const dimension = sizeMap[size];
  const fontSize = fontSizeMap[size];

  const containerStyles: ViewStyle = {
    width: dimension,
    height: dimension,
    borderRadius: shape === 'circle' ? dimension / 2 : theme.borderRadius.md,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    ...style,
  };

  const imageStyles: ViewStyle = {
    width: '100%',
    height: '100%',
  };

  const textStyles: TextStyle = {
    fontSize,
    fontFamily: theme.typography.fontFamily.medium,
    color: theme.colors.onPrimary,
    textTransform: 'uppercase',
  };

  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (source) {
    return (
      <View style={containerStyles} testID={testID}>
        <Image source={source} style={imageStyles} resizeMode="cover" />
      </View>
    );
  }

  return (
    <View style={containerStyles} testID={testID} accessibilityLabel={name || 'Avatar'}>
      <Text style={textStyles}>{name ? getInitials(name) : '?'}</Text>
    </View>
  );
}

interface AvatarGroupProps {
  avatars: Array<{ source?: { uri: string } | number; name?: string }>;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  max?: number;
  style?: ViewStyle;
}

export function AvatarGroup({ avatars, size = 'md', max = 5, style }: AvatarGroupProps) {
  const { theme } = useTheme();
  const dimension = sizeMap[size];
  const overlap = dimension * 0.3;

  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <View style={[styles.group, { ...style }]}>
      {visibleAvatars.map((avatar, index) => (
        <View
          key={index}
          style={[
            styles.avatarWrapper,
            {
              marginLeft: index === 0 ? 0 : -overlap,
              zIndex: max - index,
            },
          ]}
        >
          <Avatar {...avatar} size={size} />
        </View>
      ))}
      {remainingCount > 0 && (
        <View
          style={[
            styles.avatarWrapper,
            {
              marginLeft: -overlap,
              zIndex: 0,
            },
          ]}
        >
          <View
            style={[
              {
                width: dimension,
                height: dimension,
                borderRadius: dimension / 2,
                backgroundColor: theme.colors.surface,
                borderWidth: 2,
                borderColor: theme.colors.background,
                justifyContent: 'center',
                alignItems: 'center',
              },
            ]}
          >
            <Text style={{ fontSize: fontSizeMap[size], fontWeight: '600', color: theme.colors.onSurface }}>
              +{remainingCount}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
  },
  avatarWrapper: {
    // Overlap handled by marginLeft
  },
});