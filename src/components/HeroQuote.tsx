"use client";

import Link from "next/link";
import { useState } from "react";
import type { EnrichedQuote } from "@/lib/types";
import { ExportCardModal } from "./ExportCardModal";
import { ParallaxLayer } from "./ParallaxLayer";
import { ShareImageIcon } from "./Icons";

interface HeroQuoteProps {
  quote: EnrichedQuote;
  dateLabel: string;
}

export function HeroQuote({ quote, dateLabel }: HeroQuoteProps) {
  const [exportOpen, setExportOpen] = useState(false);

  return (
    <>
      <section
        aria-label="Kutipan Hari Ini"
        className="editorial-container pt-6 sm:pt-10"
      >
        <div className="relative overflow-hidden border-y border-[var(--border-subtle)] py-14 text-center sm:py-20 lg:py-24">
          {/* Lapisan Latar Parallax (0.25x): Tekstur grain kertas + ornamen tanda petik raksasa */}
          <ParallaxLayer
            speed={0.25}
            maxShift={42}
            className="pointer-events-none absolute inset-0"
          >
            <div className="paper-grain absolute inset-0" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -top-10 left-1/2 -translate-x-1/2 select-none font-serif text-[14rem] leading-none text-[var(--border-subtle)] opacity-80 sm:text-[18rem]"
            >
              &ldquo;
            </span>
          </ParallaxLayer>

          {/* Lapisan Tengah Parallax (0.85x feel via subtle shift + fade): Tanggal & tajuk */}
          <ParallaxLayer
            speed={0.18}
            fadeOnScroll
            maxShift={24}
            className="relative z-10 mb-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.75rem] font-medium tracking-[0.06em] text-[var(--text-muted)] uppercase"
          >
            <span>Kutipan Hari Ini</span>
            <span aria-hidden="true" className="text-[var(--border-strong)]">
              /
            </span>
            <time>{dateLabel}</time>
          </ParallaxLayer>

          {/* Lapisan Utama (1.0x): Teks kutipan fokus */}
          <div className="relative z-10 mx-auto max-w-[62ch] px-2">
            <h1 className="font-serif text-[1.75rem] leading-[1.35] font-normal tracking-[-0.01em] text-[var(--text-primary)] sm:text-[2.25rem] lg:text-[2.5rem]">
              &ldquo;{quote.content}&rdquo;
            </h1>

            <div className="mt-7 flex flex-col items-center">
              <div
                aria-hidden="true"
                className="mb-3 h-[1px] w-8 bg-[var(--accent-primary)]"
              />
              <Link
                href={quote.authorHref}
                className="editorial-transition text-[0.9375rem] font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
              >
                {quote.authorName}
              </Link>
              <p className="mt-0.5 text-[0.875rem] text-[var(--text-secondary)]">
                {quote.authorMeta}
                {quote.sourceReference ? (
                  <>
                    {" "}
                    ·{" "}
                    <span className="font-serif italic">{quote.sourceReference}</span>
                  </>
                ) : null}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/kutipan/${quote.id}`}
                className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Baca Mode Fokus
              </Link>
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="editorial-transition inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
              >
                <ShareImageIcon size={16} />
                <span>Ekspor Kartu PNG</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <ExportCardModal
        quote={quote}
        open={exportOpen}
        onClose={() => setExportOpen(false)}
      />
    </>
  );
}
