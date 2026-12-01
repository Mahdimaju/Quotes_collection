"use client";

import { useEffect, useRef, useState } from "react";
import { reportQuoteAction } from "@/lib/actions";
import { CloseIcon } from "./Icons";
import { useToast } from "./ToastProvider";

interface ReportModalProps {
  quoteId: string;
  open: boolean;
  onClose: () => void;
}

export function ReportModal({ quoteId, open, onClose }: ReportModalProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => textareaRef.current?.focus());

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      openerRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await reportQuoteAction(quoteId, reason);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "Laporan gagal dikirim.");
      return;
    }
    setReason("");
    showToast(res.message || "Laporan telah dikirim.");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        className="modal-transition w-full max-w-lg rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-[0_16px_48px_rgba(20,18,16,0.22)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2
              id="report-modal-title"
              className="font-serif text-[1.25rem] font-medium text-[var(--text-primary)]"
            >
              Laporkan Kutipan
            </h2>
            <p className="mt-0.5 text-[0.8125rem] text-[var(--text-secondary)]">
              Bantu menjaga kualitas arsip dari kekeliruan atribusi, spam, atau pelanggaran etika.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog laporan"
            className="editorial-transition flex h-11 w-11 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="report-reason"
              className="mb-1.5 block text-[0.875rem] font-medium text-[var(--text-primary)]"
            >
              Alasan pelaporan
            </label>
            <textarea
              ref={textareaRef}
              id="report-reason"
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tuliskan kekeliruan sumber, dugaan spam, atau alasan moderasi lainnya..."
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "report-error" : undefined}
              className="w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            {error ? (
              <p
                id="report-error"
                role="alert"
                className="mt-1.5 text-[0.8125rem] text-[var(--danger-text)]"
              >
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="editorial-transition min-h-[44px] rounded-[8px] border border-[var(--border-subtle)] px-4 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="editorial-transition min-h-[44px] rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {submitting ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
