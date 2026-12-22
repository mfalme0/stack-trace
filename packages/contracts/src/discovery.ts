import { z } from 'zod';
import { profileSchema } from './profile';

export const discoveryProfileSchema = profileSchema.extend({
  // Only public fields from profile
  // distance is computed server-side and returned as coarse distance band
  distance_band: z.enum(['nearby', 'same_area', 'nearby_city', 'same_region', 'far']).nullable(),
  shared_interests_count: z.number().int().nonnegative().optional(),
  compatibility_notes: z.array(z.string()).optional(),
});

export const discoveryFeedSchema = z.object({
  profiles: z.array(discoveryProfileSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const discoveryParamsSchema = z.object({
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(50).default(20),
});

export const impressionSchema = z.object({
  profile_id: z.string().uuid(),
  feed_session_id: z.string().uuid(),
});

export type DiscoveryProfile = z.infer<typeof discoveryProfileSchema>;
export type DiscoveryFeed = z.infer<typeof discoveryFeedSchema>;
export type DiscoveryParams = z.infer<typeof discoveryParamsSchema>;
export type ImpressionInput = z.infer<typeof impressionSchema>;