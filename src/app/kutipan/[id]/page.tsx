import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { FocusQuoteActions } from "@/components/FocusQuoteActions";
import { ArrowLeftIcon } from "@/components/Icons";
import { QuoteCard } from "@/components/QuoteCard";
import { getSessionUserId } from "@/lib/auth";
import { SEED_QUOTES } from "@/lib/seed";
import { getQuoteById, getRelatedQuotes } from "@/lib/store";

export function generateStaticParams() {
  return SEED_QUOTES.map((q) => ({ id: q.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const quote = await getQuoteById(id);
  if (!quote) {
    return { title: "Kutipan Tidak Ditemukan" };
  }
  const snippet =
    quote.content.length > 110
      ? `${quote.content.slice(0, 107)}...`
      : quote.content;
  return {
    title: `"${snippet}" - ${quote.authorName}`,
    description: `${quote.content} (${quote.authorName}, ${quote.authorMeta})`,
  };
}

async function QuoteDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const [{ id }, userId] = await Promise.all([params, getSessionUserId()]);
  const quote = await getQuoteById(id, userId);
  if (!quote) notFound();

  const related = await getRelatedQuotes(quote, userId, 4);
  const isArchive = quote.sourceType === "archive";

  return (
    <div className="editorial-container py-8 sm:py-12">
      <Link
        href="/"
        className="editorial-transition inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeftIcon size={16} />
        <span>Kembali ke Jelajah</span>
      </Link>

      {/* Mode Baca Fokus */}
      <article className="mt-6 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center sm:px-12 sm:py-20">
        <div className="mb-6 flex justify-center">
          <span
            className="inline-flex items-center rounded-[6px] px-3 py-1 text-[0.75rem] font-medium tracking-[0.02em] uppercase"
            style={{
              backgroundColor: isArchive
                ? "var(--badge-archive-bg)"
                : "var(--badge-community-bg)",
              color: isArchive
                ? "var(--badge-archive-text)"
                : "var(--badge-community-text)",
            }}
          >
            {isArchive ? "Arsip Tokoh" : "Suara Pengguna"}
          </span>
        </div>

        <span
          aria-hidden="true"
          className="block select-none font-serif text-[3.5rem] leading-[0.6] text-[var(--border-card-hover)]"
        >
          &ldquo;
        </span>

        <h1 className="mx-auto mt-4 max-w-[38ch] font-serif text-[1.875rem] leading-[1.4] font-normal text-[var(--text-primary)] sm:text-[2.5rem] lg:text-[2.75rem]">
          {quote.content}
        </h1>

        <div className="mt-8 flex flex-col items-center">
          <div
            aria-hidden="true"
            className="mb-4 h-[1px] w-10 bg-[var(--accent-primary)]"
          />
          <Link
            href={quote.authorHref}
            className="editorial-transition text-[1rem] font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
          >
            {quote.authorName}
          </Link>
          <p className="mt-1 text-[0.875rem] text-[var(--text-secondary)]">
            {quote.authorMeta}
          </p>
          {quote.sourceReference ? (
            <p className="mt-1 font-serif text-[0.9375rem] italic text-[var(--text-muted)]">
              Sumber: {quote.sourceReference}
            </p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {quote.tags.map((tag) => (
            <Link
              key={tag}
              href={`/?topic=${encodeURIComponent(tag)}`}
              className="editorial-transition rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-[0.8125rem] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              #{tag}
            </Link>
          ))}
        </div>

        <div className="mt-10 border-t border-[var(--border-subtle)] pt-8">
          <FocusQuoteActions quote={quote} />
        </div>
      </article>

      {/* Kutipan Terkait */}
      {related.length > 0 ? (
        <section aria-label="Kutipan terkait" className="mt-14">
          <h2 className="mb-6 font-serif text-[1.5rem] font-medium text-[var(--text-primary)]">
            Kutipan Terkait
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            {related.map((item) => (
              <QuoteCard key={item.id} quote={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function QuoteDetailPage(props: PageProps<"/kutipan/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="editorial-container py-12" aria-busy="true">
          <div className="archival-skeleton h-96 w-full" />
        </div>
      }
    >
      <QuoteDetailContent params={props.params} />
    </Suspense>
  );
}
