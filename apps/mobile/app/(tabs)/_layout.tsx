import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { LucideIcon, Home, Heart, MessageSquare, Users, User, Activity } from 'lucide-react-native';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

const TabBarIcon = ({ icon: Icon, focused, color, size }: { icon: LucideIcon; focused: boolean; color: string; size: number }) => (
  <View style={styles.iconContainer}>
    <Icon size={size} color={color} strokeWidth={focused ? 2.5 : 2} />
  </View>
);

const TabLabels = ['Discover', 'Likes', 'Matches', 'Chats', 'Profile'];
const TabIcons = [Home, Heart, Users, MessageSquare, User];

export default function TabsLayout() {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent.primary,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        cardStyle: { backgroundColor: colors.background.primary },
        gestureEnabled: true,
      }}
    >
      {TabLabels.map((label, index) => (
        <Tabs.Screen
          key={label}
          name={label.toLowerCase()}
          options={{
            title: label,
            tabBarIcon: ({ focused, color, size }) => (
              <TabBarIcon icon={TabIcons[index]} focused={focused} color={color} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#0A0A0A',
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A',
    paddingBottom: 8,
    height: 90,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.02,
    marginTop: 2,
  },
  iconContainer: {
    paddingVertical: 4,
  },
});