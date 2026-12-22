import { View, Text, StyleSheet, ScrollView, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button, Card, Avatar, Input } from '@/components';
import { 
  FadeIn, 
  SlideIn, 
  PressableScale,
  ScaleIn,
  Skeleton 
} from '@stack-trace/design-system/motion';
import { useTheme } from '@/theme/ThemeProvider';
import { Profile } from '@stack-trace/contracts';
import { useState, useEffect } from 'react';

export default function ProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { theme } = useTheme();

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const response = await apiClient.get('/me');
      return response.data as Profile;
    },
  });

  const { data: wallet } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => {
      const response = await apiClient.get('/wallet');
      return response.data;
    },
  });

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    display_name: profile?.display_name || '',
    bio: profile?.bio || '',
    relationship_intention: profile?.relationship_intention || '',
    coarse_location_label: profile?.coarse_location_label || '',
    discoverable: profile?.discoverable ?? true,
  });

  const handleSave = async () => {
    try {
      await apiClient.patch('/me/profile', formData);
      queryClient.invalidateQueries({ queryKey: ['me'] });
      setEditMode(false);
    } catch (err) {
      console.error('Save failed:', err);
      Alert.alert('Error', 'Failed to save profile');
    }
  };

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

  if (isLoading && !profile) {
    return (
      <View style={styles.loadingContainer}>
        <Skeleton width="60%" height={24} />
        <Skeleton width="80%" height={16} style={{ marginTop: 8 }} />
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load profile</Text>
        <Button title="Retry" onPress={() => queryClient.invalidateQueries({ queryKey: ['me'] })} variant="primary" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Profile Header with entrance animation */}
      <FadeIn delay={100} duration={400}>
        <SlideIn direction="up" delay={100} distance={20} duration={400}>
          <ScaleIn delay={200} duration={500}>
            <Card style={styles.headerCard} variant="elevated" padding="lg">
              <View style={styles.headerContent}>
                <Avatar
                  source={profile?.photos?.[0] ? { uri: profile.photos[0] } : undefined}
                  name={profile?.display_name}
                  size="xxl"
                />
                <View style={styles.headerInfo}>
                  <FadeIn delay={300} duration={300}>
                    <Text style={styles.displayName}>{profile?.display_name}</Text>
                  </FadeIn>
                  <FadeIn delay={350} duration={300}>
                    <Text style={styles.verificationBadge}>✓ Verified</Text>
                  </FadeIn>
                  {wallet && wallet.cached_balance > 0 && (
                    <FadeIn delay={400} duration={300}>
                      <View style={styles.creditsRow}>
                        <Text style={styles.creditsText}>✨ {wallet.cached_balance} Super Likes</Text>
                        <PressableScale
                          onPress={() => router.push('/purchases' as any)}
                          scaleOnPress={0.95}
                        >
                          <Button
                            title="Buy More"
                            onPress={() => router.push('/purchases' as any)}
                            variant="outline"
                            size="sm"
                          />
                        </PressableScale>
                      </View>
                    </FadeIn>
                  )}
                </View>
              </View>
            </Card>
          </ScaleIn>
        </SlideIn>
      </FadeIn>

      {/* Basic Info */}
      <FadeIn delay={200} duration={300}>
        <SlideIn direction="up" delay={200} distance={20} duration={300}>
          <Card style={styles.sectionCard} variant="elevated" padding="md">
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>About</Text>
              <PressableScale
                onPress={() => setEditMode(!editMode)}
                scaleOnPress={0.95}
              >
                <Button
                  title={editMode ? 'Done' : 'Edit'}
                  onPress={() => setEditMode(!editMode)}
                  variant={editMode ? 'primary' : 'ghost'}
                  size="sm"
                />
              </PressableScale>
            </View>

            {editMode ? (
              <>
                <FadeIn delay={100} duration={300}>
                  <Input
                    label="Display Name"
                    value={formData.display_name}
                    onChangeText={(v) => setFormData({ ...formData, display_name: v })}
                    required
                  />
                </FadeIn>
                <FadeIn delay={150} duration={300}>
                  <Input
                    label="Bio"
                    value={formData.bio}
                    onChangeText={(v) => setFormData({ ...formData, bio: v })}
                    multiline
                    numberOfLines={4}
                    placeholder="Tell people about yourself..."
                  />
                </FadeIn>
                <FadeIn delay={200} duration={300}>
                  <Input
                    label="Relationship Intention"
                    value={formData.relationship_intention}
                    onChangeText={(v) => setFormData({ ...formData, relationship_intention: v })}
                    placeholder="What are you looking for?"
                  />
                </FadeIn>
                <FadeIn delay={250} duration={300}>
                  <Input
                    label="Location (approximate)"
                    value={formData.coarse_location_label}
                    onChangeText={(v) => setFormData({ ...formData, coarse_location_label: v })}
                    placeholder="e.g., Nairobi, Kenya"
                  />
                </FadeIn>
              </>
            ) : (
              <>
                {profile?.bio && (
                  <FadeIn delay={100} duration={300}>
                    <Text style={styles.bio}>{profile.bio}</Text>
                  </FadeIn>
                )}
                {profile?.relationship_intention && (
                  <FadeIn delay={150} duration={300}>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Looking for:</Text>
                      <Text style={styles.infoValue}>{profile.relationship_intention}</Text>
                    </View>
                  </FadeIn>
                )}
                {profile?.coarse_location_label && (
                  <FadeIn delay={200} duration={300}>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Location:</Text>
                      <Text style={styles.infoValue}>📍 {profile.coarse_location_label}</Text>
                    </View>
                  </FadeIn>
                )}
              </>
            )}
          </Card>
        </SlideIn>
      </FadeIn>

      {/* Discovery Preferences */}
      <FadeIn delay={300} duration={300}>
        <SlideIn direction="up" delay={300} distance={20} duration={300}>
          <Card style={styles.sectionCard} variant="elevated" padding="md">
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Discovery</Text>
              <PressableScale
                onPress={() => setEditMode(!editMode)}
                scaleOnPress={0.95}
              >
                <Button
                  title={editMode ? 'Done' : 'Edit'}
                  onPress={() => setEditMode(!editMode)}
                  variant={editMode ? 'primary' : 'ghost'}
                  size="sm"
                />
              </PressableScale>
            </View>

            {editMode ? (
              <>
                <FadeIn delay={100} duration={300}>
                  <Input
                    label="Minimum Age"
                    value={formData.discoverable ? '18' : ''}
                    onChangeText={() => {}}
                    placeholder="18"
                    keyboardType="numeric"
                  />
                </FadeIn>
                <FadeIn delay={150} duration={300}>
                  <Input
                    label="Maximum Age"
                    value={formData.discoverable ? '100' : ''}
                    onChangeText={() => {}}
                    placeholder="100"
                    keyboardType="numeric"
                  />
                </FadeIn>
                <FadeIn delay={200} duration={300}>
                  <Input
                    label="Max Distance (km)"
                    value={formData.discoverable ? '50' : ''}
                    onChangeText={() => {}}
                    placeholder="50"
                    keyboardType="numeric"
                  />
                </FadeIn>
              </>
            ) : (
              <>
                <FadeIn delay={100} duration={300}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Age Range:</Text>
                    <Text style={styles.infoValue}>18 - 100</Text>
                  </View>
                </FadeIn>
                <FadeIn delay={150} duration={300}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Max Distance:</Text>
                    <Text style={styles.infoValue}>50 km</Text>
                  </View>
                </FadeIn>
                <FadeIn delay={200} duration={300}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Visible:</Text>
                    <Text style={styles.infoValue}>
                      {profile?.discoverable ? 'Yes' : 'No (Hidden)'}
                    </Text>
                  </View>
                </FadeIn>
              </>
            )}

            {!editMode && (
              <FadeIn delay={300} duration={300}>
                <PressableScale
                  onPress={() => setEditMode(true)}
                  scaleOnPress={0.98}
                >
                  <Button
                    title="Edit Profile"
                    onPress={() => setEditMode(true)}
                    variant="primary"
                    fullWidth
                    style={styles.editButton}
                  />
                </PressableScale>
              </FadeIn>
            )}

            {editMode && (
              <FadeIn delay={300} duration={300}>
                <View style={styles.editActions}>
                  <PressableScale onPress={() => setEditMode(false)} scaleOnPress={0.98}>
                    <Button title="Cancel" onPress={() => setEditMode(false)} variant="ghost" fullWidth />
                  </PressableScale>
                  <PressableScale onPress={handleSave} scaleOnPress={0.98}>
                    <Button title="Save" onPress={handleSave} variant="primary" fullWidth />
                  </PressableScale>
                </View>
              </FadeIn>
            )}
          </Card>
        </SlideIn>
      </FadeIn>

      {/* Actions */}
      <FadeIn delay={400} duration={300}>
        <SlideIn direction="up" delay={400} distance={20} duration={300}>
          <Card style={styles.sectionCard} variant="elevated" padding="md">
            <Text style={styles.sectionTitle}>Account</Text>
            <PressableScale onPress={() => router.push('/purchases' as any)} scaleOnPress={0.98}>
              <Button
                title="Purchases & Super Likes"
                onPress={() => router.push('/purchases' as any)}
                variant="outline"
                fullWidth
                leftIcon={<Text style={{ fontSize: 18 }}>✨</Text>}
              />
            </PressableScale>
            <PressableScale onPress={() => router.push('/settings' as any)} scaleOnPress={0.98}>
              <Button
                title="Settings"
                onPress={() => router.push('/settings' as any)}
                variant="outline"
                fullWidth
                leftIcon={<Text style={{ fontSize: 18 }}>⚙️</Text>}
              />
            </PressableScale>
            <PressableScale onPress={() => router.push('/settings/safety' as any)} scaleOnPress={0.98}>
              <Button
                title="Help & Safety"
                onPress={() => router.push('/settings/safety' as any)}
                variant="outline"
                fullWidth
                leftIcon={<Text style={{ fontSize: 18 }}>🛡️</Text>}
              />
            </PressableScale>
            <PressableScale onPress={handleLogout} scaleOnPress={0.98}>
              <Button
                title="Logout"
                onPress={handleLogout}
                variant="danger"
                fullWidth
                leftIcon={<Text style={{ fontSize: 18 }}>🚪</Text>}
              />
            </PressableScale>
          </Card>
        </SlideIn>
      </FadeIn>

      <FadeIn delay={500} duration={300}>
        <Text style={styles.versionText}>Stack Trace v0.1.0</Text>
      </FadeIn>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#B0B0B0',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
  },
  headerCard: {
    // Card handles styling
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerInfo: {
    flex: 1,
    gap: 8,
  },
  displayName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F5',
  },
  verificationBadge: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4CAF50',
  },
  creditsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  creditsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#BB86FC',
  },
  sectionCard: {
    // Card handles styling
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  bio: {
    fontSize: 15,
    color: '#B0B0B0',
    lineHeight: 22,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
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
  editActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  editButton: {
    marginTop: 8,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#666666',
    marginTop: 24,
  },
});