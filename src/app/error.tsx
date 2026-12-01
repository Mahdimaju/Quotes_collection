"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section
      role="alert"
      className="editorial-container py-20 text-center"
    >
      <p className="text-[0.75rem] font-medium tracking-[0.04em] text-[var(--danger-text)] uppercase">
        Terjadi Gangguan
      </p>
      <h1 className="mt-3 font-serif text-[2rem] font-medium text-[var(--text-primary)]">
        Halaman ini belum dapat dimuat dengan sempurna
      </h1>
      <p className="mx-auto mt-3 max-w-md text-[0.9375rem] text-[var(--text-secondary)]">
        {error.message || "Terjadi kesalahan saat membaca arsip. Silakan coba muat ulang."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
        >
          Muat Ulang Halaman
        </button>
        <Link
          href="/"
          className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] px-5 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </section>
  );
}
