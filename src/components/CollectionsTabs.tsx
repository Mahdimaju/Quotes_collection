"use client";

import Link from "next/link";
import { useState } from "react";
import type { EnrichedQuote } from "@/lib/types";
import { QuoteCard } from "./QuoteCard";

interface CollectionsTabsProps {
  bookmarked: EnrichedQuote[];
  liked: EnrichedQuote[];
}

export function CollectionsTabs({ bookmarked, liked }: CollectionsTabsProps) {
  const [tab, setTab] = useState<"bookmarked" | "liked">("bookmarked");
  const activeList = tab === "bookmarked" ? bookmarked : liked;

  return (
    <div>
      <div className="border-b border-[var(--border-subtle)]">
        <div role="tablist" aria-label="Kategori koleksi" className="flex gap-6">
          <button
            role="tab"
            type="button"
            aria-selected={tab === "bookmarked"}
            aria-controls="koleksi-panel"
            onClick={() => setTab("bookmarked")}
            className={`editorial-transition relative min-h-[44px] py-3 text-[0.9375rem] ${
              tab === "bookmarked"
                ? "font-semibold text-[var(--text-primary)]"
                : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Disimpan ({bookmarked.length})
            {tab === "bookmarked" ? (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--accent-primary)]"
              />
            ) : null}
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={tab === "liked"}
            aria-controls="koleksi-panel"
            onClick={() => setTab("liked")}
            className={`editorial-transition relative min-h-[44px] py-3 text-[0.9375rem] ${
              tab === "liked"
                ? "font-semibold text-[var(--text-primary)]"
                : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Disukai ({liked.length})
            {tab === "liked" ? (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--accent-primary)]"
              />
            ) : null}
          </button>
        </div>
      </div>

      <div id="koleksi-panel" role="tabpanel" className="mt-6">
        {activeList.length === 0 ? (
          <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
            <p className="font-serif text-[1.375rem] text-[var(--text-primary)]">
              {tab === "bookmarked"
                ? "Belum ada kutipan yang Anda simpan"
                : "Belum ada kutipan yang Anda apresiasi"}
            </p>
            <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-[var(--text-secondary)]">
              {tab === "bookmarked"
                ? "Klik ikon simpan pada kartu kutipan mana saja untuk menghimpunnya di rak bacaan pribadi Anda."
                : "Klik ikon hati pada kutipan yang berkesan untuk mencatatnya di daftar apresiasi Anda."}
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
              >
                Jelajahi Arsip Kutipan
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            {activeList.map((quote) => (
              <QuoteCard key={quote.id} quote={quote} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
