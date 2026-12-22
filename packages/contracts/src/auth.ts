import { z } from 'zod';

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().regex(/^\+[1-9]\d{1,14}$/).optional(),
  password: z.string().min(8).max(128),
  date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
}).refine((data) => data.email || data.phone, {
  message: 'Either email or phone is required',
  path: ['email'],
});

export const loginSchema = z.object({
  identifier: z.string().min(1), // email or phone
  password: z.string().min(1),
});

export const refreshSchema = z.object({
  refresh_token: z.string().min(1),
});

export const emailVerifySchema = z.object({
  token: z.string().min(1),
});

export const phoneVerifySchema = z.object({
  code: z.string().length(6),
});

export const recoverySchema = z.object({
  identifier: z.string().min(1), // email or phone
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshInput = z.infer<typeof refreshSchema>;
export type EmailVerifyInput = z.infer<typeof emailVerifySchema>;
export type PhoneVerifyInput = z.infer<typeof phoneVerifySchema>;
export type RecoveryInput = z.infer<typeof recoverySchema>;

// Response schemas
export const authTokensSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  expires_in: z.number(),
  token_type: z.literal('Bearer'),
});

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  account_status: z.enum(['pending', 'active', 'paused', 'suspended', 'deletion_pending', 'deleted']),
  verification_status: z.enum(['unverified', 'pending', 'manual_review', 'verified', 'rejected', 'suspended', 'revoked']),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  last_login_at: z.string().datetime().nullable(),
});

export const authResponseSchema = z.object({
  user: userSchema,
  tokens: authTokensSchema,
});

export type AuthTokens = z.infer<typeof authTokensSchema>;
export type User = z.infer<typeof userSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;