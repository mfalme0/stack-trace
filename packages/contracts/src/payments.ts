import { z } from 'zod';

export const walletSchema = z.object({
  user_id: z.string().uuid(),
  cached_balance: z.number().int().nonnegative(),
  updated_at: z.string().datetime(),
});

export const walletTransactionSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  transaction_type: z.enum(['purchase_credit', 'superlike_debit', 'refund', 'adjustment', 'expiry']),
  amount: z.number().int(), // positive for credit, negative for debit
  reference_type: z.string().nullable(),
  reference_id: z.string().uuid().nullable(),
  idempotency_key: z.string(),
  created_at: z.string().datetime(),
});

export const walletTransactionsSchema = z.object({
  transactions: z.array(walletTransactionSchema),
  next_cursor: z.string().nullable(),
  has_more: z.boolean(),
});

export const superlikePackSchema = z.object({
  sku: z.string(),
  credits: z.number().int().positive(),
  price_minor: z.number().int().positive(),
  currency: z.string().length(3),
  platform: z.enum(['ios', 'android', 'web']),
});

export const superlikePacksSchema = z.object({
  packs: z.array(superlikePackSchema),
});

export const purchaseSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  provider: z.string(),
  provider_reference: z.string(),
  product_sku: z.string(),
  amount_minor: z.number().int().positive(),
  currency: z.string().length(3),
  status: z.enum(['pending', 'confirmed', 'failed', 'refunded']),
  created_at: z.string().datetime(),
  confirmed_at: z.string().datetime().nullable(),
});

export const createPurchaseSchema = z.object({
  product_sku: z.string(),
  platform: z.enum(['ios', 'android', 'web']),
  provider_token: z.string().optional(), // For store receipts
  idempotency_key: z.string().min(1).max(100),
});

export const superlikeSendSchema = z.object({
  recipient_user_id: z.string().uuid(),
  idempotency_key: z.string().min(1).max(100),
});

export type Wallet = z.infer<typeof walletSchema>;
export type WalletTransaction = z.infer<typeof walletTransactionSchema>;
export type WalletTransactions = z.infer<typeof walletTransactionsSchema>;
export type SuperLikePack = z.infer<typeof superlikePackSchema>;
export type SuperLikePacks = z.infer<typeof superlikePacksSchema>;
export type Purchase = z.infer<typeof purchaseSchema>;
export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
export type SuperLikeSendInput = z.infer<typeof superlikeSendSchema>;