"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "@/lib/actions";
import type { PublicProfile } from "@/lib/types";
import { CloseIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from "./Icons";
import { QuickSearchModal } from "./QuickSearchModal";
import { useTheme } from "./ThemeProvider";

interface NavbarClientProps {
  user: PublicProfile | null;
}

const NAV_LINKS = [
  { href: "/", label: "Jelajah" },
  { href: "/tokoh", label: "Tokoh" },
  { href: "/koleksi", label: "Koleksi" },
] as const;

export function NavbarClient({ user }: NavbarClientProps) {
  const pathname = usePathname();
  const { theme, mounted, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [accountMenuPath, setAccountMenuPath] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const accountRef = useRef<HTMLDivElement | null>(null);

  const mobileMenuOpen = mobileMenuPath === pathname;
  const accountMenuOpen = accountMenuPath === pathname;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if (event.key === "Escape") {
        if (mobileMenuOpen) {
          setMobileMenuPath(null);
          menuButtonRef.current?.focus();
        }
        if (accountMenuOpen) {
          setAccountMenuPath(null);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, accountMenuOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        accountMenuOpen &&
        accountRef.current &&
        !accountRef.current.contains(event.target as Node)
      ) {
        setAccountMenuPath(null);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [accountMenuOpen]);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const userInitial = user ? user.fullName.trim().charAt(0).toUpperCase() : "";

  return (
    <>
      <header className="sticky top-0 z-40 h-16 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-canvas)_96%,transparent)] backdrop-blur-[6px]">
        <div className="editorial-container flex h-full items-center justify-between gap-3">
          {/* Kiri: Logo Teks */}
          <Link
            href="/"
            className="editorial-transition flex min-h-[44px] shrink-0 items-center font-serif text-[1.25rem] font-semibold tracking-[-0.01em] text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
          >
            Loka Hikmah
          </Link>

          {/* Tengah: Navigasi Desktop */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 md:flex lg:gap-1">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`editorial-transition relative flex min-h-[44px] items-center px-2.5 text-[0.875rem] lg:px-3.5 ${
                    active
                      ? "font-semibold text-[var(--text-primary)]"
                      : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 bottom-1 left-2.5 h-[2px] bg-[var(--accent-primary)] lg:right-3.5 lg:left-3.5"
                    />
                  ) : null}
                </Link>
              );
            })}
            {user?.role === "admin" ? (
              <Link
                href="/admin"
                aria-current={isActive("/admin") ? "page" : undefined}
                className={`editorial-transition relative flex min-h-[44px] items-center px-2.5 text-[0.875rem] lg:px-3.5 ${
                  isActive("/admin")
                    ? "font-semibold text-[var(--text-primary)]"
                    : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Moderasi
                {isActive("/admin") ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 bottom-1 left-2.5 h-[2px] bg-[var(--accent-primary)] lg:right-3.5 lg:left-3.5"
                  />
                ) : null}
              </Link>
            ) : null}
          </nav>

          {/* Kanan: Pencarian, Tema, Tulis Kutipan, Akun */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buka pencarian cepat (Ctrl+K)"
              className="editorial-transition flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[0.8125rem] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] lg:px-3"
            >
              <SearchIcon size={16} />
              <span className="hidden lg:inline">Cari</span>
              <kbd className="hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-sans text-[0.6875rem] text-[var(--text-muted)] lg:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                mounted && theme === "dark"
                  ? "Ubah ke mode terang"
                  : "Ubah ke mode malam"
              }
              aria-pressed={mounted ? theme === "dark" : undefined}
              className="editorial-transition flex h-11 w-11 items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              {mounted && theme === "dark" ? (
                <SunIcon size={17} />
              ) : (
                <MoonIcon size={17} />
              )}
            </button>

            <Link
              href="/tulis"
              className="editorial-transition hidden min-h-[44px] shrink-0 items-center rounded-[8px] bg-[var(--accent-primary)] px-3 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] md:inline-flex lg:px-4"
            >
              Tulis Kutipan
            </Link>

            {user ? (
              <div ref={accountRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() =>
                    setAccountMenuPath((p) => (p === pathname ? null : pathname))
                  }
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Menu akun ${user.fullName}`}
                  className="editorial-transition flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[0.8125rem] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] lg:px-2.5"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] bg-[var(--bg-subtle)] font-serif text-[0.875rem] font-semibold text-[var(--text-primary)]"
                  >
                    {userInitial}
                  </span>
                  <span className="hidden max-w-[96px] truncate lg:inline">
                    {user.username}
                  </span>
                </button>

                {accountMenuOpen ? (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-[0_12px_32px_rgba(20,18,16,0.14)]"
                  >
                    <div className="border-b border-[var(--border-subtle)] px-3 py-2">
                      <p className="truncate text-[0.875rem] font-semibold text-[var(--text-primary)]">
                        {user.fullName}
                      </p>
                      <p className="truncate text-[0.75rem] text-[var(--text-muted)]">
                        @{user.username}
                      </p>
                    </div>
                    <Link
                      role="menuitem"
                      href={`/profil/${user.username}`}
                      className="editorial-transition mt-1 flex min-h-[40px] items-center rounded-[6px] px-3 text-[0.875rem] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      Profil Saya
                    </Link>
                    <Link
                      role="menuitem"
                      href="/koleksi"
                      className="editorial-transition flex min-h-[40px] items-center rounded-[6px] px-3 text-[0.875rem] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      Koleksi Tersimpan
                    </Link>
                    {user.role === "admin" ? (
                      <Link
                        role="menuitem"
                        href="/admin"
                        className="editorial-transition flex min-h-[40px] items-center rounded-[6px] px-3 text-[0.875rem] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        Dashboard Moderasi
                      </Link>
                    ) : null}
                    <form action={logoutAction} className="mt-1 border-t border-[var(--border-subtle)] pt-1">
                      <button
                        type="submit"
                        role="menuitem"
                        className="editorial-transition flex min-h-[40px] w-full items-center rounded-[6px] px-3 text-left text-[0.875rem] font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                      >
                        Keluar
                      </button>
                    </form>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link
                href="/masuk"
                className="editorial-transition hidden min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] md:inline-flex"
              >
                Masuk
              </Link>
            )}

            {/* Mobile Menu Trigger dengan label jelas (bukan bare hamburger) */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() =>
                setMobileMenuPath((p) => (p === pathname ? null : pathname))
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="editorial-transition inline-flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-[0.8125rem] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] md:hidden"
            >
              {mobileMenuOpen ? <CloseIcon size={17} /> : <MenuIcon size={17} />}
              <span>{mobileMenuOpen ? "Tutup" : "Menu"}</span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen ? (
          <nav
            id="mobile-nav-drawer"
            aria-label="Navigasi seluler"
            className="border-b border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-4 shadow-[0_12px_28px_rgba(20,18,16,0.14)] md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`editorial-transition flex min-h-[44px] items-center justify-between rounded-[8px] px-3 text-[0.9375rem] ${
                      active
                        ? "bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <span className="text-[0.75rem] text-[var(--accent-primary)]">
                        Aktif
                      </span>
                    ) : null}
                  </Link>
                );
              })}

              {user?.role === "admin" ? (
                <Link
                  href="/admin"
                  className="editorial-transition flex min-h-[44px] items-center rounded-[8px] px-3 text-[0.9375rem] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                >
                  Dashboard Moderasi
                </Link>
              ) : null}

              <div className="mt-3 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-3">
                <Link
                  href="/tulis"
                  className="editorial-transition flex min-h-[44px] items-center justify-center rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.9375rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                >
                  Tulis Kutipan
                </Link>
                {user ? (
                  <>
                    <Link
                      href={`/profil/${user.username}`}
                      className="editorial-transition flex min-h-[44px] items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-[0.875rem] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    >
                      Profil @{user.username}
                    </Link>
                    <form action={logoutAction}>
                      <button
                        type="submit"
                        className="editorial-transition flex min-h-[44px] w-full items-center justify-center rounded-[8px] border border-[var(--border-subtle)] px-4 text-[0.875rem] font-medium text-[var(--danger-text)] hover:bg-[var(--danger-bg)]"
                      >
                        Keluar
                      </button>
                    </form>
                  </>
                ) : (
                  <Link
                    href="/masuk"
                    className="editorial-transition flex min-h-[44px] items-center justify-center rounded-[8px] border border-[var(--border-strong)] px-4 text-[0.9375rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Masuk atau Daftar
                  </Link>
                )}
              </div>
            </div>
          </nav>
        ) : null}
      </header>

      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
