"use client";

import { useActionState, useState } from "react";
import {
  loginAction,
  loginDemoAdminAction,
  registerAction,
  type ActionResult,
} from "@/lib/actions";

const INITIAL: ActionResult = { ok: false };

interface AuthFormProps {
  nextPath: string;
}

export function AuthForm({ nextPath }: AuthFormProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginState, loginFormAction, loginPending] = useActionState(
    loginAction,
    INITIAL
  );
  const [registerState, registerFormAction, registerPending] = useActionState(
    registerAction,
    INITIAL
  );

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div
          role="tablist"
          aria-label="Pilih mode masuk atau daftar"
          className="mb-6 flex border-b border-[var(--border-subtle)]"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mode === "login"}
            onClick={() => setMode("login")}
            className={`editorial-transition relative min-h-[44px] flex-1 text-[0.9375rem] ${
              mode === "login"
                ? "font-semibold text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Masuk
            {mode === "login" ? (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--accent-primary)]"
              />
            ) : null}
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === "register"}
            onClick={() => setMode("register")}
            className={`editorial-transition relative min-h-[44px] flex-1 text-[0.9375rem] ${
              mode === "register"
                ? "font-semibold text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Daftar Akun
            {mode === "register" ? (
              <span
                aria-hidden="true"
                className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--accent-primary)]"
              />
            ) : null}
          </button>
        </div>

        {mode === "login" ? (
          <form action={loginFormAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />
            {loginState.error ? (
              <p
                role="alert"
                className="rounded-[8px] bg-[var(--danger-bg)] px-3.5 py-2.5 text-[0.875rem] text-[var(--danger-text)]"
              >
                {loginState.error}
              </p>
            ) : null}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-[0.875rem] font-medium text-[var(--text-primary)]"
              >
                Alamat Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="nama@email.com"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[0.875rem] font-medium text-[var(--text-primary)]"
              >
                Kata Sandi
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Masukkan kata sandi"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <button
              type="submit"
              disabled={loginPending}
              className="editorial-transition mt-2 flex min-h-[44px] w-full items-center justify-center rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.9375rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {loginPending ? "Memproses..." : "Masuk ke Loka Hikmah"}
            </button>
          </form>
        ) : (
          <form action={registerFormAction} className="space-y-4">
            {registerState.error ? (
              <p
                role="alert"
                className="rounded-[8px] bg-[var(--danger-bg)] px-3.5 py-2.5 text-[0.875rem] text-[var(--danger-text)]"
              >
                {registerState.error}
              </p>
            ) : null}

            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-[0.875rem] font-medium text-[var(--text-primary)]"
              >
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                placeholder="Nama tampilan Anda"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-username"
                className="mb-1.5 block text-[0.875rem] font-medium text-[var(--text-primary)]"
              >
                Username
              </label>
              <input
                id="reg-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                placeholder="huruf_kecil_dan_angka"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-[0.875rem] font-medium text-[var(--text-primary)]"
              >
                Alamat Email
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="nama@email.com"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-[0.875rem] font-medium text-[var(--text-primary)]"
              >
                Kata Sandi
              </label>
              <input
                id="reg-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                placeholder="Minimal 8 karakter"
                className="min-h-[44px] w-full rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>

            <button
              type="submit"
              disabled={registerPending}
              className="editorial-transition mt-2 flex min-h-[44px] w-full items-center justify-center rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.9375rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {registerPending ? "Mendaftarkan..." : "Buat Akun Pembaca"}
            </button>
          </form>
        )}

        {/* TODO: Aktifkan tombol Google OAuth saat kredensial Supabase GoTrue telah dikonfigurasi */}
        <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex min-h-[44px] w-full items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 text-[0.875rem] font-medium text-[var(--text-muted)] opacity-75"
          >
            Masuk dengan Google (Segera hadir, perlu koneksi Supabase OAuth)
          </button>
        </div>
      </div>

      {/* Akses Demo Lokal yang jujur & transparan */}
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5">
        <p className="text-[0.8125rem] font-semibold text-[var(--text-primary)]">
          Mode Evaluasi Lokal (Akun Kurator Demo)
        </p>
        <p className="mt-1 text-[0.8125rem] leading-[1.55] text-[var(--text-secondary)]">
          Untuk menguji fitur tulis kutipan, koleksi, dan dashboard moderasi admin tanpa
          mendaftar akun baru, masuk menggunakan akun kurator lokal bawaan.
        </p>
        <form action={loginDemoAdminAction} className="mt-3">
          <input type="hidden" name="next" value={nextPath} />
          <button
            type="submit"
            className="editorial-transition flex min-h-[44px] w-full items-center justify-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-canvas)]"
          >
            Masuk sebagai Kurator Demo
          </button>
        </form>
      </div>
    </div>
  );
}
