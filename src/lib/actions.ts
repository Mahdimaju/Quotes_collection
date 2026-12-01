"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkQuoteRateLimit,
  clearSessionCookie,
  getSessionUserId,
  setSessionCookie,
  verifyPassword,
} from "./auth";
import {
  DEMO_ADMIN_EMAIL,
  deleteQuoteRecord,
  editQuoteRecord,
  getProfileByEmail,
  getProfileById,
  insertArchiveQuoteRecord,
  insertCommunityQuote,
  insertFigureRecord,
  insertReport,
  registerProfile,
  toggleQuoteBookmark,
  toggleQuoteLike,
  updateReportAndQuoteStatus,
} from "./store";
import {
  createArchiveQuoteSchema,
  createFigureSchema,
  createQuoteSchema,
  loginSchema,
  registerSchema,
  reportQuoteSchema,
  updateQuoteSchema,
} from "./validation";

export interface ActionResult {
  ok: boolean;
  error?: string;
  message?: string;
  quoteId?: string;
}

export async function loginAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Input tidak valid." };
  }

  const profile = await getProfileByEmail(parsed.data.email);
  if (!profile || !verifyPassword(parsed.data.password, profile.passwordHash)) {
    return { ok: false, error: "Email atau kata sandi tidak sesuai." };
  }

  await setSessionCookie(profile.id);
  revalidatePath("/", "layout");
  const nextPath = String(formData.get("next") || "/");
  redirect(nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/");
}

export async function registerAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Input tidak valid." };
  }

  const created = await registerProfile(parsed.data);
  if (!created.ok) {
    return { ok: false, error: created.error };
  }

  await setSessionCookie(created.profile.id);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function loginDemoAdminAction(formData: FormData): Promise<void> {
  const profile = await getProfileByEmail(DEMO_ADMIN_EMAIL);
  if (!profile) {
    redirect("/masuk");
  }
  await setSessionCookie(profile.id);
  revalidatePath("/", "layout");
  const nextPath = String(formData.get("next") || "/");
  redirect(nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function createQuoteAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const userId = await getSessionUserId();
  if (!userId) {
    return { ok: false, error: "Silakan masuk terlebih dahulu untuk menerbitkan kutipan." };
  }
  const profile = await getProfileById(userId);
  if (!profile) {
    return { ok: false, error: "Sesi akun tidak ditemukan. Silakan masuk ulang." };
  }

  if (!checkQuoteRateLimit(userId)) {
    return {
      ok: false,
      error: "Terlalu banyak kiriman dalam satu menit. Tunggu sejenak sebelum menerbitkan lagi.",
    };
  }

  const rawTags = formData
    .getAll("tags")
    .map((v) => String(v).trim())
    .filter(Boolean);

  const parsed = createQuoteSchema.safeParse({
    content: formData.get("content"),
    sourceReference: formData.get("sourceReference") || "",
    tags: rawTags,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Periksa kembali isian kutipan." };
  }

  const created = await insertCommunityQuote({
    userId,
    content: parsed.data.content,
    sourceReference: parsed.data.sourceReference,
    tags: parsed.data.tags,
  });

  revalidatePath("/");
  revalidatePath(`/profil/${profile.username}`);
  redirect(`/kutipan/${created.id}`);
}

export async function updateQuoteAction(formData: FormData): Promise<ActionResult> {
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Silakan masuk terlebih dahulu." };
  const profile = await getProfileById(userId);
  if (!profile) return { ok: false, error: "Sesi tidak valid." };

  const rawTags = formData
    .getAll("tags")
    .map((v) => String(v).trim())
    .filter(Boolean);

  const parsed = updateQuoteSchema.safeParse({
    quoteId: formData.get("quoteId"),
    content: formData.get("content"),
    sourceReference: formData.get("sourceReference") || "",
    tags: rawTags,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Periksa isian Anda." };
  }

  const res = await editQuoteRecord({
    quoteId: parsed.data.quoteId,
    actorId: userId,
    isAdmin: profile.role === "admin",
    content: parsed.data.content,
    sourceReference: parsed.data.sourceReference,
    tags: parsed.data.tags,
  });
  if (!res.ok) return { ok: false, error: res.error };

  revalidatePath("/");
  revalidatePath(`/kutipan/${parsed.data.quoteId}`);
  revalidatePath(`/profil/${profile.username}`);
  return { ok: true, message: "Kutipan berhasil diperbarui." };
}

export async function deleteQuoteAction(quoteId: string): Promise<ActionResult> {
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Silakan masuk terlebih dahulu." };
  const profile = await getProfileById(userId);
  if (!profile) return { ok: false, error: "Sesi tidak valid." };

  const res = await deleteQuoteRecord({
    quoteId,
    actorId: userId,
    isAdmin: profile.role === "admin",
  });
  if (!res.ok) return { ok: false, error: res.error };

  revalidatePath("/");
  revalidatePath(`/profil/${profile.username}`);
  revalidatePath("/koleksi");
  revalidatePath("/admin");
  return { ok: true, message: "Kutipan telah dihapus." };
}

export async function toggleLikeAction(
  quoteId: string
): Promise<{ ok: boolean; requiresAuth?: boolean; liked?: boolean; likesCount?: number }> {
  const userId = await getSessionUserId();
  if (!userId) {
    return { ok: false, requiresAuth: true };
  }
  const result = await toggleQuoteLike(userId, quoteId);
  if (!result) return { ok: false };
  revalidatePath("/");
  revalidatePath("/koleksi");
  revalidatePath(`/kutipan/${quoteId}`);
  return { ok: true, liked: result.liked, likesCount: result.likesCount };
}

export async function toggleBookmarkAction(
  quoteId: string
): Promise<{ ok: boolean; requiresAuth?: boolean; bookmarked?: boolean }> {
  const userId = await getSessionUserId();
  if (!userId) {
    return { ok: false, requiresAuth: true };
  }
  const result = await toggleQuoteBookmark(userId, quoteId);
  if (!result) return { ok: false };
  revalidatePath("/");
  revalidatePath("/koleksi");
  revalidatePath(`/kutipan/${quoteId}`);
  return { ok: true, bookmarked: result.bookmarked };
}

export async function reportQuoteAction(
  quoteId: string,
  reason: string
): Promise<ActionResult> {
  const userId = await getSessionUserId();
  if (!userId) {
    return { ok: false, error: "Masuk ke akun Anda untuk mengirim laporan moderasi." };
  }
  const parsed = reportQuoteSchema.safeParse({ quoteId, reason });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Alasan laporan tidak valid." };
  }
  const res = await insertReport({
    quoteId: parsed.data.quoteId,
    reporterId: userId,
    reason: parsed.data.reason,
  });
  if (!res.ok) return { ok: false, error: res.error };
  revalidatePath("/admin");
  return { ok: true, message: "Laporan Anda telah dicatat untuk ditinjau kurator." };
}

export async function moderateReportAction(
  reportId: string,
  decision: "dismiss" | "hide" | "restore" | "delete"
): Promise<ActionResult> {
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Akses ditolak." };
  const profile = await getProfileById(userId);
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Hanya kurator admin yang dapat memproses laporan." };
  }

  const res =
    decision === "dismiss"
      ? await updateReportAndQuoteStatus({ reportId, reportStatus: "dismissed" })
      : decision === "hide"
        ? await updateReportAndQuoteStatus({
            reportId,
            reportStatus: "resolved",
            quoteStatus: "hidden",
          })
        : decision === "restore"
          ? await updateReportAndQuoteStatus({
              reportId,
              reportStatus: "resolved",
              quoteStatus: "published",
            })
          : await updateReportAndQuoteStatus({
              reportId,
              reportStatus: "resolved",
              deleteQuote: true,
            });

  if (!res.ok) return { ok: false, error: res.error };
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: "Status moderasi berhasil diperbarui." };
}

