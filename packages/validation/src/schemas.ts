import { z } from 'zod';

// Re-export contracts for convenience
export * from '@stack-trace/contracts';

// Client-specific validation schemas
export const emailSchema = z.string().email('Invalid email address');

export const phoneSchema = z.string().regex(/^\+[1-9]\d{1,14}$/, 'Invalid phone number (use E.164 format)');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password too long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const displayNameSchema = z
  .string()
  .min(1, 'Display name is required')
  .max(100, 'Display name too long')
  .regex(/^[\p{L}\p{N}\s\-']+$/u, 'Display name contains invalid characters');

export const bioSchema = z
  .string()
  .max(2000, 'Bio too long (max 2000 characters)')
  .optional()
  .nullable();

export const dateOfBirthSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')
  .refine((date) => {
    const birthDate = new Date(date);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();
    const actualAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;
    return actualAge >= 18;
  }, 'You must be at least 18 years old');

export const relationshipIntentionSchema = z
  .string()
  .max(50, 'Too long')
  .optional()
  .nullable();

export const locationLabelSchema = z
  .string()
  .max(100, 'Too long')
  .optional()
  .nullable();

export const promptAnswerSchema = z
  .string()
  .min(1, 'Answer cannot be empty')
  .max(500, 'Answer too long (max 500 characters)');

export const messageBodySchema = z
  .string()
  .min(1, 'Message cannot be empty')
  .max(10000, 'Message too long');

export const reportDescriptionSchema = z
  .string()
  .max(2000, 'Description too long')
  .optional();

export const appealReasonSchema = z
  .string()
  .min(10, 'Please provide more detail (at least 10 characters)')
  .max(1000, 'Reason too long');

// Form schemas for React Hook Form
export const loginFormSchema = z.object({
  identifier: z.string().min(1, 'Email or phone is required'),
  password: z.string().min(1, 'Password is required'),
});

export const registerFormSchema = z.object({
  email: emailSchema.optional(),
  phone: phoneSchema.optional(),
  password: passwordSchema,
  confirmPassword: z.string(),
  date_of_birth: dateOfBirthSchema,
  termsAccepted: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
  privacyAccepted: z.literal(true, { errorMap: () => ({ message: 'You must acknowledge the privacy notice' }) }),
  verificationAccepted: z.literal(true, { errorMap: () => ({ message: 'You must acknowledge verification is required' }) }),
}).refine((data) => data.email || data.phone, {
  message: 'Either email or phone is required',
  path: ['email'],
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const profileFormSchema = z.object({
  display_name: displayNameSchema,
  bio: bioSchema,
  relationship_intention: relationshipIntentionSchema,
  coarse_location_label: locationLabelSchema,
  discoverable: z.boolean().default(true),
});

export const communicationPreferencesFormSchema = z.object({
  directness: z.string().max(50).optional().nullable(),
  preferred_channels: z.array(z.string()).optional(),
  response_expectations: z.string().optional().nullable(),
  call_preferences: z.string().optional().nullable(),
  notification_expectations: z.string().optional().nullable(),
});

export const discoveryPreferencesFormSchema = z.object({
  minimum_age: z.number().int().min(18).max(100).default(18),
  maximum_age: z.number().int().min(18).max(100).default(100),
  max_distance: z.number().int().positive().optional().nullable(),
  relationship_intentions: z.array(z.string()).optional(),
  location_mode: z.enum(['approximate', 'manual', 'disabled']).default('approximate'),
});

export type LoginForm = z.infer<typeof loginFormSchema>;
export type RegisterForm = z.infer<typeof registerFormSchema>;
export type ProfileForm = z.infer<typeof profileFormSchema>;
export type CommunicationPreferencesForm = z.infer<typeof communicationPreferencesFormSchema>;
export type DiscoveryPreferencesForm = z.infer<typeof discoveryPreferencesFormSchema>;