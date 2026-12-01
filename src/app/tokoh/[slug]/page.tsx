import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArchivalPortrait } from "@/components/ArchivalPortrait";
import { ArrowLeftIcon } from "@/components/Icons";
import { QuoteCard } from "@/components/QuoteCard";
import { getSessionUserId } from "@/lib/auth";
import { SEED_FIGURES } from "@/lib/seed";
import { getFigureBySlug } from "@/lib/store";

export function generateStaticParams() {
  return SEED_FIGURES.map((fig) => ({ slug: fig.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getFigureBySlug(slug);
  if (!data) {
    return { title: "Tokoh Tidak Ditemukan" };
  }
  return {
    title: `${data.figure.name} (${data.figure.lifespan})`,
    description: data.figure.shortBio,
  };
}

async function FigureDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const [{ slug }, userId] = await Promise.all([params, getSessionUserId()]);
  const data = await getFigureBySlug(slug, userId);
  if (!data) notFound();

  const { figure, quotes } = data;

  return (
    <div className="editorial-container py-8 sm:py-12">
      <Link
        href="/tokoh"
        className="editorial-transition inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeftIcon size={16} />
        <span>Kembali ke Direktori Tokoh</span>
      </Link>

      {/* Header Profil Tokoh dengan Parallax Potret Arsip 0.35x */}
      <header className="mt-6 grid grid-cols-1 items-start gap-8 border-b border-[var(--border-subtle)] pb-10 md:grid-cols-[240px_1fr] lg:gap-12">
        <div className="flex justify-center md:justify-start">
          <ArchivalPortrait figure={figure} parallax size="lg" />
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center rounded-[6px] px-2.5 py-1 text-[0.75rem] font-medium tracking-[0.02em] uppercase"
              style={{
                backgroundColor: "var(--badge-archive-bg)",
                color: "var(--badge-archive-text)",
              }}
            >
              Arsip Tokoh
            </span>
            <span className="text-[0.8125rem] text-[var(--text-muted)]">
              {figure.era} · {figure.lifespan}
            </span>
          </div>

          <h1 className="font-serif text-[2rem] leading-[1.2] font-medium text-[var(--text-primary)] sm:text-[2.5rem]">
            {figure.name}
          </h1>

          <p className="text-[0.9375rem] font-medium text-[var(--text-secondary)]">
            Bidang: {figure.field}
          </p>

          <p className="reading-measure text-[0.9375rem] leading-[1.7] text-[var(--text-secondary)]">
            {figure.shortBio}
          </p>
        </div>
      </header>

      <section aria-label={`Kutipan ${figure.name}`} className="mt-10">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-[1.5rem] font-medium text-[var(--text-primary)]">
            Arsip Kutipan ({quotes.length})
          </h2>
        </div>

        {quotes.length === 0 ? (
          <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center">
            <p className="font-serif text-[1.25rem] text-[var(--text-primary)]">
              Belum ada kutipan terbit untuk tokoh ini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            {quotes.map((quote) => (
              <QuoteCard key={quote.id} quote={quote} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function FigureDetailPage(props: PageProps<"/tokoh/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="editorial-container py-12" aria-busy="true">
          <div className="archival-skeleton h-64 w-full" />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="archival-skeleton h-52 w-full" />
            <div className="archival-skeleton h-52 w-full" />
          </div>
        </div>
      }
    >
      <FigureDetailContent params={props.params} />
    </Suspense>
  );
}
