export type AppRoute =
  | 'dashboard'
  | 'instagram'
  | 'personality'
  | 'business'
  | 'settings';

export type InstagramConnectionStatus =
  | 'disconnected'
  | 'pending'
  | 'connected'
  | 'error';

export type CommunicationTone =
  | 'warm_friendly'
  | 'professional_respectful'
  | 'luxury_refined'
  | 'energetic_creative';

export type ResponseLength = 'concise' | 'balanced' | 'detailed';

export type EmojiUsage = 'none' | 'subtle' | 'moderate';

export type ComplaintHandling =
  | 'empathetic_escalate'
  | 'collect_order_details'
  | 'apologize_and_guide';

export type UnknownQuestionHandling =
  | 'handoff_to_human'
  | 'request_phone_number'
  | 'state_limitation_politely';

export interface UserAccount {
  id: string;
  fullName: string;
  phoneNumber: string;
  roleTitle: string;
  avatarUrl: string;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  user: UserAccount;
  isSimulated: boolean;
}

export interface OtpRequestResult {
  phoneNumber: string;
  expiresInSeconds: number;
  demoOtpCode?: string;
  isSimulated: boolean;
}

export interface InstagramConnectionState {
  username: string;
  status: InstagramConnectionStatus;
  metaPageName?: string;
  requestedAt?: string;
  connectedAt?: string;
  errorMessage?: string;
  isSimulated: boolean;
}

export interface MetaPage {
  id: string;
  name: string;
  accessToken: string;
  instagramAccountId?: string;
}

export interface BotConfigPage {
  pageId: string;
  instagramAccountId?: string;
  projectId: string;
  projectName: string;
}

export interface AssistantPersonality {
  assistantName: string;
  tone: CommunicationTone;
  formality: number; // 1 to 5
  friendliness: number; // 1 to 5
  responseLength: ResponseLength;
  greetingBehavior: string;
  emojiUsage: EmojiUsage;
  complaintHandling: ComplaintHandling;
  unknownQuestionHandling: UnknownQuestionHandling;
  customInstructions: string;
}

export interface BusinessProductItem {
  id: string;
  name: string;
  price: string;
  summary: string;
}

export interface BusinessFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BusinessProfile {
  businessName: string;
  category: string;
  description: string;
  products: BusinessProductItem[];
  targetAudience: string;
  contactPhone: string;
  websiteOrAddress: string;
  workingHours: string;
  shippingPolicy: string;
  returnPolicy: string;
  faqs: BusinessFaqItem[];
}

export interface AssistantRuntimeSettings {
  isActive: boolean;
  respondToDms: boolean;
  respondToStoryReplies: boolean;
  offHoursAutoNotice: boolean;
}

export interface SetupMilestone {
  id: 'account' | 'instagram' | 'personality' | 'business';
  title: string;
  description: string;
  completed: boolean;
  route: AppRoute;
}

export interface SetupReadinessSummary {
  totalPercent: number;
  businessCompletionPercent: number;
  personalityConfigured: boolean;
  milestones: SetupMilestone[];
  insightHeadline: string;
  insightSubtext: string;
  recommendedActionLabel: string;
  recommendedRoute: AppRoute;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

export interface WorkspaceState {
  session: AuthSession | null;
  instagram: InstagramConnectionState;
  personality: AssistantPersonality;
  business: BusinessProfile;
  settings: AssistantRuntimeSettings;
}
