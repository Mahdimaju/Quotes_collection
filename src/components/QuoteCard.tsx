"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleBookmarkAction, toggleLikeAction } from "@/lib/actions";
import { copyTextToClipboard } from "@/lib/clipboard";
import type { EnrichedQuote } from "@/lib/types";
import { ExportCardModal } from "./ExportCardModal";
import {
  BookmarkIcon,
  CheckIcon,
  CopyIcon,
  HeartIcon,
  ShareImageIcon,
} from "./Icons";
import { useToast } from "./ToastProvider";

interface QuoteCardProps {
  quote: EnrichedQuote;
  previewMode?: boolean;
  onTagClick?: (tag: string) => void;
}

export function QuoteCard({
  quote,
  previewMode = false,
  onTagClick,
}: QuoteCardProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [liked, setLiked] = useState(quote.likedByMe);
  const [likesCount, setLikesCount] = useState(quote.likesCount);
  const [bookmarked, setBookmarked] = useState(quote.bookmarkedByMe);
  const [copied, setCopied] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [, startTransition] = useTransition();

  const isArchive = quote.sourceType === "archive";

  function handleLike() {
    if (previewMode) return;
    const prevLiked = liked;
    const prevCount = likesCount;
    const nextLiked = !prevLiked;
    setLiked(nextLiked);
    setLikesCount(Math.max(0, prevCount + (nextLiked ? 1 : -1)));

    startTransition(async () => {
      const res = await toggleLikeAction(quote.id);
      if (res.requiresAuth) {
        setLiked(prevLiked);
        setLikesCount(prevCount);
        showToast("Masuk terlebih dahulu untuk memberi apresiasi.");
        router.push(`/masuk?next=${encodeURIComponent(`/kutipan/${quote.id}`)}`);
        return;
      }
      if (!res.ok) {
        setLiked(prevLiked);
        setLikesCount(prevCount);
        showToast("Gagal memperbarui apresiasi.");
        return;
      }
      if (typeof res.liked === "boolean") setLiked(res.liked);
      if (typeof res.likesCount === "number") setLikesCount(res.likesCount);
    });
  }

  function handleBookmark() {
    if (previewMode) return;
    const prevBookmarked = bookmarked;
    const nextBookmarked = !prevBookmarked;
    setBookmarked(nextBookmarked);

    startTransition(async () => {
      const res = await toggleBookmarkAction(quote.id);
      if (res.requiresAuth) {
        setBookmarked(prevBookmarked);
        showToast("Masuk terlebih dahulu untuk menyimpan kutipan.");
        router.push(`/masuk?next=${encodeURIComponent(`/kutipan/${quote.id}`)}`);
        return;
      }
      if (!res.ok) {
        setBookmarked(prevBookmarked);
        showToast("Gagal memperbarui simpanan.");
        return;
      }
      showToast(
        nextBookmarked
          ? "Kutipan disimpan ke Koleksi"
          : "Kutipan dihapus dari Koleksi"
      );
    });
  }

  async function handleCopy() {
    if (previewMode) return;
    const formatted = `"${quote.content}" (${quote.authorName})`;
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopied(true);
      showToast("Kutipan disalin ke papan klip");
      setTimeout(() => setCopied(false), 1500);
    } else {
      showToast("Tidak dapat menyalin teks di browser ini.");
    }
  }

  return (
    <>
      <article className="editorial-transition flex h-full flex-col justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--border-card-hover)] sm:p-6">
        <div>
          {/* 1. Header Kartu */}
          <div className="mb-3 flex items-start justify-between gap-3">
            <span
              aria-hidden="true"
              className="select-none font-serif text-[2.25rem] leading-[0.8] text-[var(--border-card-hover)]"
            >
              &ldquo;
            </span>
            <span
              className="inline-flex items-center rounded-[6px] px-2.5 py-1 text-[0.75rem] leading-[1.2] font-medium tracking-[0.02em] uppercase"
              style={{
                backgroundColor: isArchive
                  ? "var(--badge-archive-bg)"
                  : "var(--badge-community-bg)",
                color: isArchive
                  ? "var(--badge-archive-text)"
                  : "var(--badge-community-text)",
              }}
            >
              {isArchive ? "Arsip Tokoh" : "Suara Pengguna"}
            </span>
          </div>

          {/* 2. Body Kutipan */}
          {previewMode ? (
            <blockquote className="reading-measure font-serif text-[1.1875rem] leading-[1.6] font-normal text-[var(--text-primary)] sm:text-[1.375rem]">
              {quote.content}
            </blockquote>
          ) : (
            <Link
              href={`/kutipan/${quote.id}`}
              className="group block rounded-[4px]"
            >
              <blockquote className="reading-measure editorial-transition font-serif text-[1.1875rem] leading-[1.6] font-normal text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] sm:text-[1.375rem]">
                {quote.content}
              </blockquote>
            </Link>
          )}

          {/* 3. Atribusi & Sumber */}
          <div className="mt-5">
            <div
              aria-hidden="true"
              className="mb-3 h-[1px] w-6 bg-[var(--border-strong)]"
            />
            {previewMode ? (
              <p className="text-[0.9375rem] leading-[1.4] font-semibold text-[var(--text-primary)]">
                {quote.authorName}
              </p>
            ) : (
              <Link
                href={quote.authorHref}
                className="editorial-transition inline-block text-[0.9375rem] leading-[1.4] font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
              >
                {quote.authorName}
              </Link>
            )}
            <p className="mt-0.5 text-[0.875rem] leading-[1.5] text-[var(--text-secondary)]">
              {quote.authorMeta}
            </p>
            {quote.sourceReference ? (
              <p className="mt-0.5 font-serif text-[0.875rem] italic text-[var(--text-muted)]">
                {quote.sourceReference}
              </p>
            ) : null}
          </div>
        </div>

        {/* 4. Footer Aksi */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {quote.tags.slice(0, 3).map((tag) =>
              onTagClick && !previewMode ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="editorial-transition min-h-[32px] text-[0.8125rem] text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                >
                  #{tag}
                </button>
              ) : previewMode ? (
                <span key={tag} className="text-[0.8125rem] text-[var(--text-muted)]">
                  #{tag}
                </span>
              ) : (
                <Link
                  key={tag}
                  href={`/?topic=${encodeURIComponent(tag)}`}
                  className="editorial-transition text-[0.8125rem] text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                >
                  #{tag}
                </Link>
              )
            )}
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Aksi kutipan">
            <button
              type="button"
              disabled={previewMode}
              onClick={handleLike}
              aria-pressed={liked}
              aria-label={
                liked
                  ? `Batalkan apresiasi (${likesCount})`
                  : `Beri apresiasi (${likesCount})`
              }
              className={`editorial-transition inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[6px] px-2 text-[0.8125rem] hover:bg-[var(--bg-subtle)] sm:min-h-[36px] sm:min-w-[36px] ${
                liked
                  ? "font-semibold text-[var(--accent-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <HeartIcon size={16} filled={liked} />
              <span className="tabular-nums">{likesCount}</span>
            </button>

            <button
              type="button"
              disabled={previewMode}
              onClick={handleBookmark}
              aria-pressed={bookmarked}
              aria-label={
                bookmarked ? "Hapus dari Koleksi" : "Simpan ke Koleksi"
              }
              className={`editorial-transition inline-flex h-11 w-11 items-center justify-center rounded-[6px] hover:bg-[var(--bg-subtle)] sm:h-9 sm:w-9 ${
                bookmarked
                  ? "text-[var(--accent-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <BookmarkIcon size={16} filled={bookmarked} />
            </button>

            <button
              type="button"
              disabled={previewMode}
              onClick={handleCopy}
              aria-label={copied ? "Kutipan tersalin" : "Salin teks kutipan"}
              className="editorial-transition inline-flex h-11 w-11 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:h-9 sm:w-9"
            >
              {copied ? (
                <CheckIcon size={16} className="text-[var(--success-text)]" />
              ) : (
                <CopyIcon size={16} />
              )}
            </button>

            <button
              type="button"
              disabled={previewMode}
              onClick={() => setExportOpen(true)}
              aria-label="Ekspor kutipan sebagai kartu gambar PNG"
              className="editorial-transition inline-flex h-11 w-11 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] sm:h-9 sm:w-9"
            >
              <ShareImageIcon size={16} />
            </button>
          </div>
        </div>
      </article>

      {!previewMode ? (
        <ExportCardModal
          quote={quote}
          open={exportOpen}
          onClose={() => setExportOpen(false)}
        />
      ) : null}
    </>
  );
}
