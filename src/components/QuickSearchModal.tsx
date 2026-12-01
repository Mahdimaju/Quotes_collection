"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { EnrichedQuote, Figure } from "@/lib/types";
import { CloseIcon, SearchIcon } from "./Icons";

interface SearchResponse {
  figures: Array<Figure & { quoteCount: number }>;
  quotes: EnrichedQuote[];
}

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function QuickSearchModal({ open, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      openerRef.current?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Gagal memuat pencarian.");
        const data = (await res.json()) as SearchResponse;
        setResults(data);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Pencarian gagal dimuat. Coba ulangi beberapa saat lagi.");
        }
      } finally {
        setLoading(false);
      }
    }, 140);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  if (!open) return null;

  const hasResults =
    results && (results.figures.length > 0 || results.quotes.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1C1917]/55 px-4 pt-16 sm:pt-24"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-search-title"
        className="modal-transition w-full max-w-2xl overflow-hidden rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_16px_48px_rgba(20,18,16,0.22)]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
          <SearchIcon className="shrink-0 text-[var(--text-muted)]" size={18} />
          <label htmlFor="quick-search-input" id="quick-search-title" className="sr-only">
            Cari cepat kutipan atau tokoh
          </label>
          <input
            ref={inputRef}
            id="quick-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kutipan, tokoh, era, atau topik..."
            className="min-h-[44px] w-full bg-transparent text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian cepat"
            className="editorial-transition flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {loading ? (
            <div className="space-y-3" aria-live="polite">
              <p className="text-[0.8125rem] text-[var(--text-muted)]">
                Menelusuri arsip...
              </p>
              <div className="archival-skeleton h-12 w-full" />
              <div className="archival-skeleton h-14 w-full" />
              <div className="archival-skeleton h-14 w-5/6" />
            </div>
          ) : error ? (
            <div role="alert" className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--danger-bg)] p-4 text-[0.875rem] text-[var(--danger-text)]">
              {error}
            </div>
          ) : !hasResults ? (
            <div className="py-8 text-center">
              <p className="font-serif text-[1.125rem] text-[var(--text-primary)]">
                Tidak ada arsip yang cocok dengan &ldquo;{query}&rdquo;.
              </p>
              <p className="mt-1 text-[0.875rem] text-[var(--text-secondary)]">
                Coba kata kunci lain seperti Stoikisme, Sains, Kartini, atau Marcus Aurelius.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {results.figures.length > 0 ? (
                <section aria-label="Tokoh yang cocok">
                  <h2 className="mb-2 text-[0.75rem] font-medium tracking-[0.04em] text-[var(--text-muted)] uppercase">
                    Arsip Tokoh
                  </h2>
                  <ul className="space-y-1">
                    {results.figures.map((fig) => (
                      <li key={fig.id}>
                        <Link
                          href={`/tokoh/${fig.slug}`}
                          onClick={onClose}
                          className="editorial-transition flex min-h-[44px] items-center justify-between gap-3 rounded-[8px] px-3 py-2 hover:bg-[var(--bg-subtle)]"
                        >
                          <div>
                            <span className="font-medium text-[var(--text-primary)]">
                              {fig.name}
                            </span>
                            <span className="ml-2 text-[0.8125rem] text-[var(--text-secondary)]">
                              {fig.field} · {fig.era}
                            </span>
                          </div>
                          <span className="shrink-0 text-[0.75rem] text-[var(--text-muted)]">
                            {fig.quoteCount} kutipan
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {results.quotes.length > 0 ? (
                <section aria-label="Kutipan yang cocok">
                  <h2 className="mb-2 text-[0.75rem] font-medium tracking-[0.04em] text-[var(--text-muted)] uppercase">
                    Kutipan
                  </h2>
                  <ul className="space-y-2">
                    {results.quotes.map((quote) => (
                      <li key={quote.id}>
                        <Link
                          href={`/kutipan/${quote.id}`}
                          onClick={onClose}
                          className="editorial-transition block rounded-[8px] border border-transparent px-3 py-2.5 hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
                        >
                          <p className="line-clamp-2 font-serif text-[1.0625rem] leading-[1.5] text-[var(--text-primary)]">
                            &ldquo;{quote.content}&rdquo;
                          </p>
                          <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">
                            {quote.authorName} ·{" "}
                            {quote.sourceType === "archive"
                              ? "Arsip Tokoh"
                              : "Suara Pengguna"}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-[0.75rem] text-[var(--text-muted)]">
          <span>Tekan Esc untuk menutup</span>
          <span>Navigasi cepat Loka Hikmah</span>
        </div>
      </div>
    </div>
  );
}
