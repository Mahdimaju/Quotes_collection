"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ERAS, TOPICS, type EnrichedQuote, type SourceType } from "@/lib/types";
import { SearchIcon } from "./Icons";
import { QuoteCard } from "./QuoteCard";

type SourceFilter = "all" | SourceType;

const SOURCE_TABS: Array<{ id: SourceFilter; label: string }> = [
  { id: "all", label: "Semua" },
  { id: "archive", label: "Filsuf & Ilmuwan" },
  { id: "community", label: "Suara Pengguna" },
];

interface HomeFeedProps {
  quotes: EnrichedQuote[];
  initialTopic?: string;
  initialEra?: string;
  initialQuery?: string;
  initialSource?: SourceFilter;
}

export function HomeFeed({
  quotes,
  initialTopic = "",
  initialEra = "",
  initialQuery = "",
  initialSource = "all",
}: HomeFeedProps) {
  const [source, setSource] = useState<SourceFilter>(initialSource);
  const [search, setSearch] = useState(initialQuery);
  const [topic, setTopic] = useState(initialTopic);
  const [era, setEra] = useState(initialEra);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((item) => {
      if (source !== "all" && item.sourceType !== source) return false;
      if (topic && !item.tags.some((t) => t.toLowerCase() === topic.toLowerCase())) {
        return false;
      }
      if (era && (item.era ?? "").toLowerCase() !== era.toLowerCase()) {
        return false;
      }
      if (q) {
        const hay = `${item.content} ${item.authorName} ${item.authorMeta} ${
          item.sourceReference ?? ""
        } ${item.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [quotes, source, search, topic, era]);

  const hasActiveFilters = Boolean(search.trim() || topic || era || source !== "all");
  const isCommunityEmpty =
    source === "community" &&
    !search.trim() &&
    !topic &&
    !era &&
    filteredQuotes.length === 0;

  function resetFilters() {
    setSource("all");
    setSearch("");
    setTopic("");
    setEra("");
  }

  function handleTabKeyDown(index: number, e: React.KeyboardEvent<HTMLButtonElement>) {
    let nextIndex = index;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % SOURCE_TABS.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + SOURCE_TABS.length) % SOURCE_TABS.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = SOURCE_TABS.length - 1;
    else return;

    e.preventDefault();
    const nextTab = SOURCE_TABS[nextIndex];
    setSource(nextTab.id);
    if (nextTab.id === "community") setEra("");
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section aria-label="Jelajah kutipan" className="editorial-container pb-10">
      {/* Baris 1: Tab Sumber bergaya underline */}
      <div className="border-b border-[var(--border-subtle)]">
        <div
          role="tablist"
          aria-label="Saring berdasarkan sumber kutipan"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:gap-6"
        >
          {SOURCE_TABS.map((tab, index) => {
            const active = source === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`source-tab-${tab.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls="quotes-feed-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  setSource(tab.id);
                  if (tab.id === "community") setEra("");
                }}
                onKeyDown={(e) => handleTabKeyDown(index, e)}
                className={`editorial-transition relative shrink-0 min-h-[44px] px-2 py-3 text-[0.9375rem] ${
                  active
                    ? "font-semibold text-[var(--text-primary)]"
                    : "font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--accent-primary)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Baris 2: Pencarian, Dropdown Era, dan Strip Topik */}
      <div className="mt-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="feed-search" className="sr-only">
              Cari kutipan, tokoh, atau topik
            </label>
            <SearchIcon
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="feed-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kutipan, tokoh, atau topik..."
              className="editorial-transition min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)]"
            />
          </div>

          <div className="sm:w-56">
            <label htmlFor="era-filter" className="sr-only">
              Saring berdasarkan era
            </label>
            <select
              id="era-filter"
              value={era}
              disabled={source === "community"}
              onChange={(e) => setEra(e.target.value)}
              className="editorial-transition min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[0.875rem] text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-55"
            >
              <option value="">Semua Era</option>
              {ERAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Strip Chip Topik */}
        <div
          role="group"
          aria-label="Saring berdasarkan topik"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
        >
          <button
            type="button"
            onClick={() => setTopic("")}
            aria-pressed={topic === ""}
            className={`editorial-transition min-h-[40px] shrink-0 rounded-[8px] border px-3.5 text-[0.8125rem] font-medium ${
              topic === ""
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-fg)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            }`}
          >
            Semua Topik
          </button>
          {TOPICS.map((item) => {
            const active = topic.toLowerCase() === item.toLowerCase();
            return (
              <button
                key={item}
                type="button"
                onClick={() => setTopic(active ? "" : item)}
                aria-pressed={active}
                className={`editorial-transition min-h-[40px] shrink-0 rounded-[8px] border px-3.5 text-[0.8125rem] font-medium ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-fg)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ringkasan Hasil */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-[0.8125rem] text-[var(--text-muted)]">
        <p aria-live="polite">
          Menampilkan <strong className="font-semibold text-[var(--text-primary)]">{filteredQuotes.length}</strong>{" "}
          kutipan
          {topic ? ` bertopik #${topic}` : ""}
          {era ? ` dari era ${era}` : ""}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="editorial-transition min-h-[36px] font-medium text-[var(--accent-primary)] underline-offset-4 hover:underline"
          >
            Reset Filter
          </button>
        ) : null}
      </div>

      {/* Panel Feed Kutipan */}
      <div
        id="quotes-feed-panel"
        role="tabpanel"
        aria-labelledby={`source-tab-${source}`}
        className="mt-5"
      >
        {filteredQuotes.length === 0 ? (
          <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-14 text-center">
            {isCommunityEmpty ? (
              <>
                <p className="font-serif text-[1.375rem] text-[var(--text-primary)]">
                  Ruang Suara Pengguna masih menunggu catatan pertama
                </p>
                <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-[var(--text-secondary)]">
                  Bagikan refleksi orisinal Anda agar pembaca lain dapat menelusuri gagasan
                  kontemporer berdampingan dengan arsip tokoh klasik.
                </p>
                <div className="mt-6 flex justify-center">
                  <Link
                    href="/tulis"
                    className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                  >
                    Tulis Kutipan Pertama
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="font-serif text-[1.375rem] text-[var(--text-primary)]">
                  Belum ada kutipan yang sesuai dengan saringan ini
                </p>
                <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-[var(--text-secondary)]">
                  Coba ubah kata kunci pencarian, pilih era lain, atau jadilah yang pertama
                  menulis refleksi tentang topik ini.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Reset Filter
                  </button>
                  <Link
                    href="/tulis"
                    className="editorial-transition inline-flex min-h-[44px] items-center rounded-[8px] bg-[var(--accent-primary)] px-5 text-[0.875rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                  >
                    Tulis Kutipan
                  </Link>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:gap-6">
            {filteredQuotes.map((quote) => (
              <QuoteCard
                key={quote.id}
                quote={quote}
                onTagClick={(clickedTag) =>
                  setTopic((prev) =>
                    prev.toLowerCase() === clickedTag.toLowerCase() ? "" : clickedTag
                  )
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
