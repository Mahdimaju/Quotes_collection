import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { ProfileQuotesManager } from "@/components/ProfileQuotesManager";
import { getSessionUserId } from "@/lib/auth";
import { getProfileById, getUserQuotesByUsername } from "@/lib/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const data = await getUserQuotesByUsername(username);
  if (!data) return { title: "Profil Tidak Ditemukan" };
  return {
    title: `${data.profile.fullName} (@${data.profile.username})`,
    description: `Daftar kutipan Suara Pengguna oleh ${data.profile.fullName} di Loka Hikmah.`,
  };
}

async function ProfileContent({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  await connection();
  const [{ username }, currentUserId] = await Promise.all([
    params,
    getSessionUserId(),
  ]);
  const data = await getUserQuotesByUsername(username, currentUserId);
  if (!data) notFound();

  const currentUser = currentUserId ? await getProfileById(currentUserId) : null;
  const isOwnProfile = currentUserId === data.profile.id;
  const canManage = isOwnProfile || currentUser?.role === "admin";
  const initial = data.profile.fullName.trim().charAt(0).toUpperCase();

  return (
    <div className="editorial-container py-10 sm:py-14">
      <header className="flex flex-col gap-6 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-serif text-[1.75rem] font-semibold text-[var(--text-primary)]"
          >
            {initial}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-[1.75rem] leading-[1.2] font-medium text-[var(--text-primary)] sm:text-[2rem]">
                {data.profile.fullName}
              </h1>
              {data.profile.role === "admin" ? (
                <span
                  className="rounded-[6px] px-2.5 py-0.5 text-[0.75rem] font-medium tracking-[0.02em] uppercase"
                  style={{
                    backgroundColor: "var(--badge-archive-bg)",
                    color: "var(--badge-archive-text)",
                  }}
                >
                  Kurator
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 text-[0.875rem] text-[var(--text-muted)]">
              @{data.profile.username}
            </p>
            {data.profile.bio ? (
              <p className="mt-2 max-w-xl text-[0.9375rem] text-[var(--text-secondary)]">
                {data.profile.bio}
              </p>
            ) : null}
          </div>
        </div>

        {isOwnProfile ? (
          <Link
            href="/tulis"
            className="editorial-transition inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            Tulis Kutipan Baru
          </Link>
        ) : null}
      </header>

      <section aria-label="Kutipan karya pengguna" className="mt-8">
        <h2 className="mb-5 font-serif text-[1.375rem] font-medium text-[var(--text-primary)]">
          Suara Pengguna ({data.quotes.length})
        </h2>
        <ProfileQuotesManager
          quotes={data.quotes}
          canManage={canManage}
          isOwnProfile={isOwnProfile}
        />
      </section>
    </div>
  );
}

export default function PublicProfilePage(
  props: PageProps<"/profil/[username]">
) {
  return (
    <Suspense
      fallback={
        <div className="editorial-container py-12" aria-busy="true">
          <div className="archival-skeleton h-28 w-full" />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="archival-skeleton h-52 w-full" />
            <div className="archival-skeleton h-52 w-full" />
          </div>
        </div>
      }
    >
      <ProfileContent params={props.params} />
    </Suspense>
  );
}
