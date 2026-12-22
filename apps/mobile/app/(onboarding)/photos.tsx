import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { Button, Input } from '@stack-trace/design-system';
import { Image, ArrowLeft, Plus, Camera, Trash2, X } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import * as ImagePicker from 'expo-image-picker';
import { api } from '@/api/client';
import { useState, useCallback } from 'react';

export default function PhotosScreen() {
  const { colors, spacing, typography } = useTheme();
  const [photos, setPhotos] = useState<Array<{ id: string; uri: string; isPrimary: boolean; order: number }>>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickImage = useCallback(async () => {
    if (photos.length >= 9) {
      Alert.alert('Limit reached', 'You can upload up to 9 photos.');
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant photo library access to upload photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const newPhoto = {
        id: `temp_${Date.now()}`,
        uri: result.assets[0].uri,
        isPrimary: photos.length === 0,
        order: photos.length,
      };
      setPhotos((prev) => [...prev, newPhoto]);
    }
  }, [photos.length]);

  const takePhoto = useCallback(async () => {
    if (photos.length >= 9) {
      Alert.alert('Limit reached', 'You can upload up to 9 photos.');
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera access to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const newPhoto = {
        id: `temp_${Date.now()}`,
        uri: result.assets[0].uri,
        isPrimary: photos.length === 0,
        order: photos.length,
      };
      setPhotos((prev) => [...prev, newPhoto]);
    }
  }, [photos.length]);

  const removePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i })));
  };

  const setPrimary = (id: string) => {
    setPhotos((prev) => prev.map((p) => ({ ...p, isPrimary: p.id === id })));
  };

  const handleContinue = async () => {
    if (photos.length === 0) {
      Alert.alert('At least one photo required', 'Please add at least one photo to continue.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const uploadSession = await api.post<{ uploadUrl: string; photoId: string }>('/me/photos/upload-session', {
        count: photos.length,
      });

      for (const photo of photos) {
        const formData = new FormData();
        formData.append('file', {
          uri: photo.uri,
          type: 'image/jpeg',
          name: 'photo.jpg',
        } as any);
        formData.append('isPrimary', String(photo.isPrimary));
        formData.append('order', String(photo.order));

        await fetch(uploadSession.data.uploadUrl, {
          method: 'PUT',
          body: formData,
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      router.push('/(onboarding)/about' as any);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to upload photos. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft size={20} color={colors.text.secondary} strokeWidth={2} />} accessibilityLabel="Back" onPress={() => router.back()}>
            Back
          </Button>
        </View>

        <View style={styles.progress}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '16.66%' }]} />
          </View>
          <Text style={styles.progressText}>Step 2 of 12</Text>
        </View>

        <View style={styles.titleSection}>
          <Text style={[styles.title, { fontSize: typography['display-md'].size, lineHeight: typography['display-md'].lineHeight, fontWeight: typography['display-md'].weight, color: colors.text.primary }]}>
            Your Photos
          </Text>
          <Text style={[styles.subtitle, { fontSize: typography['body-lg'].size, lineHeight: typography['body-lg'].lineHeight, color: colors.text.secondary }]}>
            Add at least one photo. You can upload up to 9. Drag to reorder.
          </Text>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.grid}>
          {photos.map((photo, index) => (
            <View key={photo.id} style={styles.photoWrapper}>
              <View style={styles.photoContainer}>
                <Image
                  source={{ uri: photo.uri }}
                  style={[styles.photo, photo.isPrimary && styles.photoPrimary]}
                  resizeMode="cover"
                />
                {photo.isPrimary && (
                  <View style={styles.primaryBadge}>
                    <Text style={styles.primaryBadgeText}>Primary</Text>
                  </View>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  style={styles.removeBtn}
                  onPress={() => removePhoto(photo.id)}
                  leftIcon={<X size={16} color={colors.semantic.danger.primary} strokeWidth={2} />}
                  accessibilityLabel={`Remove photo ${index + 1}`}
                >
                  Remove
                </Button>
                {!photo.isPrimary && (
                  <Button
                    variant="ghost"
                    size="sm"
                    style={styles.primaryBtn}
                    onPress={() => setPrimary(photo.id)}
                    leftIcon={<Plus size={16} color={colors.accent.primary} strokeWidth={2} />}
                    accessibilityLabel={`Set as primary`}
                  >
                    Set Primary
                  </Button>
                )}
              </View>
            </View>
          ))}

          {photos.length < 9 && (
            <View style={styles.addPhotoWrapper}>
              <Button
                variant="outline"
                size="lg"
                style={styles.addPhotoBtn}
                onPress={pickImage}
                leftIcon={<Plus size={24} color={colors.accent.primary} strokeWidth={2} />}
                accessibilityLabel="Add photo from library"
              >
                Add Photo
              </Button>
              <Button
                variant="ghost"
                size="md"
                style={styles.takePhotoBtn}
                onPress={takePhoto}
                leftIcon={<Camera size={20} color={colors.text.secondary} strokeWidth={2} />}
                accessibilityLabel="Take a photo"
              >
                Take Photo
              </Button>
            </View>
          )}
        </View>

        {photos.length > 0 && (
          <Button
            size="lg"
            fullWidth
            loading={isUploading}
            disabled={isUploading}
            onPress={handleContinue}
            accessibilityLabel="Continue to next step"
          >
            Continue
          </Button>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    gap: 24,
  },
  header: {
    marginTop: 10,
  },
  progress: {
    gap: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#2A2A2A',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#BB86FC',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#808080',
    textAlign: 'center',
  },
  titleSection: {
    marginTop: 20,
  },
  title: {},
  subtitle: {},
  errorContainer: {
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.3)',
    borderRadius: 12,
    padding: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#FF5252',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  photoWrapper: {
    width: 140,
  },
  photoContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1A1A1A',
  },
  photo: {
    width: 140,
    height: 140,
  },
  photoPrimary: {
    borderWidth: 2,
    borderColor: '#BB86FC',
  },
  primaryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#BB86FC',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  primaryBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#0A0A0A',
  },
  removeBtn: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
  },
  primaryBtn: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    marginTop: 32,
  },
  addPhotoWrapper: {
    width: 140,
    gap: 8,
  },
  addPhotoBtn: {
    height: 140,
    justifyContent: 'center',
  },
  takePhotoBtn: {},
});