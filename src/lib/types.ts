export type UserRole = "user" | "admin";
export type SourceType = "archive" | "community";
export type QuoteStatus = "published" | "hidden";
export type ReportStatus = "pending" | "resolved" | "dismissed";

export interface Profile {
  id: string;
  username: string;
  fullName: string;
  email: string;
  passwordHash: string;
  bio: string;
  role: UserRole;
  createdAt: string;
}

export type PublicProfile = Omit<Profile, "passwordHash" | "email">;

export interface Figure {
  id: string;
  slug: string;
  name: string;
  era: string;
  lifespan: string;
  field: string;
  shortBio: string;
  portraitUrl: string | null;
}

export interface Quote {
  id: string;
  content: string;
  sourceType: SourceType;
  figureId: string | null;
  userId: string;
  sourceReference: string | null;
  status: QuoteStatus;
  tags: string[];
  likesCount: number;
  createdAt: string;
}

export interface Report {
  id: string;
  quoteId: string;
  reporterId: string;
  reason: string;
  status: ReportStatus;
  createdAt: string;
}

export interface StoreData {
  profiles: Profile[];
  figures: Figure[];
  quotes: Quote[];
  likes: Array<{ userId: string; quoteId: string; createdAt: string }>;
  bookmarks: Array<{ userId: string; quoteId: string; createdAt: string }>;
  reports: Report[];
}

export interface EnrichedQuote {
  id: string;
  content: string;
  sourceType: SourceType;
  sourceReference: string | null;
  status: QuoteStatus;
  tags: string[];
  likesCount: number;
  createdAt: string;
  authorName: string;
  authorMeta: string;
  authorHref: string;
  authorUsername?: string;
  figureSlug?: string;
  era?: string;
  userId: string;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
}

export interface EnrichedReport extends Report {
  quoteContent: string;
  quoteAuthor: string;
  quoteStatus: QuoteStatus;
  reporterName: string;
  reporterUsername: string;
}

export const ERAS = [
  "Yunani Kuno",
  "Romawi Kuno",
  "Zaman Keemasan Islam",
  "Renaisans",
  "Pencerahan",
  "Modern",
] as const;

export const TOPICS = [
  "Stoikisme",
  "Filsafat",
  "Sains",
  "Etika",
  "Kehidupan",
  "Pengetahuan",
  "Keadilan",
  "Pendidikan",
  "Keberanian",
  "Sastra",
] as const;
