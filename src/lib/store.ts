import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { hashPassword } from "./crypto";
import { SEED_CURATOR_ID, SEED_FIGURES, SEED_QUOTES } from "./seed";
import type {
  EnrichedQuote,
  EnrichedReport,
  Figure,
  Profile,
  PublicProfile,
  Quote,
  QuoteStatus,
  Report,
  ReportStatus,
  SourceType,
  StoreData,
} from "./types";

const DEFAULT_STORE_PATH = path.join(process.cwd(), "data", "loka-hikmah.json");

export const DEMO_ADMIN_EMAIL = "kurator@lokahikmah.local";
export const DEMO_ADMIN_PASSWORD = "kurator-demo-2026";

function getStorePath(): string {
  return process.env.LOKA_STORE_PATH || DEFAULT_STORE_PATH;
}

function getSupabaseConfig(): {
  url: string;
  key: string;
  secret: string;
} | null {
  if (process.env.LOKA_STORE_PATH) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secret = process.env.LOKA_DB_SECRET;
  if (!url || !key || !secret) return null;
  return { url, key, secret };
}

let cachedClient: SupabaseClient | null = null;
function getSupabaseClient(): { client: SupabaseClient; secret: string } | null {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  if (!cachedClient) {
    cachedClient = createClient(cfg.url, cfg.key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return { client: cachedClient, secret: cfg.secret };
}

function createInitialStore(): StoreData {
  const curatorProfile: Profile = {
    id: SEED_CURATOR_ID,
    username: "kurator_arsip",
    fullName: "Kurator Arsip Loka Hikmah",
    email: DEMO_ADMIN_EMAIL,
    passwordHash: hashPassword(DEMO_ADMIN_PASSWORD, "lokahikmahseed01"),
    bio: "Akun kurator bawaan untuk moderasi laporan dan pengelolaan arsip tokoh historis.",
    role: "admin",
    createdAt: "2026-01-01T00:00:00.000Z",
  };

  return {
    profiles: [curatorProfile],
    figures: SEED_FIGURES.map((f) => ({ ...f })),
    quotes: SEED_QUOTES.map((q) => ({ ...q, tags: [...q.tags] })),
    likes: [],
    bookmarks: [],
    reports: [],
  };
}

function readLocalStore(): StoreData {
  const storePath = getStorePath();
  if (!fs.existsSync(/*turbopackIgnore: true*/ storePath)) {
    const initial = createInitialStore();
    writeLocalStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(/*turbopackIgnore: true*/ storePath, "utf8");
    const parsed = JSON.parse(raw) as StoreData;
    if (!parsed || !Array.isArray(parsed.quotes) || !Array.isArray(parsed.figures)) {
      const initial = createInitialStore();
      writeLocalStore(initial);
      return initial;
    }
    return parsed;
  } catch {
    const initial = createInitialStore();
    writeLocalStore(initial);
    return initial;
  }
}

function writeLocalStore(data: StoreData): void {
  const storePath = getStorePath();
  const dir = path.dirname(storePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${storePath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, storePath);
}

async function loadStore(): Promise<StoreData> {
  const sb = getSupabaseClient();
  if (!sb) return readLocalStore();

  const { data, error } = await sb.client.rpc("loka_get_state", {
    p_secret: sb.secret,
  });
  if (error || !data) {
    throw new Error(`Supabase loka_get_state gagal: ${error?.message || "kosong"}`);
  }
  return data as StoreData;
}

export function toPublicProfile(profile: Profile): PublicProfile {
  return {
    id: profile.id,
    username: profile.username,
    fullName: profile.fullName,
    bio: profile.bio,
    role: profile.role,
    createdAt: profile.createdAt,
  };
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function enrichQuote(
  quote: Quote,
  store: StoreData,
  currentUserId: string | null
): EnrichedQuote {
  const figure = quote.figureId
    ? store.figures.find((f) => f.id === quote.figureId)
    : undefined;
  const user = store.profiles.find((p) => p.id === quote.userId);

  const isArchive = quote.sourceType === "archive" && figure;
  const authorName = isArchive
    ? figure.name
    : user?.fullName || "Penulis Komunitas";
  const authorMeta = isArchive
    ? `${figure.field} · ${figure.era}`
    : user
      ? `@${user.username} · Suara Pengguna`
      : "Suara Pengguna";
  const authorHref = isArchive
    ? `/tokoh/${figure.slug}`
    : user
      ? `/profil/${user.username}`
      : "/";

  const likedByMe = currentUserId
    ? store.likes.some((l) => l.userId === currentUserId && l.quoteId === quote.id)
    : false;
  const bookmarkedByMe = currentUserId
    ? store.bookmarks.some((b) => b.userId === currentUserId && b.quoteId === quote.id)
    : false;

  return {
    id: quote.id,
    content: quote.content,
    sourceType: quote.sourceType,
    sourceReference: quote.sourceReference,
    status: quote.status,
    tags: quote.tags,
    likesCount: quote.likesCount,
    createdAt: quote.createdAt,
    authorName,
    authorMeta,
    authorHref,
    authorUsername: user?.username,
    figureSlug: figure?.slug,
    era: figure?.era,
    userId: quote.userId,
    likedByMe,
    bookmarkedByMe,
  };
}

export async function getProfileById(id: string): Promise<PublicProfile | null> {
  const store = await loadStore();
  const found = store.profiles.find((p) => p.id === id);
  return found ? toPublicProfile(found) : null;
}

export async function getProfileByUsername(
  username: string
): Promise<PublicProfile | null> {
  const store = await loadStore();
  const normalized = username.toLowerCase();
  const found = store.profiles.find((p) => p.username.toLowerCase() === normalized);
  return found ? toPublicProfile(found) : null;
}

export async function getProfileByEmail(email: string): Promise<Profile | null> {
  const store = await loadStore();
  const normalized = email.toLowerCase();
  return store.profiles.find((p) => p.email.toLowerCase() === normalized) ?? null;
}

export interface QuoteFilters {
  q?: string;
  source?: "all" | SourceType;
  topic?: string;
  era?: string;
  includeHidden?: boolean;
}

export async function queryQuotes(
  filters: QuoteFilters = {},
  currentUserId: string | null = null
): Promise<EnrichedQuote[]> {
  const store = await loadStore();
  const qNorm = (filters.q ?? "").trim().toLowerCase();
  const source = filters.source ?? "all";
  const topic = (filters.topic ?? "").trim().toLowerCase();
  const era = (filters.era ?? "").trim().toLowerCase();

  return store.quotes
    .filter((item) => (filters.includeHidden ? true : item.status === "published"))
    .map((item) => enrichQuote(item, store, currentUserId))
    .filter((item) => {
      if (source !== "all" && item.sourceType !== source) return false;
      if (topic && !item.tags.some((t) => t.toLowerCase() === topic)) return false;
      if (era && (item.era ?? "").toLowerCase() !== era) return false;
      if (qNorm) {
        const haystack = [
          item.content,
          item.authorName,
          item.authorMeta,
          item.sourceReference ?? "",
          item.tags.join(" "),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(qNorm)) return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getQuoteOfTheDay(
  currentUserId: string | null = null,
  dateOverride?: Date
): Promise<EnrichedQuote | null> {
  const store = await loadStore();
  const archiveQuotes = store.quotes.filter(
    (q) => q.status === "published" && q.sourceType === "archive"
  );
  if (archiveQuotes.length === 0) return null;
  const now = dateOverride ?? new Date();
  const dayOrdinal = Math.floor(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86_400_000
  );
  const picked = archiveQuotes[Math.abs(dayOrdinal) % archiveQuotes.length];
  return enrichQuote(picked, store, currentUserId);
}

export async function getQuoteById(
  id: string,
  currentUserId: string | null = null,
  allowHidden = false
): Promise<EnrichedQuote | null> {
  const store = await loadStore();
  const found = store.quotes.find((q) => q.id === id);
  if (!found) return null;
  if (!allowHidden && found.status !== "published") return null;
  return enrichQuote(found, store, currentUserId);
}

export async function getRelatedQuotes(
  target: EnrichedQuote,
  currentUserId: string | null = null,
  limit = 4
): Promise<EnrichedQuote[]> {
  const all = (await queryQuotes({}, currentUserId)).filter((q) => q.id !== target.id);
  const scored = all.map((candidate) => {
    const sharedTags = candidate.tags.filter((t) => target.tags.includes(t)).length;
    const sameAuthor = candidate.authorHref === target.authorHref ? 2 : 0;
    const sameEra = candidate.era && candidate.era === target.era ? 1 : 0;
    return { candidate, score: sharedTags * 2 + sameAuthor + sameEra };
  });
  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

export async function getAllFigures(filters?: {
  q?: string;
  era?: string;
  field?: string;
}): Promise<Array<Figure & { quoteCount: number }>> {
  const store = await loadStore();
  const qNorm = (filters?.q ?? "").trim().toLowerCase();
  const eraNorm = (filters?.era ?? "").trim().toLowerCase();
  const fieldNorm = (filters?.field ?? "").trim().toLowerCase();

  return store.figures
    .map((fig) => ({
      ...fig,
      quoteCount: store.quotes.filter(
        (q) => q.figureId === fig.id && q.status === "published"
      ).length,
    }))
    .filter((fig) => {
      if (eraNorm && fig.era.toLowerCase() !== eraNorm) return false;
      if (fieldNorm && !fig.field.toLowerCase().includes(fieldNorm)) return false;
      if (qNorm) {
        const hay = `${fig.name} ${fig.era} ${fig.field} ${fig.shortBio}`.toLowerCase();
        if (!hay.includes(qNorm)) return false;
      }
      return true;
    });
}

export async function getFigureBySlug(
  slug: string,
  currentUserId: string | null = null
): Promise<{ figure: Figure; quotes: EnrichedQuote[] } | null> {
  const store = await loadStore();
  const figure = store.figures.find((f) => f.slug === slug);
  if (!figure) return null;
  const quotes = store.quotes
    .filter((q) => q.figureId === figure.id && q.status === "published")
    .map((q) => enrichQuote(q, store, currentUserId));
  return { figure, quotes };
}

export async function getUserQuotesByUsername(
  username: string,
  currentUserId: string | null = null
): Promise<{ profile: PublicProfile; quotes: EnrichedQuote[] } | null> {
  const store = await loadStore();
  const found = store.profiles.find(
    (p) => p.username.toLowerCase() === username.toLowerCase()
  );
  if (!found) return null;
  const isOwnerOrAdmin =
    currentUserId === found.id ||
    store.profiles.some((p) => p.id === currentUserId && p.role === "admin");

  const quotes = store.quotes
    .filter(
      (q) =>
        q.userId === found.id &&
        q.sourceType === "community" &&
        (isOwnerOrAdmin || q.status === "published")
    )
    .map((q) => enrichQuote(q, store, currentUserId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return { profile: toPublicProfile(found), quotes };
}

export async function getUserCollections(userId: string): Promise<{
  bookmarked: EnrichedQuote[];
  liked: EnrichedQuote[];
}> {
  const store = await loadStore();
  const bookmarkedIds = new Set(
    store.bookmarks.filter((b) => b.userId === userId).map((b) => b.quoteId)
  );
  const likedIds = new Set(
    store.likes.filter((l) => l.userId === userId).map((l) => l.quoteId)
  );

  const published = store.quotes.filter((q) => q.status === "published");
  return {
    bookmarked: published
      .filter((q) => bookmarkedIds.has(q.id))
      .map((q) => enrichQuote(q, store, userId)),
    liked: published
      .filter((q) => likedIds.has(q.id))
      .map((q) => enrichQuote(q, store, userId)),
  };
}

export async function getAdminReports(): Promise<EnrichedReport[]> {
  const store = await loadStore();
  return store.reports
    .map((r) => {
      const quote = store.quotes.find((q) => q.id === r.quoteId);
      const reporter = store.profiles.find((p) => p.id === r.reporterId);
      const enriched = quote ? enrichQuote(quote, store, null) : null;
      return {
        ...r,
        quoteContent: quote?.content ?? "[Kutipan telah dihapus]",
        quoteAuthor: enriched?.authorName ?? "Tidak diketahui",
        quoteStatus: quote?.status ?? "hidden",
        reporterName: reporter?.fullName ?? "Pengguna",
        reporterUsername: reporter?.username ?? "anonim",
      };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function registerProfile(input: {
  fullName: string;
  username: string;
  email: string;
  password: string;
}): Promise<{ ok: true; profile: PublicProfile } | { ok: false; error: string }> {
  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  const passHash = hashPassword(input.password);

  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_register_profile", {
      p_secret: sb.secret,
      p_id: id,
      p_username: input.username,
      p_full_name: input.fullName,
      p_email: input.email,
      p_password_hash: passHash,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: true; profile: PublicProfile } | { ok: false; error: string };
  }

  const store = readLocalStore();
  if (store.profiles.some((p) => p.email.toLowerCase() === input.email.toLowerCase())) {
    return { ok: false, error: "Alamat email ini sudah terdaftar." };
  }
  if (
    store.profiles.some((p) => p.username.toLowerCase() === input.username.toLowerCase())
  ) {
    return { ok: false, error: "Username ini sudah digunakan pembaca lain." };
  }

  const profile: Profile = {
    id,
    username: input.username,
    fullName: input.fullName,
    email: input.email,
    passwordHash: passHash,
    bio: "",
    role: "user",
    createdAt: new Date().toISOString(),
  };

  store.profiles.push(profile);
  writeLocalStore(store);
  return { ok: true, profile: toPublicProfile(profile) };
}

export async function insertCommunityQuote(input: {
  userId: string;
  content: string;
  sourceReference: string;
  tags: string[];
}): Promise<Quote> {
  const id = `q-usr-${crypto.randomUUID().slice(0, 8)}`;
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_insert_quote", {
      p_secret: sb.secret,
      p_id: id,
      p_content: input.content,
      p_source_type: "community",
      p_figure_id: null,
      p_user_id: input.userId,
      p_source_reference: input.sourceReference || null,
      p_tags: input.tags,
    });
    if (error || !data) {
      throw new Error(error?.message || "Gagal menyimpan kutipan ke Supabase.");
    }
    return data as Quote;
  }

  const store = readLocalStore();
  const quote: Quote = {
    id,
    content: input.content,
    sourceType: "community",
    figureId: null,
    userId: input.userId,
    sourceReference: input.sourceReference || null,
    status: "published",
    tags: input.tags,
    likesCount: 0,
    createdAt: new Date().toISOString(),
  };
  store.quotes.unshift(quote);
  writeLocalStore(store);
  return quote;
}

export async function editQuoteRecord(input: {
  quoteId: string;
  actorId: string;
  isAdmin: boolean;
  content: string;
  sourceReference: string;
  tags: string[];
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_edit_quote", {
      p_secret: sb.secret,
      p_quote_id: input.quoteId,
      p_actor_id: input.actorId,
      p_is_admin: input.isAdmin,
      p_content: input.content,
      p_source_reference: input.sourceReference || null,
      p_tags: input.tags,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: true } | { ok: false; error: string };
  }

  const store = readLocalStore();
  const target = store.quotes.find((q) => q.id === input.quoteId);
  if (!target) return { ok: false, error: "Kutipan tidak ditemukan." };
  if (!input.isAdmin && target.userId !== input.actorId) {
    return { ok: false, error: "Anda tidak memiliki izin mengubah kutipan ini." };
  }
  target.content = input.content;
  target.sourceReference = input.sourceReference || null;
  target.tags = input.tags;
  writeLocalStore(store);
  return { ok: true };
}

export async function deleteQuoteRecord(input: {
  quoteId: string;
  actorId: string;
  isAdmin: boolean;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_delete_quote", {
      p_secret: sb.secret,
      p_quote_id: input.quoteId,
      p_actor_id: input.actorId,
      p_is_admin: input.isAdmin,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: true } | { ok: false; error: string };
  }

  const store = readLocalStore();
  const target = store.quotes.find((q) => q.id === input.quoteId);
  if (!target) return { ok: false, error: "Kutipan tidak ditemukan." };
  if (!input.isAdmin && target.userId !== input.actorId) {
    return { ok: false, error: "Anda tidak memiliki izin menghapus kutipan ini." };
  }
  store.quotes = store.quotes.filter((q) => q.id !== input.quoteId);
  store.likes = store.likes.filter((l) => l.quoteId !== input.quoteId);
  store.bookmarks = store.bookmarks.filter((b) => b.quoteId !== input.quoteId);
  store.reports = store.reports.map((r) =>
    r.quoteId === input.quoteId ? { ...r, status: "resolved" } : r
  );
  writeLocalStore(store);
  return { ok: true };
}

export async function toggleQuoteLike(
  userId: string,
  quoteId: string
): Promise<{ liked: boolean; likesCount: number } | null> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_toggle_like", {
      p_secret: sb.secret,
      p_user_id: userId,
      p_quote_id: quoteId,
    });
    if (error) return null;
    return data as { liked: boolean; likesCount: number } | null;
  }

  const store = readLocalStore();
  const quote = store.quotes.find((q) => q.id === quoteId);
  if (!quote) return null;
  const existingIdx = store.likes.findIndex(
    (l) => l.userId === userId && l.quoteId === quoteId
  );
  let liked: boolean;
  if (existingIdx >= 0) {
    store.likes.splice(existingIdx, 1);
    quote.likesCount = Math.max(0, quote.likesCount - 1);
    liked = false;
  } else {
    store.likes.push({ userId, quoteId, createdAt: new Date().toISOString() });
    quote.likesCount += 1;
    liked = true;
  }
  writeLocalStore(store);
  return { liked, likesCount: quote.likesCount };
}

export async function toggleQuoteBookmark(
  userId: string,
  quoteId: string
): Promise<{ bookmarked: boolean } | null> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_toggle_bookmark", {
      p_secret: sb.secret,
      p_user_id: userId,
      p_quote_id: quoteId,
    });
    if (error) return null;
    return data as { bookmarked: boolean } | null;
  }

  const store = readLocalStore();
  const quote = store.quotes.find((q) => q.id === quoteId);
  if (!quote) return null;
  const existingIdx = store.bookmarks.findIndex(
    (b) => b.userId === userId && b.quoteId === quoteId
  );
  let bookmarked: boolean;
  if (existingIdx >= 0) {
    store.bookmarks.splice(existingIdx, 1);
    bookmarked = false;
  } else {
    store.bookmarks.push({ userId, quoteId, createdAt: new Date().toISOString() });
    bookmarked = true;
  }
  writeLocalStore(store);
  return { bookmarked };
}

