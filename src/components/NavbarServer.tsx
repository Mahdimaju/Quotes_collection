import Link from "next/link";
import { Suspense } from "react";
import { getSessionUserId } from "@/lib/auth";
import { getProfileById } from "@/lib/store";
import { NavbarClient } from "./NavbarClient";

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_95%,transparent)]">
      <div className="editorial-container flex h-full items-center justify-between gap-3">
        <Link
          href="/"
          className="flex min-h-[44px] items-center font-serif text-[1.25rem] font-semibold tracking-[-0.01em] text-[var(--text-primary)]"
        >
          Loka Hikmah
        </Link>
        <div className="hidden items-center gap-4 md:flex">
          <Link href="/" className="px-2 text-[0.875rem] text-[var(--text-secondary)]">
            Jelajah
          </Link>
          <Link href="/tokoh" className="px-2 text-[0.875rem] text-[var(--text-secondary)]">
            Tokoh
          </Link>
          <Link href="/koleksi" className="px-2 text-[0.875rem] text-[var(--text-secondary)]">
            Koleksi
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/tulis"
            className="hidden min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.875rem] font-medium text-[var(--accent-fg)] md:inline-flex"
          >
            Tulis Kutipan
          </Link>
          <Link
            href="/masuk"
            className="hidden min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] px-3.5 text-[0.875rem] font-medium text-[var(--text-primary)] md:inline-flex"
          >
            Masuk
          </Link>
        </div>
      </div>
    </header>
  );
}

async function NavbarWithSession() {
  const userId = await getSessionUserId();
  const user = userId ? await getProfileById(userId) : null;
  return <NavbarClient user={user} />;
}

export function NavbarServer() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarWithSession />
    </Suspense>
  );
}
