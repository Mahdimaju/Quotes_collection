"use client";

import { useActionState, useState } from "react";
import { createQuoteAction, type ActionResult } from "@/lib/actions";
import { TOPICS, type EnrichedQuote, type PublicProfile } from "@/lib/types";
import { QuoteCard } from "./QuoteCard";

const INITIAL_STATE: ActionResult = { ok: false };

interface ComposeQuoteFormProps {
  user: PublicProfile;
}

export function ComposeQuoteForm({ user }: ComposeQuoteFormProps) {
  const [content, setContent] = useState("");
  const [sourceReference, setSourceReference] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["Kehidupan"]);
  const [state, formAction, pending] = useActionState(
    createQuoteAction,
    INITIAL_STATE
  );

  function toggleTopic(topic: string) {
    setSelectedTags((prev) => {
      if (prev.includes(topic)) {
        return prev.filter((t) => t !== topic);
      }
      if (prev.length >= 3) return prev;
      return [...prev, topic];
    });
  }

  const charCount = content.length;
  const overLimit = charCount > 500;

  const previewQuote: EnrichedQuote = {
    id: "preview",
    content:
      content.trim() ||
      "Tuliskan refleksi, pengamatan, atau kalimat orisinal Anda di kolom editor. Pratinjau ini menampilkan bentuk kartu persis seperti yang akan tampil di Suara Pengguna.",
    sourceType: "community",
    sourceReference: sourceReference.trim() || null,
    status: "published",
    tags: selectedTags.length > 0 ? selectedTags : ["Kehidupan"],
    likesCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    authorName: user.fullName,
    authorMeta: `@${user.username} · Suara Pengguna`,
    authorHref: `/profil/${user.username}`,
    authorUsername: user.username,
    userId: user.id,
    likedByMe: false,
    bookmarkedByMe: false,
  };

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-10">
      {/* Kiri: Editor Bergaya Kertas */}
      <form
        action={formAction}
        className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7"
      >
        {state.error ? (
          <div
            role="alert"
            className="mb-5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--danger-bg)] px-4 py-3 text-[0.875rem] text-[var(--danger-text)]"
          >
            {state.error}
          </div>
        ) : null}

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <label
              htmlFor="quote-content"
              className="text-[0.875rem] font-semibold text-[var(--text-primary)]"
            >
              Isi Kutipan
            </label>
            <span
              aria-live="polite"
              className={`text-[0.8125rem] tabular-nums ${
                overLimit
                  ? "font-semibold text-[var(--danger-text)]"
                  : "text-[var(--text-muted)]"
              }`}
            >
              {charCount} / 500
            </span>
          </div>
          <textarea
            id="quote-content"
            name="content"
            rows={6}
            maxLength={500}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tulis refleksi atau gagasan jernih Anda di sini..."
            className="w-full resize-y rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 font-serif text-[1.1875rem] leading-[1.6] text-[var(--text-primary)] placeholder:font-sans placeholder:text-[0.9375rem] placeholder:text-[var(--text-muted)]"
          />
          <p className="mt-1.5 text-[0.8125rem] text-[var(--text-muted)]">
            Minimal 10 karakter, maksimal 500 karakter. Kutipan Anda akan terbit dengan
            lencana Suara Pengguna.
          </p>
        </div>

        <div className="mt-6">
          <label
            htmlFor="quote-reference"
            className="mb-1.5 block text-[0.875rem] font-semibold text-[var(--text-primary)]"
          >
            Catatan Konteks atau Karya (Opsional)
          </label>
          <input
            id="quote-reference"
            name="sourceReference"
            type="text"
            maxLength={120}
            value={sourceReference}
            onChange={(e) => setSourceReference(e.target.value)}
            placeholder="Contoh: Catatan Harian, Esai Pribadi, atau Buku Catatan"
            className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <fieldset className="mt-6">
          <legend className="mb-2 flex w-full items-baseline justify-between text-[0.875rem] font-semibold text-[var(--text-primary)]">
            <span>Pilih Topik (maksimal 3)</span>
            <span className="text-[0.8125rem] font-normal text-[var(--text-muted)]">
              {selectedTags.length} / 3 dipilih
            </span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((topic) => {
              const checked = selectedTags.includes(topic);
              const disabled = !checked && selectedTags.length >= 3;
              return (
                <button
                  key={topic}
                  type="button"
                  disabled={disabled}
                  aria-pressed={checked}
                  onClick={() => toggleTopic(topic)}
                  className={`editorial-transition min-h-[40px] rounded-[8px] border px-3.5 text-[0.8125rem] font-medium disabled:opacity-45 ${
                    checked
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-fg)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  #{topic}
                </button>
              );
            })}
          </div>
          {selectedTags.map((tag) => (
            <input key={tag} type="hidden" name="tags" value={tag} />
          ))}
        </fieldset>

        <div className="mt-8 border-t border-[var(--border-subtle)] pt-5">
          <button
            type="submit"
            disabled={pending || overLimit || selectedTags.length === 0}
            className="editorial-transition flex min-h-[44px] w-full items-center justify-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.9375rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-55 sm:w-auto"
          >
            {pending ? "Menerbitkan..." : "Terbitkan ke Suara Pengguna"}
          </button>
        </div>
      </form>

      {/* Kanan: Live Preview QuoteCard asli */}
      <aside aria-label="Pratinjau langsung kartu kutipan" className="lg:sticky lg:top-24">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[0.75rem] font-semibold tracking-[0.06em] text-[var(--text-muted)] uppercase">
            Pratinjau Langsung
          </p>
          <p className="text-[0.8125rem] text-[var(--text-muted)]">
            Tampilan kartu di beranda
          </p>
        </div>
        <QuoteCard quote={previewQuote} previewMode />
      </aside>
    </div>
  );
}