export async function insertReport(input: {
  quoteId: string;
  reporterId: string;
  reason: string;
}): Promise<{ ok: true; report: Report } | { ok: false; error: string }> {
  const id = `rep-${crypto.randomUUID().slice(0, 8)}`;
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_insert_report", {
      p_secret: sb.secret,
      p_id: id,
      p_quote_id: input.quoteId,
      p_reporter_id: input.reporterId,
      p_reason: input.reason,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: true; report: Report } | { ok: false; error: string };
  }

  const store = readLocalStore();
  const quote = store.quotes.find((q) => q.id === input.quoteId);
  if (!quote) return { ok: false, error: "Kutipan tidak ditemukan." };
  const report: Report = {
    id,
    quoteId: input.quoteId,
    reporterId: input.reporterId,
    reason: input.reason,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  store.reports.unshift(report);
  writeLocalStore(store);
  return { ok: true, report };
}

export async function updateReportAndQuoteStatus(input: {
  reportId: string;
  reportStatus: ReportStatus;
  quoteStatus?: QuoteStatus;
  deleteQuote?: boolean;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_moderate_report", {
      p_secret: sb.secret,
      p_report_id: input.reportId,
      p_report_status: input.reportStatus,
      p_quote_status: input.quoteStatus ?? null,
      p_delete_quote: Boolean(input.deleteQuote),
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: true } | { ok: false; error: string };
  }

  const store = readLocalStore();
  const report = store.reports.find((r) => r.id === input.reportId);
  if (!report) return { ok: false, error: "Laporan tidak ditemukan." };
  report.status = input.reportStatus;
  if (input.deleteQuote) {
    store.quotes = store.quotes.filter((q) => q.id !== report.quoteId);
    store.likes = store.likes.filter((l) => l.quoteId !== report.quoteId);
    store.bookmarks = store.bookmarks.filter((b) => b.quoteId !== report.quoteId);
  } else if (input.quoteStatus) {
    const quote = store.quotes.find((q) => q.id === report.quoteId);
    if (quote) quote.status = input.quoteStatus;
  }
  writeLocalStore(store);
  return { ok: true };
}

