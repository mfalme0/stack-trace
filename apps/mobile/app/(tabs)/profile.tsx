import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Avatar } from '@stack-trace/design-system';
import { User, Settings, Edit3, Heart, Shield, Bell, Moon, HelpCircle, LogOut, Trash2, Key, Download, AlertCircle } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { api } from '@stack-trace/api-client';
import { useState } from 'react';

export default function ProfileScreen() {
  const { colors, spacing, typography } = useTheme();
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['profile', 'me'],
    queryFn: async () => {
      const response = await api.get('/me');
      return response.data;
    },
    enabled: !!user,
  });

  const handleLogout = async () => {
    await logout();
  };

  if (!user) {
    return <View style={styles.loading}><Text style={styles.loadingText}>Loading…</Text></View>;
  }

  const primaryPhoto = profile?.photos?.find((p: any) => p.isPrimary) || profile?.photos?.[0];

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.avatarWrapper}>
          <Avatar
            source={primaryPhoto ? { uri: primaryPhoto.url } : undefined}
            name={user.displayName}
            size="2xl"
            status={user.verificationStatus === 'verified' ? 'online' : undefined}
          />
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.name, { fontSize: typography['display-sm'].size, lineHeight: typography['display-sm'].lineHeight, fontWeight: typography['display-sm'].weight, color: colors.text.primary }]}>
            {user.displayName}
          </Text>
          <View style={styles.badges}>
            {user.verificationStatus === 'verified' && (
              <View style={styles.verifiedBadge}>
                <Shield size={12} color={colors.semantic.success.primary} strokeWidth={2} />
                <Text style={styles.badgeText}>Verified</Text>
              </View>
            )}
            {user.onboardingCompleted ? (
              <View style={styles.completeBadge}>
                <Heart size={12} color={colors.accent.primary} strokeWidth={2} />
                <Text style={styles.badgeText}>Complete</Text>
              </View>
            ) : (
              <View style={styles.incompleteBadge}>
                <AlertCircle size={12} color={colors.semantic.warning.primary} strokeWidth={2} />
                <Text style={styles.badgeText}>Incomplete</Text>
              </View>
            )}
          </View>
        </View>
        <Button
          variant="outline"
          size="sm"
          onPress={() => router.push('/settings/profile' as any)}
          leftIcon={<Edit3 size={16} color={colors.accent.primary} strokeWidth={2} />}
        >
          Edit Profile
        </Button>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<User size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Profile"
            onPress={() => router.push('/settings/profile' as any)}
          />
          <MenuItem
            icon={<Key size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Account Security"
            onPress={() => router.push('/settings/security' as any)}
          />
          <MenuItem
            icon={<Bell size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Notifications"
            onPress={() => router.push('/settings/notifications' as any)}
          />
          <MenuItem
            icon={<Moon size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Quiet Hours"
            onPress={() => router.push('/settings/quiet-hours' as any)}
          />
          <MenuItem
            icon={<Shield size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Privacy & Safety"
            onPress={() => router.push('/settings/privacy' as any)}
          />
          <MenuItem
            icon={<HelpCircle size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Help & Support"
            onPress={() => router.push('/settings/help' as any)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data & Privacy</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<Download size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Download My Data"
            onPress={() => router.push('/settings/data-export' as any)}
          />
          <MenuItem
            icon={<AlertCircle size={20} color={colors.semantic.danger.primary} strokeWidth={2} />}
            label="Delete Account"
            labelColor={colors.semantic.danger.primary}
            onPress={() => router.push('/settings/delete-account' as any)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App</Text>
        <View style={styles.menu}>
          <MenuItem
            icon={<Settings size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Settings"
            onPress={() => router.push('/settings' as any)}
          />
          <MenuItem
            icon={<LogOut size={20} color={colors.text.secondary} strokeWidth={2} />}
            label="Log Out"
            labelColor={colors.semantic.danger.primary}
            onPress={() => setShowLogoutConfirm(true)}
          />
        </View>
      </View>

      <View style={styles.version}>
        <Text style={styles.versionText}>Stack Trace v0.1.0</Text>
      </View>
    </ScrollView>
  );
}

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  labelColor?: string;
  onPress: () => void;
}

function MenuItem({ icon, label, labelColor, onPress }: MenuItemProps) {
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarWrapper: {},
  headerInfo: {
    flex: 1,
    gap: 8,
  },
  name: {},
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 230, 118, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 230, 118, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(187, 134, 252, 0.15)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  incompleteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 214, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 214, 0, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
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
  version: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: '#2A2A2A',
  },
  versionText: {
    fontSize: 12,
    color: '#808080',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
});