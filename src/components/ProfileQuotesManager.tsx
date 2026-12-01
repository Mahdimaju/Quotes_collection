"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteQuoteAction, updateQuoteAction } from "@/lib/actions";
import { TOPICS, type EnrichedQuote } from "@/lib/types";
import { EditIcon, TrashIcon } from "./Icons";
import { QuoteCard } from "./QuoteCard";
import { useToast } from "./ToastProvider";

interface ProfileQuotesManagerProps {
  quotes: EnrichedQuote[];
  canManage: boolean;
  isOwnProfile: boolean;
}

export function ProfileQuotesManager({
  quotes,
  canManage,
  isOwnProfile,
}: ProfileQuotesManagerProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editRef, setEditRef] = useState("");
  const [editTags, setEditTags] = useState<string[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function startEdit(quote: EnrichedQuote) {
    setEditingId(quote.id);
    setEditContent(quote.content);
    setEditRef(quote.sourceReference ?? "");
    setEditTags([...quote.tags]);
    setError(null);
  }

  function toggleTag(tag: string) {
    setEditTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 3) return prev;
      return [...prev, tag];
    });
  }

  async function saveEdit(quoteId: string) {
    setBusyId(quoteId);
    setError(null);
    const fd = new FormData();
    fd.set("quoteId", quoteId);
    fd.set("content", editContent);
    fd.set("sourceReference", editRef);
    editTags.forEach((t) => fd.append("tags", t));

    const res = await updateQuoteAction(fd);
    setBusyId(null);
    if (!res.ok) {
      setError(res.error || "Gagal menyimpan perubahan.");
      return;
    }
    setEditingId(null);
    showToast(res.message || "Kutipan diperbarui.");
    router.refresh();
  }

  async function confirmDelete(quoteId: string) {
    setBusyId(quoteId);
    const res = await deleteQuoteAction(quoteId);
    setBusyId(null);
    if (!res.ok) {
      showToast(res.error || "Gagal menghapus kutipan.");
      return;
    }
    setConfirmDeleteId(null);
    showToast(res.message || "Kutipan dihapus.");
    router.refresh();
  }

  if (quotes.length === 0) {
    return (
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
        <p className="font-serif text-[1.25rem] text-[var(--text-primary)]">
          {isOwnProfile
            ? "Anda belum menerbitkan kutipan di Suara Pengguna"
            : "Pembaca ini belum menerbitkan kutipan apa pun"}
        </p>
        <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-[var(--text-secondary)]">
          {isOwnProfile
            ? "Mulai tulis catatan atau refleksi pribadi pertama Anda sekarang."
            : "Kembali ke beranda untuk menjelajahi arsip filsuf, ilmuwan, dan suara pembaca lainnya."}
        </p>
        <div className="mt-6">
          <Link
            href={isOwnProfile ? "/tulis" : "/"}
            className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            {isOwnProfile ? "Tulis Kutipan Pertama" : "Jelajahi Beranda"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
      {quotes.map((quote) => {
        const isEditing = editingId === quote.id;
        return (
          <div key={quote.id} className="flex flex-col gap-2">
            {isEditing ? (
              <div className="rounded-[10px] border border-[var(--accent-primary)] bg-[var(--bg-surface)] p-5">
                <p className="mb-3 text-[0.75rem] font-semibold tracking-[0.04em] text-[var(--accent-primary)] uppercase">
                  Sunting Kutipan
                </p>
                {error ? (
                  <p role="alert" className="mb-3 rounded-[6px] bg-[var(--danger-bg)] px-3 py-2 text-[0.8125rem] text-[var(--danger-text)]">
                    {error}
                  </p>
                ) : null}
                <label
                  htmlFor={`edit-content-${quote.id}`}
                  className="mb-1 block text-[0.8125rem] font-medium text-[var(--text-primary)]"
                >
                  Isi Kutipan ({editContent.length} / 500)
                </label>
                <textarea
                  id={`edit-content-${quote.id}`}
                  rows={4}
                  maxLength={500}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 font-serif text-[1.0625rem] text-[var(--text-primary)]"
                />

                <label
                  htmlFor={`edit-ref-${quote.id}`}
                  className="mt-3 mb-1 block text-[0.8125rem] font-medium text-[var(--text-primary)]"
                >
                  Catatan Sumber (Opsional)
                </label>
                <input
                  id={`edit-ref-${quote.id}`}
                  type="text"
                  maxLength={120}
                  value={editRef}
                  onChange={(e) => setEditRef(e.target.value)}
                  className="min-h-[42px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-[0.875rem] text-[var(--text-primary)]"
                />

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {TOPICS.map((t) => {
                    const active = editTags.includes(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTag(t)}
                        className={`min-h-[34px] rounded-[6px] border px-2.5 text-[0.75rem] font-medium ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-fg)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                        }`}
                      >
                        #{t}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="min-h-[40px] rounded-[8px] border border-[var(--border-subtle)] px-3.5 text-[0.8125rem] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={busyId === quote.id}
                    onClick={() => saveEdit(quote.id)}
                    className="min-h-[40px] rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.8125rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
                  >
                    {busyId === quote.id ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <QuoteCard quote={quote} />
                {canManage ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-[0.8125rem]">
                    <span className="text-[var(--text-muted)]">
                      Status:{" "}
                      <strong className="font-medium text-[var(--text-primary)]">
                        {quote.status === "published" ? "Terbit" : "Disembunyikan"}
                      </strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(quote)}
                        className="editorial-transition inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] px-2.5 font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                      >
                        <EditIcon size={14} />
                        <span>Sunting</span>
                      </button>

                      {confirmDeleteId === quote.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === quote.id}
                            onClick={() => confirmDelete(quote.id)}
                            className="min-h-[36px] rounded-[6px] bg-[var(--danger-bg)] px-2.5 font-semibold text-[var(--danger-text)]"
                          >
                            {busyId === quote.id ? "Menghapus..." : "Ya, Hapus"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] rounded-[6px] px-2 text-[var(--text-secondary)]"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(quote.id)}
                          className="editorial-transition inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] px-2.5 font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                        >
                          <TrashIcon size={14} />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
