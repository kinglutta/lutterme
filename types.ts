export enum Category {
  News = 'News',
  Sports = 'Sports',
  Entertainment = 'Entertainment',
  Business = 'Business',
  Lifestyle = 'Lifestyle',
  Tech = 'Technology',
  World = 'World'
}

export type UserRole = 'admin' | 'writer' | 'user';
export type ArticleStatus = 'published' | 'pending' | 'draft' | 'rejected';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  /** Sanitized publisher HTML rendered by the in-app reader when available. */
  bodyHtml?: string;
  category: Category;
  author: string;
  authorId: string;
  publishedAt: string;
  location?: string;
  imageUrl: string;
  views: number;
  trending?: boolean;
  status: ArticleStatus;
  sourceUrl?: string;
  sourceName?: string;
  sourceIcon?: string;
  /** Set for headlines syndicated from an external publisher or Bing News. */
  sourceType?: 'publisher';
  /** True when AutoWire published the item without an admin review step. */
  autoPublished?: boolean;
  videoUrl?: string;
  isLive?: boolean;
}

export interface Comment {
  id: string;
  /** Optional for legacy comments saved before user IDs were recorded. */
  userId?: string;
  user: string;
  text: string;
  timestamp: string;
  likes: number;
}

export interface RoadmapItem {
  phase: string;
  title: string;
  description: string;
  timeline: string;
  status: 'completed' | 'in-progress' | 'planned';
  /** Delivered outcomes that should appear on the upgraded roadmap card. */
  highlights?: string[];
  /** Human-readable delivery milestone for completed phases. */
  shipped?: string;
}

export type MediaType = 'radio' | 'tv';

export interface MediaChannel {
  id: string;
  name: string;
  type: MediaType;
  streamUrl: string;
  logoUrl: string;
  category: string;
  frequency?: string;
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface WriterApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  motivation: string;
  experience: string;
  sampleTopics: string;
  submittedAt: string;
  status: ApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export type BadgeType = 'verified' | 'top_contributor' | 'trending_author' | 'early_adopter' | 'community_leader';

export interface UserBadge {
  type: BadgeType;
  label: string;
  icon: string;
  color: string;
}

export interface ForumCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  topicCount: number;
  postCount: number;
}

export interface ForumTopic {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  replies: ForumReply[];
  isPinned: boolean;
  isLocked: boolean;
  likes: number;
  likedBy: string[];
}

export interface ForumReply {
  id: string;
  topicId: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  likes: number;
  likedBy: string[];
  isAcceptedAnswer?: boolean;
}

export type PublisherApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface PublisherApplication {
  id: string;
  outletName: string;
  outletUrl: string;
  contactName: string;
  contactEmail: string;
  feedUrl: string;
  description: string;
  submittedAt: string;
  status: PublisherApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

export type LicenseType = 'attribution' | 'syndication' | 'partner';

export interface PublisherLicense {
  id: string;
  outletName: string;
  outletUrl: string;
  feedUrl: string;
  licenseType: LicenseType;
  grantedAt: string;
  expiresAt: string | null;
  grantedBy: string;
  active: boolean;
}

export type GrowthEventType =
  | 'reader-signup'
  | 'article-view'
  | 'story-share'
  | 'app-install'
  | 'newsletter-signup';

export interface GrowthEvent {
  id: string;
  eventType: GrowthEventType;
  occurredAt: string;
  metadata?: Record<string, string | number>;
}