export async function insertFigureRecord(input: {
  name: string;
  era: string;
  lifespan: string;
  field: string;
  shortBio: string;
}): Promise<{ ok: true; figure: Figure } | { ok: false; error: string }> {
  const baseSlug = slugify(input.name);
  if (!baseSlug) return { ok: false, error: "Nama tokoh tidak valid." };
  const id = `fig-${baseSlug}`;

  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_insert_figure", {
      p_secret: sb.secret,
      p_id: id,
      p_slug: baseSlug,
      p_name: input.name,
      p_era: input.era,
      p_lifespan: input.lifespan,
      p_field: input.field,
      p_short_bio: input.shortBio,
    });
    if (error) return { ok: false, error: error.message };
    return data as { ok: true; figure: Figure } | { ok: false; error: string };
  }

  const store = readLocalStore();
  if (store.figures.some((f) => f.slug === baseSlug)) {
    return { ok: false, error: "Tokoh dengan nama tersebut sudah ada di arsip." };
  }
  const figure: Figure = {
    id,
    slug: baseSlug,
    name: input.name,
    era: input.era,
    lifespan: input.lifespan,
    field: input.field,
    shortBio: input.shortBio,
    portraitUrl: null,
  };
  store.figures.push(figure);
  writeLocalStore(store);
  return { ok: true, figure };
}

