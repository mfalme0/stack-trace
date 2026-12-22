import { z } from 'zod';

export const errorSchema = z.object({
  code: z.string(),
  message: z.string(),
  request_id: z.string(),
  details: z.record(z.unknown()).optional(),
});

export const apiErrorSchema = z.object({
  error: errorSchema,
});

export const paginationParamsSchema = z.object({
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(20),
});

export const paginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    next_cursor: z.string().nullable(),
    has_more: z.boolean(),
  });

export const idempotencyKeySchema = z.string().min(1).max(100);

export const uuidSchema = z.string().uuid();

export const timestampSchema = z.string().datetime();

export type ApiError = z.infer<typeof apiErrorSchema>;
export type Error = z.infer<typeof errorSchema>;
export type PaginationParams = z.infer<typeof paginationParamsSchema>;