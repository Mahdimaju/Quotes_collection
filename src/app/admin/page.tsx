import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { getSessionUserId } from "@/lib/auth";
import { getAdminReports, getAllFigures, getProfileById } from "@/lib/store";

export const metadata: Metadata = {
  title: "Dashboard Moderasi",
  description:
    "Panel kurator Loka Hikmah untuk meninjau laporan komunitas dan menambah data Arsip Tokoh.",
};

async function AdminContent() {
  await connection();
  const userId = await getSessionUserId();
  const user = userId ? await getProfileById(userId) : null;

  if (!user || user.role !== "admin") {
    return (
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
        <h2 className="font-serif text-[1.5rem] font-medium text-[var(--text-primary)]">
          Akses khusus Kurator Arsip
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-[var(--text-secondary)]">
          Halaman moderasi dan kurasi tokoh hanya dapat diakses oleh akun berstatus
          kurator admin.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/masuk?next=/admin"
            className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            Masuk sebagai Kurator
          </Link>
          <Link
            href="/"
            className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] px-5 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const [reports, figures] = await Promise.all([
    getAdminReports(),
    getAllFigures(),
  ]);
  return <AdminDashboardClient reports={reports} figures={figures} />;
}

export default function AdminPage() {
  return (
    <div className="editorial-container py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="text-[0.75rem] font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase">
          Kurasi &amp; Moderasi
        </p>
        <h1 className="mt-2 font-serif text-[1.75rem] leading-[1.25] font-medium text-[var(--text-primary)] sm:text-[2.25rem]">
          Meja Kurator Loka Hikmah
        </h1>
        <p className="mt-2 text-[0.9375rem] text-[var(--text-secondary)]">
          Tinjau laporan komunitas, kelola status penayangan kutipan, dan tambahkan data
          baru ke Arsip Tokoh.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="space-y-6" aria-busy="true">
            <div className="archival-skeleton h-40 w-full" />
            <div className="archival-skeleton h-72 w-full" />
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}
