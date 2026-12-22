import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Button } from '@stack-trace/design-system';
import { User, Bell, Moon, Shield, Key, Download, AlertCircle, HelpCircle, Settings, Palette, Globe, Accessibility } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/features/auth/hooks/useAuth';

export default function SettingsScreen() {
  const { colors, spacing, typography } = useTheme();
  const { user } = useAuth();

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<User size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Profile"
            description="Display name, photos, bio"
            onPress={() => router.push('/settings/profile' as any)}
          />
          <MenuItem
            icon={<Key size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Account Security"
            description="Password, 2FA, sessions"
            onPress={() => router.push('/settings/security' as any)}
          />
          <MenuItem
            icon={<Download size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Download My Data"
            description="Export your account data"
            onPress={() => router.push('/settings/data-export' as any)}
          />
          <MenuItem
            icon={<AlertCircle size={20} color={colors.semantic.danger.primary} strokeWidth={2} />}
            label="Delete Account"
            description="Permanently delete your account"
            labelColor={colors.semantic.danger.primary}
            onPress={() => router.push('/settings/delete-account' as any)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<Bell size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Notifications"
            description="Push, email, in-app"
            onPress={() => router.push('/settings/notifications' as any)}
          />
          <MenuItem
            icon={<Moon size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Quiet Hours"
            description="Do not disturb schedule"
            onPress={() => router.push('/settings/quiet-hours' as any)}
          />
          <MenuItem
            icon={<Palette size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Appearance"
            description="Theme, font size"
            onPress={() => router.push('/settings/appearance' as any)}
          />
          <MenuItem
            icon={<Accessibility size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Accessibility"
            description="Reduced motion, large text, screen reader"
            onPress={() => router.push('/settings/accessibility' as any)}
          />
          <MenuItem
            icon={<Globe size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Language & Region"
            description="App language, date format"
            onPress={() => router.push('/settings/language' as any)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy & Safety</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<Shield size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Privacy Settings"
            description="Profile visibility, data sharing"
            onPress={() => router.push('/settings/privacy' as any)}
          />
          <MenuItem
            icon={<Shield size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Blocked Users"
            description="Manage blocked accounts"
            onPress={() => router.push('/settings/blocked' as any)}
          />
          <MenuItem
            icon={<Shield size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Reports"
            description="Your submitted reports"
            onPress={() => router.push('/settings/reports' as any)}
          />
          <MenuItem
            icon={<Shield size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Safety Center"
            description="Resources and guidelines"
            onPress={() => router.push('/settings/safety' as any)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Discovery</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<Settings size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Discovery Preferences"
            description="Age, distance, intentions, filters"
            onPress={() => router.push('/settings/discovery' as any)}
          />
          <MenuItem
            icon={<Settings size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Communication Preferences"
            description="Style, response time, features"
            onPress={() => router.push('/settings/communication' as any)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<HelpCircle size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Help Center"
            description="FAQs and guides"
            onPress={() => router.push('/settings/help' as any)}
          />
          <MenuItem
            icon={<HelpCircle size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Contact Support"
            description="Email or in-app chat"
            onPress={() => router.push('/settings/contact' as any)}
          />
          <MenuItem
            icon={<HelpCircle size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Terms of Service"
            description="Read our terms"
            onPress={() => router.push('/settings/terms' as any)}
          />
          <MenuItem
            icon={<HelpCircle size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Privacy Notice"
            description="Read our privacy policy"
            onPress={() => router.push('/settings/privacy-notice' as any)}
          />
        </View>
      </View>

      <View style={styles.version}>
        <Text style={styles.versionText}>Stack Trace v0.1.0</Text>
        <Text style={styles.versionText}>Built with Expo & React Native</Text>
      </View>
    </ScrollView>
  );
}

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  labelColor?: string;
  onPress: () => void;
}

function MenuItem({ icon, label, description, labelColor, onPress }: MenuItemProps) {
  const { colors } = useTheme();

  return (
    <Button
      variant="ghost"
      size="md"
      fullWidth
      onPress={onPress}
      leftIcon={icon}
      style={styles.menuItem}
    >
      <View style={styles.menuItemContent}>
        <Text style={[styles.menuLabel, { color: labelColor || colors.text.primary }]}>{label}</Text>
        {description && <Text style={styles.menuDesc}>{description}</Text>}
      </View>
    </Button>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 24,
  },
  header: {
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderColor: '#2A2A2A',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F5F5',
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#808080',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  menu: {
    gap: 4,
  },
  menuItem: {
    padding: 16,
    justifyContent: 'flex-start',
  },
  menuItemContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  menuDesc: {
    fontSize: 13,
    color: '#808080',
    marginTop: 2,
  },
  version: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: '#2A2A2A',
    gap: 4,
  },
  versionText: {
    fontSize: 12,
    color: '#808080',
  },
});