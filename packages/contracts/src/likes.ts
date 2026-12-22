import { z } from 'zod';
import { discoveryProfileSchema } from './discovery';

export const likeSchema = z.object({
  id: z.string().uuid(),
  actor_user_id: z.string().uuid(),
  recipient_user_id: z.string().uuid(),
  type: z.enum(['regular', 'super']),
  created_at: z.string().datetime(),
  idempotency_key: z.string(),
});

export const createLikeSchema = z.object({
  idempotency_key: z.string().min(1).max(100),
});

export const passSchema = z.object({
  idempotency_key: z.string().min(1).max(100),
});

export const incomingLikeSchema = z.object({
  id: z.string().uuid(),
  actor_user_id: z.string().uuid(),
  type: z.enum(['regular', 'super']),
  created_at: z.string().datetime(),
  actor: discoveryProfileSchema,
});

export const incomingLikesSchema = z.object({
  likes: z.array(incomingLikeSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const outgoingLikeSchema = z.object({
  id: z.string().uuid(),
  recipient_user_id: z.string().uuid(),
  type: z.enum(['regular', 'super']),
  created_at: z.string().datetime(),
  recipient: discoveryProfileSchema,
});

export const outgoingLikesSchema = z.object({
  likes: z.array(outgoingLikeSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const matchSchema = z.object({
  id: z.string().uuid(),
  user_a_id: z.string().uuid(),
  user_b_id: z.string().uuid(),
  created_at: z.string().datetime(),
  status: z.enum(['active', 'unmatched']),
  other_user: discoveryProfileSchema,
});

export const matchesSchema = z.object({
  matches: z.array(matchSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const unmatchSchema = z.object({
  // Empty body
});

export type Like = z.infer<typeof likeSchema>;
export type CreateLikeInput = z.infer<typeof createLikeSchema>;
export type PassInput = z.infer<typeof passSchema>;
export type IncomingLike = z.infer<typeof incomingLikeSchema>;
export type IncomingLikes = z.infer<typeof incomingLikesSchema>;
export type OutgoingLike = z.infer<typeof outgoingLikeSchema>;
export type OutgoingLikes = z.infer<typeof outgoingLikesSchema>;
export type Match = z.infer<typeof matchSchema>;
export type Matches = z.infer<typeof matchesSchema>;
export type UnmatchInput = z.infer<typeof unmatchSchema>;