export async function insertArchiveQuoteRecord(input: {
  adminId: string;
  figureId: string;
  content: string;
  sourceReference: string;
  tags: string[];
}): Promise<{ ok: true; quote: Quote } | { ok: false; error: string }> {
  const id = `q-arc-${crypto.randomUUID().slice(0, 8)}`;
  const sb = getSupabaseClient();
  if (sb) {
    const { data, error } = await sb.client.rpc("loka_insert_quote", {
      p_secret: sb.secret,
      p_id: id,
      p_content: input.content,
      p_source_type: "archive",
      p_figure_id: input.figureId,
      p_user_id: input.adminId,
      p_source_reference: input.sourceReference || null,
      p_tags: input.tags,
    });
    if (error || !data) {
      return { ok: false, error: error?.message || "Gagal menambah kutipan arsip." };
    }
    return { ok: true, quote: data as Quote };
  }

  const store = readLocalStore();
  const fig = store.figures.find((f) => f.id === input.figureId);
  if (!fig) return { ok: false, error: "Tokoh arsip tidak ditemukan." };
  const quote: Quote = {
    id,
    content: input.content,
    sourceType: "archive",
    figureId: fig.id,
    userId: input.adminId,
    sourceReference: input.sourceReference || null,
    status: "published",
    tags: input.tags,
    likesCount: 0,
    createdAt: new Date().toISOString(),
  };
  store.quotes.unshift(quote);
  writeLocalStore(store);
  return { ok: true, quote };
}
