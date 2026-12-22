import { z } from 'zod';

export const blockSchema = z.object({
  id: z.string().uuid(),
  blocker_user_id: z.string().uuid(),
  blocked_user_id: z.string().uuid(),
  created_at: z.string().datetime(),
});

export const createBlockSchema = z.object({
  // Empty body - user_id in URL
});

export const blocksSchema = z.object({
  blocks: z.array(blockSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const reportCategorySchema = z.enum([
  'impersonation',
  'scam',
  'harassment',
  'threats',
  'sexual_misconduct',
  'non_consensual_intimate_content',
  'hate_abuse',
  'underage',
  'spam',
  'other',
]);

export const reportSchema = z.object({
  id: z.string().uuid(),
  reporter_user_id: z.string().uuid(),
  reported_user_id: z.string().uuid(),
  category: reportCategorySchema,
  description: z.string().nullable(),
  status: z.enum(['pending', 'under_review', 'resolved', 'dismissed']),
  created_at: z.string().datetime(),
});

export const createReportSchema = z.object({
  reported_user_id: z.string().uuid(),
  category: reportCategorySchema,
  description: z.string().max(2000).optional(),
  message_ids: z.array(z.string().uuid()).optional(),
});

export const conversationReportSchema = z.object({
  category: reportCategorySchema,
  description: z.string().max(2000).optional(),
  message_ids: z.array(z.string().uuid()).optional(),
});

export type Block = z.infer<typeof blockSchema>;
export type CreateBlockInput = z.infer<typeof createBlockSchema>;
export type Blocks = z.infer<typeof blocksSchema>;
export type ReportCategory = z.infer<typeof reportCategorySchema>;
export type Report = z.infer<typeof reportSchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
export type ConversationReportInput = z.infer<typeof conversationReportSchema>;