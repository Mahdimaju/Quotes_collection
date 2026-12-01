"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import {
  createArchiveQuoteAction,
  createFigureAction,
  moderateReportAction,
  type ActionResult,
} from "@/lib/actions";
import { ERAS, TOPICS, type EnrichedReport, type Figure } from "@/lib/types";
import { useToast } from "./ToastProvider";

const INITIAL: ActionResult = { ok: false };

interface AdminDashboardClientProps {
  reports: EnrichedReport[];
  figures: Array<Figure & { quoteCount: number }>;
}

export function AdminDashboardClient({
  reports,
  figures,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [busyReportId, setBusyReportId] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>(["Filsafat"]);

  const [figState, figAction, figPending] = useActionState(
    createFigureAction,
    INITIAL
  );
  const [quoteState, quoteAction, quotePending] = useActionState(
    createArchiveQuoteAction,
    INITIAL
  );

  async function handleModerate(
    reportId: string,
    decision: "dismiss" | "hide" | "restore" | "delete"
  ) {
    setBusyReportId(reportId);
    const res = await moderateReportAction(reportId, decision);
    setBusyReportId(null);
    if (!res.ok) {
      showToast(res.error || "Gagal memperbarui laporan.");
      return;
    }
    showToast(res.message || "Moderasi diperbarui.");
    router.refresh();
  }

  function toggleArchiveTag(tag: string) {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 3) return prev;
      return [...prev, tag];
    });
  }

  const pendingCount = reports.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-12">
      {/* Bagian 1: Antrean Moderasi Laporan (Pekerjaan Utama Kurator) */}
      <section aria-labelledby="moderation-queue-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="moderation-queue-heading"
              className="font-serif text-[1.5rem] font-medium text-[var(--text-primary)]"
            >
              Antrean Laporan Pembaca
            </h2>
            <p className="text-[0.875rem] text-[var(--text-secondary)]">
              {pendingCount > 0
                ? `${pendingCount} laporan menunggu tinjauan dari total ${reports.length} catatan laporan.`
                : "Seluruh antrean laporan sedang bersih."}
            </p>
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-10 text-center">
            <p className="font-serif text-[1.1875rem] text-[var(--text-primary)]">
              Belum ada laporan moderasi yang masuk
            </p>
            <p className="mt-1 text-[0.875rem] text-[var(--text-secondary)]">
              Laporan yang dikirim pembaca melalui tombol &ldquo;Laporkan&rdquo; pada
              halaman detail kutipan akan muncul di sini.
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {reports.map((rep) => (
              <li
                key={rep.id}
                className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 text-[0.8125rem]">
                  <span className="text-[var(--text-secondary)]">
                    Dilaporkan oleh{" "}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {rep.reporterName}
                    </strong>{" "}
                    (@{rep.reporterUsername})
                  </span>
                  <span className="rounded-[6px] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[0.75rem] font-medium text-[var(--text-primary)] uppercase">
                    {rep.status} · Kutipan: {rep.quoteStatus}
                  </span>
                </div>

                <blockquote className="mt-3 font-serif text-[1.125rem] leading-[1.55] text-[var(--text-primary)]">
                  &ldquo;{rep.quoteContent}&rdquo;
                </blockquote>
                <p className="mt-1 text-[0.8125rem] text-[var(--text-muted)]">
                  Penulis kutipan: {rep.quoteAuthor}
                </p>

                <p className="mt-3 rounded-[6px] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-[0.875rem] text-[var(--text-primary)]">
                  Alasan laporan: {rep.reason}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyReportId === rep.id}
                    onClick={() => handleModerate(rep.id, "dismiss")}
                    className="editorial-transition min-h-[40px] rounded-[8px] border border-[var(--border-strong)] px-3.5 text-[0.8125rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-55"
                  >
                    Abaikan Laporan
                  </button>
                  {rep.quoteStatus === "published" ? (
                    <button
                      type="button"
                      disabled={busyReportId === rep.id}
                      onClick={() => handleModerate(rep.id, "hide")}
                      className="editorial-transition min-h-[40px] rounded-[8px] bg-[var(--accent-primary)] px-3.5 text-[0.8125rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-55"
                    >
                      Sembunyikan Kutipan
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busyReportId === rep.id}
                      onClick={() => handleModerate(rep.id, "restore")}
                      className="editorial-transition min-h-[40px] rounded-[8px] border border-[var(--border-strong)] px-3.5 text-[0.8125rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-55"
                    >
                      Pulihkan Kutipan
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyReportId === rep.id}
                    onClick={() => handleModerate(rep.id, "delete")}
                    className="editorial-transition min-h-[40px] rounded-[8px] bg-[var(--danger-bg)] px-3.5 text-[0.8125rem] font-medium text-[var(--danger-text)] disabled:opacity-55"
                  >
                    Hapus Permanen
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Bagian 2: Kurasi Arsip Tokoh & Kutipan Historis */}
      <section
        aria-label="Kurasi arsip tokoh"
        className="grid grid-cols-1 gap-8 border-t border-[var(--border-subtle)] pt-10 lg:grid-cols-2"
      >
        {/* Form Tambah Tokoh */}
        <form
          action={figAction}
          className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
        >
          <h2 className="font-serif text-[1.375rem] font-medium text-[var(--text-primary)]">
            Tambah Tokoh ke Arsip
          </h2>
          <p className="mt-1 text-[0.875rem] text-[var(--text-secondary)]">
            Daftarkan filsuf atau ilmuwan baru ke direktori Arsip Tokoh.
          </p>

          {figState.error ? (
            <p role="alert" className="mt-4 rounded-[8px] bg-[var(--danger-bg)] px-3.5 py-2.5 text-[0.875rem] text-[var(--danger-text)]">
              {figState.error}
            </p>
          ) : null}
          {figState.ok && figState.message ? (
            <p role="status" className="mt-4 rounded-[8px] bg-[var(--success-bg)] px-3.5 py-2.5 text-[0.875rem] text-[var(--success-text)]">
              {figState.message}
            </p>
          ) : null}

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="fig-name" className="mb-1 block text-[0.875rem] font-medium">
                Nama Tokoh
              </label>
              <input
                id="fig-name"
                name="name"
                type="text"
                required
                placeholder="Contoh: Hypatia dari Aleksandria"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fig-era" className="mb-1 block text-[0.875rem] font-medium">
                  Era
                </label>
                <select
                  id="fig-era"
                  name="era"
                  defaultValue="Yunani Kuno"
                  className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[0.875rem]"
                >
                  {ERAS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="fig-lifespan" className="mb-1 block text-[0.875rem] font-medium">
                  Masa Hidup
                </label>
                <input
                  id="fig-lifespan"
                  name="lifespan"
                  type="text"
                  required
                  placeholder="Contoh: 355 M - 415 M"
                  className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="fig-field" className="mb-1 block text-[0.875rem] font-medium">
                Bidang Keilmuan
              </label>
              <input
                id="fig-field"
                name="field"
                type="text"
                required
                placeholder="Contoh: Matematika & Filsafat"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem]"
              />
            </div>

            <div>
              <label htmlFor="fig-bio" className="mb-1 block text-[0.875rem] font-medium">
                Biografi Singkat
              </label>
              <textarea
                id="fig-bio"
                name="shortBio"
                rows={3}
                required
                placeholder="Ringkasan historis kontribusi pemikiran tokoh tersebut..."
                className="w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 text-[0.9375rem]"
              />
            </div>

            <button
              type="submit"
              disabled={figPending}
              className="editorial-transition min-h-[44px] rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {figPending ? "Menyimpan..." : "Tambahkan Tokoh"}
            </button>
          </div>
        </form>

        {/* Form Tambah Kutipan Arsip */}
        <form
          action={quoteAction}
          className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
        >
          <h2 className="font-serif text-[1.375rem] font-medium text-[var(--text-primary)]">
            Tambah Kutipan Arsip Tokoh
          </h2>
          <p className="mt-1 text-[0.875rem] text-[var(--text-secondary)]">
            Terbitkan kutipan terverifikasi yang ditautkan ke salah satu tokoh di arsip.
          </p>

          {quoteState.error ? (
            <p role="alert" className="mt-4 rounded-[8px] bg-[var(--danger-bg)] px-3.5 py-2.5 text-[0.875rem] text-[var(--danger-text)]">
              {quoteState.error}
            </p>
          ) : null}
          {quoteState.ok && quoteState.message ? (
            <p role="status" className="mt-4 rounded-[8px] bg-[var(--success-bg)] px-3.5 py-2.5 text-[0.875rem] text-[var(--success-text)]">
              {quoteState.message}
            </p>
          ) : null}

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="arc-figure" className="mb-1 block text-[0.875rem] font-medium">
                Pilih Tokoh
              </label>
              <select
                id="arc-figure"
                name="figureId"
                defaultValue={figures[0]?.id}
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-[0.875rem]"
              >
                {figures.map((fig) => (
                  <option key={fig.id} value={fig.id}>
                    {fig.name} ({fig.era})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="arc-content" className="mb-1 block text-[0.875rem] font-medium">
                Teks Kutipan
              </label>
              <textarea
                id="arc-content"
                name="content"
                rows={4}
                maxLength={500}
                required
                placeholder="Masukkan teks kutipan yang akurat secara historis..."
                className="w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-3 font-serif text-[1.0625rem]"
              />
            </div>

            <div>
              <label htmlFor="arc-ref" className="mb-1 block text-[0.875rem] font-medium">
                Referensi Karya
              </label>
              <input
                id="arc-ref"
                name="sourceReference"
                type="text"
                placeholder="Contoh: Meditations, Buku VIII"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem]"
              />
            </div>

            <fieldset>
              <legend className="mb-2 text-[0.875rem] font-medium">
                Topik ({selectedTags.length} / 3)
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {TOPICS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleArchiveTag(tag)}
                      className={`min-h-[36px] rounded-[6px] border px-3 text-[0.75rem] font-medium ${
                        active
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-fg)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                      }`}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
              {selectedTags.map((tag) => (
                <input key={tag} type="hidden" name="tags" value={tag} />
              ))}
            </fieldset>

            <button
              type="submit"
              disabled={quotePending || selectedTags.length === 0}
              className="editorial-transition min-h-[44px] rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {quotePending ? "Menerbitkan..." : "Simpan ke Arsip Tokoh"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