export async function createFigureAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Akses ditolak." };
  const profile = await getProfileById(userId);
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Hanya kurator admin yang dapat menambahkan tokoh." };
  }

  const parsed = createFigureSchema.safeParse({
    name: formData.get("name"),
    era: formData.get("era"),
    lifespan: formData.get("lifespan"),
    field: formData.get("field"),
    shortBio: formData.get("shortBio"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Data tokoh belum lengkap." };
  }

  const res = await insertFigureRecord(parsed.data);
  if (!res.ok) return { ok: false, error: res.error };
  revalidatePath("/tokoh");
  revalidatePath("/admin");
  return { ok: true, message: `${res.figure.name} ditambahkan ke Arsip Tokoh.` };
}

export async function createArchiveQuoteAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Akses ditolak." };
  const profile = await getProfileById(userId);
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Hanya kurator admin yang dapat menambah kutipan arsip." };
  }

  const rawTags = formData
    .getAll("tags")
    .map((v) => String(v).trim())
    .filter(Boolean);

  const parsed = createArchiveQuoteSchema.safeParse({
    figureId: formData.get("figureId"),
    content: formData.get("content"),
    sourceReference: formData.get("sourceReference") || "",
    tags: rawTags,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Data kutipan arsip belum valid." };
  }

  const res = await insertArchiveQuoteRecord({
    adminId: userId,
    figureId: parsed.data.figureId,
    content: parsed.data.content,
    sourceReference: parsed.data.sourceReference,
    tags: parsed.data.tags,
  });
  if (!res.ok) return { ok: false, error: res.error };

  revalidatePath("/");
  revalidatePath("/tokoh");
  revalidatePath("/admin");
  return { ok: true, message: "Kutipan baru berhasil ditambahkan ke Arsip Tokoh." };
}
