import { z } from 'zod';
import { discoveryProfileSchema } from './discovery';

export const messageSchema = z.object({
  id: z.string().uuid(),
  conversation_id: z.string().uuid(),
  sender_user_id: z.string().uuid(),
  client_message_id: z.string(),
  body: z.string().nullable(),
  message_type: z.enum(['text', 'image', 'audio', 'video', 'file']),
  moderation_status: z.enum(['pending', 'approved', 'rejected']),
  created_at: z.string().datetime(),
  edited_at: z.string().datetime().nullable(),
  deleted_at: z.string().datetime().nullable(),
  sender: z.object({
    id: z.string().uuid(),
    display_name: z.string(),
  }).optional(),
});

export const sendMessageSchema = z.object({
  body: z.string().min(1).max(10000).optional(),
  message_type: z.enum(['text', 'image', 'audio', 'video', 'file']).default('text'),
  client_message_id: z.string().min(1).max(100),
  attachment_ids: z.array(z.string().uuid()).optional(),
});

export const messagesSchema = z.object({
  messages: z.array(messageSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const conversationSchema = z.object({
  id: z.string().uuid(),
  match_id: z.string().uuid(),
  created_at: z.string().datetime(),
  status: z.enum(['active', 'archived']),
  other_user: discoveryProfileSchema,
  last_message: messageSchema.nullable(),
  unread_count: z.number().int().nonnegative(),
});

export const conversationsSchema = z.object({
  conversations: z.array(conversationSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const readMessagesSchema = z.object({
  // Empty body - marks all as read up to latest
});

export const deleteMessageSchema = z.object({
  // Empty body
});

export const attachmentSchema = z.object({
  id: z.string().uuid(),
  message_id: z.string().uuid(),
  object_key: z.string(),
  media_type: z.string(),
  moderation_status: z.enum(['pending', 'approved', 'rejected']),
  created_at: z.string().datetime(),
});

export type Message = z.infer<typeof messageSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type Messages = z.infer<typeof messagesSchema>;
export type Conversation = z.infer<typeof conversationSchema>;
export type Conversations = z.infer<typeof conversationsSchema>;
export type ReadMessagesInput = z.infer<typeof readMessagesSchema>;
export type DeleteMessageInput = z.infer<typeof deleteMessageSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;