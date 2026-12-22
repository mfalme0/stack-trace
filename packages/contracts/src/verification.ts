import { z } from 'zod';

export const verificationSessionSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  provider: z.string(),
  provider_session_reference: z.string(),
  status: z.enum(['started', 'pending', 'completed', 'failed', 'expired', 'cancelled']),
  started_at: z.string().datetime(),
  completed_at: z.string().datetime().nullable(),
  attempt_number: z.number().int().positive(),
  expires_at: z.string().datetime(),
});

export const createVerificationSessionSchema = z.object({
  // No input needed for now, could add provider preference later
});

export const verificationStatusSchema = z.object({
  status: z.enum(['unverified', 'pending', 'manual_review', 'verified', 'rejected', 'suspended', 'revoked']),
  session_id: z.string().uuid().nullable(),
  provider: z.string().nullable(),
});

export const retryVerificationSchema = z.object({
  // Empty body
});

export const appealSchema = z.object({
  reason: z.string().min(10).max(1000),
});

export type VerificationSession = z.infer<typeof verificationSessionSchema>;
export type CreateVerificationSessionInput = z.infer<typeof createVerificationSessionSchema>;
export type VerificationStatus = z.infer<typeof verificationStatusSchema>;
export type RetryVerificationInput = z.infer<typeof retryVerificationSchema>;
export type AppealInput = z.infer<typeof appealSchema>;