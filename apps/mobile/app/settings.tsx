import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button, Card, Input } from '@/components';
import { useTheme } from '@/theme/ThemeProvider';
import { useState } from 'react';

export default function SettingsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme, themeMode, setThemeMode, toggleTheme } = useTheme();

  const { data: profile } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const response = await apiClient.get('/me');
      return response.data;
    },
  });

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [typingIndicators, setTypingIndicators] = useState(true);
  const [messagePreviews, setMessagePreviews] = useState(false);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiClient.post('/auth/logout', { refresh_token: '' });
            queryClient.clear();
            router.replace('/(auth)/signin' as any);
          } catch (err) {
            console.error('Logout failed:', err);
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.post('/me/deletion-request');
              Alert.alert('Account Deletion', 'Your account deletion has been requested. You will receive a confirmation email.');
            } catch (err) {
              Alert.alert('Error', 'Failed to request account deletion');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Account Section */}
      <Card style={styles.sectionCard} variant="elevated" padding="md">
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{profile?.email || 'Not set'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Phone</Text>
          <Text style={styles.infoValue}>{profile?.phone || 'Not set'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Verification</Text>
          <Text style={styles.infoValue}>✓ Verified</Text>
        </View>
      </Card>

      {/* Appearance Section */}
      <Card style={styles.sectionCard} variant="elevated" padding="md">
        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Theme</Text>
            <Text style={styles.settingDescription}>
              {themeMode === 'system' ? 'System Default' : themeMode === 'dark' ? 'Dark' : 'Light'}
            </Text>
          </View>
          <Button
            title={themeMode === 'dark' ? '🌙 Dark' : themeMode === 'light' ? '☀️ Light' : '📱 System'}
            onPress={toggleTheme}
            variant="outline"
            size="sm"
          />
        </View>
      </Card>

      {/* Notifications Section */}
      <Card style={styles.sectionCard} variant="elevated" padding="md">
        <Text style={styles.sectionTitle}>Notifications</Text>

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>Push Notifications</Text>
            <Text style={styles.toggleDescription}>Receive notifications for matches, messages, and likes</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            thumbColor={notificationsEnabled ? '#BB86FC' : '#888888'}
            trackColor={{ false: '#333333', true: '#BB86FC' }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>Message Previews</Text>
            <Text style={styles.toggleDescription}>Show message content in notifications</Text>
          </View>
          <Switch
            value={messagePreviews}
            onValueChange={setMessagePreviews}
            thumbColor={messagePreviews ? '#BB86FC' : '#888888'}
            trackColor={{ false: '#333333', true: '#BB86FC' }}
          />
        </View>
      </Card>

      {/* Privacy Section */}
      <Card style={styles.sectionCard} variant="elevated" padding="md">
        <Text style={styles.sectionTitle}>Privacy</Text>

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>Read Receipts</Text>
            <Text style={styles.toggleDescription}>Let others see when you've read their messages</Text>
          </View>
          <Switch
            value={readReceipts}
            onValueChange={setReadReceipts}
            thumbColor={readReceipts ? '#BB86FC' : '#888888'}
            trackColor={{ false: '#333333', true: '#BB86FC' }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <Text style={styles.toggleLabel}>Typing Indicators</Text>
            <Text style={styles.toggleDescription}>Show when you're typing a message</Text>
          </View>
          <Switch
            value={typingIndicators}
            onValueChange={setTypingIndicators}
            thumbColor={typingIndicators ? '#BB86FC' : '#888888'}
            trackColor={{ false: '#333333', true: '#BB86FC' }}
          />
        </View>

        <Button
          title="Data & Privacy"
          onPress={() => router.push('/settings/data' as any)}
          variant="outline"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>🔒</Text>}
        />
        <Button
          title="Blocked Users"
          onPress={() => router.push('/settings/blocked' as any)}
          variant="outline"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>🚫</Text>}
        />
      </Card>

      {/* Safety Section */}
      <Card style={styles.sectionCard} variant="elevated" padding="md">
        <Text style={styles.sectionTitle}>Safety</Text>
        <Button
          title="Safety Center"
          onPress={() => router.push('/settings/safety' as any)}
          variant="outline"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>🛡️</Text>}
        />
        <Button
          title="Report a Problem"
          onPress={() => router.push('/settings/report' as any)}
          variant="outline"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>📋</Text>}
        />
        <Button
          title="Community Guidelines"
          onPress={() => Alert.alert('Coming Soon', 'Community guidelines will be available soon')}
          variant="ghost"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>📖</Text>}
        />
      </Card>

      {/* Support Section */}
      <Card style={styles.sectionCard} variant="elevated" padding="md">
        <Text style={styles.sectionTitle}>Support</Text>
        <Button
          title="Help Center"
          onPress={() => Alert.alert('Coming Soon', 'Help center will be available soon')}
          variant="outline"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>❓</Text>}
        />
        <Button
          title="Contact Support"
          onPress={() => Alert.alert('Contact', 'Email: support@stacktrace.app')}
          variant="outline"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>✉️</Text>}
        />
        <Button
          title="Terms of Service"
          onPress={() => Alert.alert('Coming Soon', 'Terms of service will be available soon')}
          variant="ghost"
          fullWidth
        />
        <Button
          title="Privacy Policy"
          onPress={() => Alert.alert('Coming Soon', 'Privacy policy will be available soon')}
          variant="ghost"
          fullWidth
        />
      </Card>

      {/* Danger Zone */}
      <Card style={styles.dangerCard} variant="outlined" padding="md">
        <Text style={styles.dangerTitle}>Danger Zone</Text>
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="outline"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>🚪</Text>}
        />
        <Button
          title="Delete Account"
          onPress={handleDeleteAccount}
          variant="danger"
          fullWidth
          leftIcon={<Text style={{ fontSize: 18 }}>🗑️</Text>}
        />
      </Card>

      <Text style={styles.versionText}>Stack Trace v0.1.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  sectionCard: {
    // Card handles styling
  },
  dangerCard: {
    borderColor: '#F44336',
    backgroundColor: '#1A1A1A',
  },
  dangerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: '#888888',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  settingInfo: {
    flex: 1,
    gap: 2,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  settingDescription: {
    fontSize: 12,
    color: '#888888',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  toggleInfo: {
    flex: 1,
    gap: 2,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#F5F5F5',
  },
  toggleDescription: {
    fontSize: 12,
    color: '#888888',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#666666',
    marginTop: 24,
  },
});