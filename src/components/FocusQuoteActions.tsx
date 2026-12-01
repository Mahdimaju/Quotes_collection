"use client";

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
  FlagIcon,
  HeartIcon,
  ShareImageIcon,
} from "./Icons";
import { ReportModal } from "./ReportModal";
import { useToast } from "./ToastProvider";

interface FocusQuoteActionsProps {
  quote: EnrichedQuote;
}

export function FocusQuoteActions({ quote }: FocusQuoteActionsProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [liked, setLiked] = useState(quote.likedByMe);
  const [likesCount, setLikesCount] = useState(quote.likesCount);
  const [bookmarked, setBookmarked] = useState(quote.bookmarkedByMe);
  const [copied, setCopied] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [, startTransition] = useTransition();

  function handleLike() {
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
        return;
      }
      if (typeof res.liked === "boolean") setLiked(res.liked);
      if (typeof res.likesCount === "number") setLikesCount(res.likesCount);
    });
  }

  function handleBookmark() {
    const prev = bookmarked;
    setBookmarked(!prev);
    startTransition(async () => {
      const res = await toggleBookmarkAction(quote.id);
      if (res.requiresAuth) {
        setBookmarked(prev);
        showToast("Masuk terlebih dahulu untuk menyimpan kutipan.");
        router.push(`/masuk?next=${encodeURIComponent(`/kutipan/${quote.id}`)}`);
        return;
      }
      if (!res.ok) {
        setBookmarked(prev);
        return;
      }
      showToast(
        !prev ? "Kutipan disimpan ke Koleksi" : "Kutipan dihapus dari Koleksi"
      );
    });
  }

  async function handleCopy() {
    const ok = await copyTextToClipboard(`"${quote.content}" (${quote.authorName})`);
    if (ok) {
      setCopied(true);
      showToast("Kutipan disalin ke papan klip");
      setTimeout(() => setCopied(false), 1500);
    } else {
      showToast("Gagal menyalin teks di browser ini.");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={handleLike}
          aria-pressed={liked}
          className={`editorial-transition inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border px-4 text-[0.875rem] font-medium ${
            liked
              ? "border-[var(--accent-primary)] bg-[var(--bg-subtle)] text-[var(--accent-primary)]"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <HeartIcon size={16} filled={liked} />
          <span>Apresiasi ({likesCount})</span>
        </button>

        <button
          type="button"
          onClick={handleBookmark}
          aria-pressed={bookmarked}
          className={`editorial-transition inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border px-4 text-[0.875rem] font-medium ${
            bookmarked
              ? "border-[var(--accent-primary)] bg-[var(--bg-subtle)] text-[var(--accent-primary)]"
              : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          }`}
        >
          <BookmarkIcon size={16} filled={bookmarked} />
          <span>{bookmarked ? "Tersimpan" : "Simpan"}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="editorial-transition inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          {copied ? (
            <CheckIcon size={16} className="text-[var(--success-text)]" />
          ) : (
            <CopyIcon size={16} />
          )}
          <span>{copied ? "Tersalin" : "Salin Teks"}</span>
        </button>

        <button
          type="button"
          onClick={() => setExportOpen(true)}
          className="editorial-transition inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
        >
          <ShareImageIcon size={16} />
          <span>Ekspor PNG</span>
        </button>

        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="editorial-transition inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] px-3.5 text-[0.8125rem] font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <FlagIcon size={15} />
          <span>Laporkan</span>
        </button>
      </div>

      <ExportCardModal
        quote={quote}
        open={exportOpen}
        onClose={() => setExportOpen(false)}
      />
      <ReportModal
        quoteId={quote.id}
        open={reportOpen}
        onClose={() => setReportOpen(false)}
      />
    </>
  );
}
