export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface User {
  id: string;
  email: string;
  phone?: string;
  displayName: string;
  dateOfBirth: string;
  age: number;
  isVerified: boolean;
  verificationStatus: VerificationStatus;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type VerificationStatus =
  | 'unverified'
  | 'pending'
  | 'verified'
  | 'manual_review'
  | 'rejected'
  | 'suspended'
  | 'revoked';

export interface Profile {
  id: string;
  userId: string;
  displayName: string;
  age: number;
  location: CoarseLocation;
  photos: Photo[];
  prompts: ProfilePrompt[];
  interests: Interest[];
  intentions: RelationshipIntention;
  values: Value[];
  communicationPreferences: CommunicationPreferences;
  discoveryPreferences: DiscoveryPreferences;
  accessibilityPreferences: AccessibilityPreferences;
  verificationStatus: VerificationStatus;
  isDiscoverable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CoarseLocation {
  area: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Photo {
  id: string;
  url: string;
  thumbnailUrl: string;
  order: number;
  isPrimary: boolean;
  uploadedAt: string;
}

export interface ProfilePrompt {
  id: string;
  question: string;
  answer: string;
  order: number;
}

export interface Interest {
  id: string;
  name: string;
  category: string;
}

export interface RelationshipIntention {
  type: 'long_term' | 'short_term' | 'casual' | 'friendship' | 'exploring';
  description?: string;
}

export interface Value {
  id: string;
  name: string;
  importance: 'core' | 'important' | 'nice_to_have';
}

export interface CommunicationPreferences {
  preferredStyle: 'direct' | 'thoughtful' | 'playful' | 'deep';
  responseTimeExpectation: 'immediate' | 'within_hours' | 'within_day' | 'flexible';
  voiceNotes: boolean;
  videoCalls: boolean;
  readReceipts: boolean;
  typingIndicators: boolean;
}

export interface DiscoveryPreferences {
  ageRange: { min: number; max: number };
  distanceKm: number;
  intentions: RelationshipIntention['type'][];
  interests: string[];
  values: string[];
  verifiedOnly: boolean;
  showMeTo: 'everyone' | 'verified_only' | 'matches_only';
}

export interface AccessibilityPreferences {
  reducedMotion: boolean;
  largeText: boolean;
  highContrast: boolean;
  screenReaderOptimized: boolean;
  hapticFeedback: boolean;
}

export interface VerificationSession {
  id: string;
  provider: string;
  providerReference: string;
  status: 'created' | 'in_progress' | 'completed' | 'failed' | 'expired';
  returnUrl: string;
  expiresAt: string;
  createdAt: string;
}

export interface DiscoveryCandidate {
  profile: Profile;
  compatibility: CompatibilitySignal[];
  distanceBand: string;
}

export interface CompatibilitySignal {
  type: 'shared_interest' | 'shared_value' | 'shared_intention' | 'communication_match';
  label: string;
  detail?: string;
}

export interface Like {
  id: string;
  fromUserId: string;
  toUserId: string;
  type: 'regular' | 'super';
  status: 'pending' | 'matched' | 'passed' | 'expired';
  createdAt: string;
}

export interface Match {
  id: string;
  users: [User, User];
  createdAt: string;
  lastMessageAt?: string;
  unreadCount: number;
}

export interface Conversation {
  id: string;
  matchId: string;
  participant: User;
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'voice' | 'system';
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface SuperLikePack {
  id: string;
  name: string;
  count: number;
  price: number;
  currency: string;
  formattedPrice: string;
  popular?: boolean;
}

export interface Wallet {
  superLikeCredits: number;
  currency: string;
}

export interface Transaction {
  id: string;
  type: 'purchase' | 'super_like_sent' | 'refund' | 'bonus';
  amount: number;
  currency: string;
  description: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  createdAt: string;
}

export interface Block {
  id: string;
  blockedUserId: string;
  blockedUser: User;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: ReportReason;
  details?: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed';
  createdAt: string;
}

export type ReportReason =
  | 'impersonation'
  | 'harassment'
  | 'threats'
  | 'scam_fraud'
  | 'sexual_misconduct'
  | 'underage_concern'
  | 'spam'
  | 'hate_abuse'
  | 'other';

export interface NotificationPreferences {
  pushEnabled: boolean;
  likes: boolean;
  matches: boolean;
  messages: boolean;
  superLikes: boolean;
  verificationUpdates: boolean;
  securityAlerts: boolean;
  marketing: boolean;
  quietHours: { start: string; end: string } | null;
}

export interface AccessibilityPreferencesDTO {
  reducedMotion: boolean;
  largeText: boolean;
  highContrast: boolean;
  screenReaderOptimized: boolean;
  hapticFeedback: boolean;
}

export interface LegalAcceptances {
  termsVersion: string;
  privacyVersion: string;
  acceptedAt: string;
}

export interface DataExportRequest {
  id: string;
  status: 'pending' | 'processing' | 'ready' | 'failed';
  downloadUrl?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface DeletionRequest {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  reason?: string;
  createdAt: string;
}