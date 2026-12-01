"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ERAS, type Figure } from "@/lib/types";
import { ArchivalPortrait } from "./ArchivalPortrait";
import { SearchIcon } from "./Icons";

interface FiguresDirectoryProps {
  figures: Array<Figure & { quoteCount: number }>;
}

export function FiguresDirectory({ figures }: FiguresDirectoryProps) {
  const [query, setQuery] = useState("");
  const [era, setEra] = useState("");
  const [field, setField] = useState("");

  const fields = useMemo(() => {
    const set = new Set<string>();
    figures.forEach((f) => {
      f.field.split("&").forEach((part) => {
        const clean = part.trim();
        if (clean) set.add(clean);
      });
    });
    return Array.from(set).sort();
  }, [figures]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return figures.filter((fig) => {
      if (era && fig.era !== era) return false;
      if (field && !fig.field.toLowerCase().includes(field.toLowerCase())) return false;
      if (q) {
        const hay = `${fig.name} ${fig.era} ${fig.field} ${fig.shortBio}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [figures, query, era, field]);

  const hasFilter = Boolean(query.trim() || era || field);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="relative">
          <label htmlFor="figure-search" className="sr-only">
            Cari nama filsuf atau ilmuwan
          </label>
          <SearchIcon
            size={17}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            id="figure-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama tokoh, bidang, atau kata kunci biografi..."
            className="editorial-transition min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 pr-4 pl-10 text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)]"
          />
        </div>

        <div>
          <label htmlFor="figure-era" className="sr-only">
            Saring era tokoh
          </label>
          <select
            id="figure-era"
            value={era}
            onChange={(e) => setEra(e.target.value)}
            className="editorial-transition min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[0.875rem] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            <option value="">Semua Era</option>
            {ERAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="figure-field" className="sr-only">
            Saring bidang keilmuan
          </label>
          <select
            id="figure-field"
            value={field}
            onChange={(e) => setField(e.target.value)}
            className="editorial-transition min-h-[44px] w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[0.875rem] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            <option value="">Semua Bidang</option>
            {fields.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-[0.8125rem] text-[var(--text-muted)]">
        <p aria-live="polite">
          Menampilkan <strong className="font-semibold text-[var(--text-primary)]">{filtered.length}</strong>{" "}
          tokoh dalam arsip
        </p>
        {hasFilter ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setEra("");
              setField("");
            }}
            className="editorial-transition font-medium text-[var(--accent-primary)] hover:underline"
          >
            Reset Filter
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center">
          <p className="font-serif text-[1.25rem] text-[var(--text-primary)]">
            Tidak ada tokoh yang cocok dengan saringan tersebut
          </p>
          <p className="mt-2 text-[0.875rem] text-[var(--text-secondary)]">
            Atur ulang filter era atau bidang untuk melihat seluruh direktori tokoh.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setEra("");
              setField("");
            }}
            className="editorial-transition mt-5 inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--border-strong)] px-5 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Tampilkan Semua Tokoh
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {filtered.map((fig) => (
            <Link
              key={fig.id}
              href={`/tokoh/${fig.slug}`}
              className="editorial-transition group flex items-start gap-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--border-card-hover)]"
            >
              <ArchivalPortrait figure={fig} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="editorial-transition font-serif text-[1.25rem] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {fig.name}
                  </h2>
                  <span className="text-[0.75rem] font-medium text-[var(--text-muted)]">
                    {fig.quoteCount} kutipan
                  </span>
                </div>
                <p className="mt-0.5 text-[0.8125rem] text-[var(--text-secondary)]">
                  {fig.field} · {fig.era} ({fig.lifespan})
                </p>
                <p className="mt-2.5 line-clamp-2 text-[0.875rem] leading-[1.55] text-[var(--text-secondary)]">
                  {fig.shortBio}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
