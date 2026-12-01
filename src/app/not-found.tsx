import Link from "next/link";

export default function NotFound() {
  return (
    <section className="editorial-container py-20 text-center">
      <p className="text-[0.75rem] font-medium tracking-[0.04em] text-[var(--text-muted)] uppercase">
        Halaman 404
      </p>
      <h1 className="mt-3 font-serif text-[2rem] font-medium text-[var(--text-primary)]">
        Lembar arsip yang Anda cari tidak ditemukan
      </h1>
      <p className="mx-auto mt-3 max-w-md text-[0.9375rem] text-[var(--text-secondary)]">
        Tautan mungkin sudah berubah atau kutipan tersebut telah dihapus oleh penulisnya.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
        >
          Kembali ke Beranda
        </Link>
        <Link
          href="/tokoh"
          className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] px-5 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          Buka Direktori Tokoh
        </Link>
      </div>
    </section>
  );
}
