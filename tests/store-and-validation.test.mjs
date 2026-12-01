import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

// Resolve extensionless relative TS imports in Node 24 without adding test dependencies
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !path.extname(specifier) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const tsPath = path.resolve(parentDir, `${specifier}.ts`);
      if (fs.existsSync(tsPath)) {
        return { url: pathToFileURL(tsPath).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "loka-hikmah-test-"));
process.env.LOKA_STORE_PATH = path.join(tmpDir, "store.json");

const { createQuoteSchema, registerSchema } = await import("../src/lib/validation.ts");
const {
  checkQuoteRateLimit,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} = await import("../src/lib/crypto.ts");
const {
  deleteQuoteRecord,
  editQuoteRecord,
  getAdminReports,
  getAllFigures,
  getQuoteOfTheDay,
  getUserCollections,
  insertCommunityQuote,
  insertReport,
  queryQuotes,
  registerProfile,
  toggleQuoteBookmark,
  toggleQuoteLike,
  updateReportAndQuoteStatus,
} = await import("../src/lib/store.ts");

test("password hashing and HMAC session tokens reject tampering", () => {
  const hash = hashPassword("rahasia1234");
  assert.equal(verifyPassword("rahasia1234", hash), true);
  assert.equal(verifyPassword("salah", hash), false);

  const token = signSessionToken("usr-42");
  assert.equal(verifySessionToken(token), "usr-42");
  assert.equal(verifySessionToken(`${token}tampered`), null);
});

test("Zod schemas enforce quote and user boundaries", () => {
  assert.equal(
    createQuoteSchema.safeParse({ content: "Pendek", tags: ["Etika"] }).success,
    false
  );
  assert.equal(
    createQuoteSchema.safeParse({
      content: "Kalimat refleksi yang cukup panjang untuk lulus validasi.",
      tags: ["Etika", "Sains", "Filsafat", "Sastra"],
    }).success,
    false
  );
  assert.equal(
    registerSchema.safeParse({
      fullName: "Nadia",
      username: "Bad Name!",
      email: "nadia@example.com",
      password: "password123",
    }).success,
    false
  );
});

test("archive seeding, user quotes CRUD, likes, bookmarks, and moderation work end-to-end", async () => {
  const figures = await getAllFigures();
  assert.ok(figures.length >= 16);

  const hero = await getQuoteOfTheDay(null, new Date("2026-12-01T00:00:00.000Z"));
  assert.ok(hero);
  assert.equal(hero.sourceType, "archive");

  const reg = await registerProfile({
    fullName: "Alya Pratama",
    username: "alya_p",
    email: "alya@example.com",
    password: "password123",
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  const created = await insertCommunityQuote({
    userId: reg.profile.id,
    content: "Ketenangan bukan ketiadaan riuh, melainkan kejernihan memilih arah.",
    sourceReference: "Catatan Pribadi",
    tags: ["Kehidupan", "Stoikisme"],
  });

  const communityList = await queryQuotes({ source: "community" }, reg.profile.id);
  assert.equal(communityList.length, 1);
  assert.equal(communityList[0].id, created.id);

  const likeRes = await toggleQuoteLike(reg.profile.id, created.id);
  assert.deepEqual(likeRes, { liked: true, likesCount: 1 });

  const bmRes = await toggleQuoteBookmark(reg.profile.id, created.id);
  assert.deepEqual(bmRes, { bookmarked: true });

  const col = await getUserCollections(reg.profile.id);
  assert.equal(col.bookmarked.length, 1);
  assert.equal(col.liked.length, 1);

  const editRes = await editQuoteRecord({
    quoteId: created.id,
    actorId: reg.profile.id,
    isAdmin: false,
    content: "Ketenangan adalah kejernihan memilih langkah di tengah riuh.",
    sourceReference: "Catatan Pribadi",
    tags: ["Stoikisme"],
  });
  assert.equal(editRes.ok, true);

  const rep = await insertReport({
    quoteId: created.id,
    reporterId: reg.profile.id,
    reason: "Pengujian alur moderasi laporan komunitas.",
  });
  assert.equal(rep.ok, true);
  if (!rep.ok) return;

  const hideRes = await updateReportAndQuoteStatus({
    reportId: rep.report.id,
    reportStatus: "resolved",
    quoteStatus: "hidden",
  });
  assert.equal(hideRes.ok, true);
  assert.equal((await queryQuotes({ source: "community" })).length, 0);
  assert.equal((await getAdminReports()).length, 1);

  const delRes = await deleteQuoteRecord({
    quoteId: created.id,
    actorId: reg.profile.id,
    isAdmin: false,
  });
  assert.equal(delRes.ok, true);

  for (let i = 0; i < 5; i++) {
    assert.equal(checkQuoteRateLimit("rate-user-1", 5, 60_000), true);
  }
  assert.equal(checkQuoteRateLimit("rate-user-1", 5, 60_000), false);

  fs.rmSync(tmpDir, { recursive: true, force: true });
});
