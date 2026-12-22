import { z } from 'zod';

export const profileSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  display_name: z.string().min(1).max(100),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  age: z.number().int().min(18).max(120),
  bio: z.string().max(2000).nullable(),
  relationship_intention: z.string().max(50).nullable(),
  coarse_location_label: z.string().max(100).nullable(),
  discoverable: z.boolean(),
  published_at: z.string().datetime().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const updateProfileSchema = z.object({
  display_name: z.string().min(1).max(100).optional(),
  bio: z.string().max(2000).nullable().optional(),
  relationship_intention: z.string().max(50).nullable().optional(),
  coarse_location_label: z.string().max(100).nullable().optional(),
  discoverable: z.boolean().optional(),
});

export const photoSchema = z.object({
  id: z.string().uuid(),
  profile_id: z.string().uuid(),
  object_key: z.string(),
  moderation_status: z.enum(['pending', 'approved', 'rejected']),
  sort_order: z.number().int().nonnegative(),
  created_at: z.string().datetime(),
});

export const uploadSessionSchema = z.object({
  upload_url: z.string().url(),
  object_key: z.string(),
  expires_at: z.string().datetime(),
});

export const uploadPhotoSchema = z.object({
  object_key: z.string(),
  sort_order: z.number().int().nonnegative().optional(),
});

export const photoUploadResponseSchema = z.object({
  photo: photoSchema,
});

export const communicationPreferencesSchema = z.object({
  user_id: z.string().uuid(),
  directness: z.string().max(50).nullable().optional(),
  preferred_channels: z.array(z.string()).optional(),
  response_expectations: z.string().nullable().optional(),
  call_preferences: z.string().nullable().optional(),
  notification_expectations: z.string().nullable().optional(),
  updated_at: z.string().datetime(),
});

export const updateCommunicationPreferencesSchema = communicationPreferencesSchema.omit({
  user_id: true,
  updated_at: true,
}).partial();

export const discoveryPreferencesSchema = z.object({
  user_id: z.string().uuid(),
  minimum_age: z.number().int().min(18).max(100).default(18),
  maximum_age: z.number().int().min(18).max(100).default(100),
  max_distance: z.number().int().positive().nullable().optional(),
  relationship_intentions: z.array(z.string()).optional(),
  location_mode: z.enum(['approximate', 'manual', 'disabled']).default('approximate'),
  updated_at: z.string().datetime(),
});

export const updateDiscoveryPreferencesSchema = discoveryPreferencesSchema.omit({
  user_id: true,
  updated_at: true,
}).partial();

export const interestSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  category: z.string().nullable(),
  active: z.boolean(),
});

export const profilePromptSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  prompt_key: z.string(),
  answer: z.string(),
  visibility: z.enum(['public', 'matches_only', 'private']),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const updateProfilePromptSchema = z.object({
  prompt_key: z.string(),
  answer: z.string(),
  visibility: z.enum(['public', 'matches_only', 'private']).optional(),
});

export type Profile = z.infer<typeof profileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type Photo = z.infer<typeof photoSchema>;
export type UploadSession = z.infer<typeof uploadSessionSchema>;
export type UploadPhotoInput = z.infer<typeof uploadPhotoSchema>;
export type CommunicationPreferences = z.infer<typeof communicationPreferencesSchema>;
export type UpdateCommunicationPreferencesInput = z.infer<typeof updateCommunicationPreferencesSchema>;
export type DiscoveryPreferences = z.infer<typeof discoveryPreferencesSchema>;
export type UpdateDiscoveryPreferencesInput = z.infer<typeof updateDiscoveryPreferencesSchema>;
export type Interest = z.infer<typeof interestSchema>;
export type ProfilePrompt = z.infer<typeof profilePromptSchema>;
export type UpdateProfilePromptInput = z.infer<typeof updateProfilePromptSchema>;