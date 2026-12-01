import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="editorial-container flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md space-y-2">
          <p className="font-serif text-[1.125rem] font-semibold text-[var(--text-primary)]">
            Loka Hikmah
          </p>
          <p className="text-[0.875rem] leading-[1.6] text-[var(--text-secondary)]">
            Arsip kutipan filsuf, ilmuwan, dan ruang suara pembaca modern. Disusun dengan
            pemisahan tegas antara catatan historis dan refleksi komunitas.
          </p>
        </div>

        <nav
          aria-label="Navigasi kolofon"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.875rem] text-[var(--text-secondary)]"
        >
          <Link href="/" className="editorial-transition py-1 hover:text-[var(--text-primary)]">
            Jelajah
          </Link>
          <Link
            href="/tokoh"
            className="editorial-transition py-1 hover:text-[var(--text-primary)]"
          >
            Direktori Tokoh
          </Link>
          <Link
            href="/koleksi"
            className="editorial-transition py-1 hover:text-[var(--text-primary)]"
          >
            Koleksi
          </Link>
          <Link
            href="/tulis"
            className="editorial-transition py-1 hover:text-[var(--text-primary)]"
          >
            Tulis Kutipan
          </Link>
          <Link
            href="/masuk"
            className="editorial-transition py-1 hover:text-[var(--text-primary)]"
          >
            Masuk
          </Link>
        </nav>
      </div>
    </footer>
  );
}
