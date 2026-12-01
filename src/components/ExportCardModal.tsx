"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EnrichedQuote } from "@/lib/types";
import { CheckIcon, CloseIcon, CopyIcon, DownloadIcon } from "./Icons";
import { useToast } from "./ToastProvider";

type AspectRatioKey = "1:1" | "4:5" | "9:16";
type CardThemeKey = "paper" | "night" | "sepia";

const RATIOS: Record<
  AspectRatioKey,
  { label: string; width: number; height: number; desc: string }
> = {
  "1:1": { label: "1:1", desc: "Feed", width: 1080, height: 1080 },
  "4:5": { label: "4:5", desc: "Portrait", width: 1080, height: 1350 },
  "9:16": { label: "9:16", desc: "Story", width: 1080, height: 1920 },
};

const CARD_THEMES: Record<
  CardThemeKey,
  {
    label: string;
    bg: string;
    frame: string;
    text: string;
    secondary: string;
    accent: string;
    badgeBg: string;
    badgeText: string;
    quoteMark: string;
  }
> = {
  paper: {
    label: "Kertas Klasik",
    bg: "#F9F7F2",
    frame: "#E4DDD0",
    text: "#1C1917",
    secondary: "#57534E",
    accent: "#8C3B2B",
    badgeBg: "#EBF2EE",
    badgeText: "#2C4A3E",
    quoteMark: "#D1C7B7",
  },
  night: {
    label: "Malam Tenang",
    bg: "#141210",
    frame: "#2E2924",
    text: "#F2EFE9",
    secondary: "#B5AFA9",
    accent: "#D47A6A",
    badgeBg: "#1B2B24",
    badgeText: "#86BFA8",
    quoteMark: "#443C35",
  },
  sepia: {
    label: "Tinta Sepia",
    bg: "#EFE6D5",
    frame: "#D2C2A6",
    text: "#3D2E1E",
    secondary: "#5E4B35",
    accent: "#8C3B2B",
    badgeBg: "#E4D7BE",
    badgeText: "#5B4124",
    quoteMark: "#C3B091",
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface ExportCardModalProps {
  quote: EnrichedQuote;
  open: boolean;
  onClose: () => void;
}

export function ExportCardModal({ quote, open, onClose }: ExportCardModalProps) {
  const [ratio, setRatio] = useState<AspectRatioKey>("1:1");
  const [themeKey, setThemeKey] = useState<CardThemeKey>("paper");
  const [copiedImg, setCopiedImg] = useState(false);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const { showToast } = useToast();

  const drawCard = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      await document.fonts.ready;
    }

    const { width, height } = RATIOS[ratio];
    const palette = CARD_THEMES[themeKey];
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, width, height);

    // Archival inner border frame
    const inset = 56;
    ctx.strokeStyle = palette.frame;
    ctx.lineWidth = 2;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

    const padX = 112;
    const contentWidth = width - padX * 2;
    const isStory = ratio === "9:16";

    // Source badge top-right
    const badgeLabel =
      quote.sourceType === "archive" ? "ARSIP TOKOH" : "SUARA PENGGUNA";
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    const badgeMetrics = ctx.measureText(badgeLabel);
    const badgeW = badgeMetrics.width + 36;
    const badgeH = 44;
    const badgeX = width - padX - badgeW;
    const badgeY = isStory ? 180 : 120;

    ctx.fillStyle =
      quote.sourceType === "archive"
        ? palette.badgeBg
        : themeKey === "night"
          ? "#2E2416"
          : "#F7EFE2";
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 6);
    ctx.fill();

    ctx.fillStyle =
      quote.sourceType === "archive"
        ? palette.badgeText
        : themeKey === "night"
          ? "#E2B36B"
          : "#7D521B";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, badgeX + 18, badgeY + badgeH / 2 + 1);

    // Decorative opening quote mark
    ctx.fillStyle = palette.quoteMark;
    ctx.font = '400 132px "Newsreader", Georgia, serif';
    ctx.textBaseline = "top";
    const quoteTopAnchor = isStory ? 390 : ratio === "4:5" ? 260 : 210;
    ctx.fillText("\u201C", padX - 8, quoteTopAnchor - 92);

    // Adaptive quote font sizing based on quote length
    const len = quote.content.length;
    const fontSize =
      len > 260 ? 40 : len > 170 ? 48 : len > 95 ? 56 : 64;
    const lineHeight = Math.round(fontSize * 1.48);

    ctx.fillStyle = palette.text;
    ctx.font = `400 ${fontSize}px "Newsreader", Georgia, serif`;
    const lines = wrapCanvasText(ctx, quote.content, contentWidth);

    const textBlockHeight = lines.length * lineHeight;
    const centerAreaTop = isStory ? 440 : ratio === "4:5" ? 310 : 250;
    const centerAreaBottom = height - (isStory ? 430 : 300);
    const startY = Math.max(
      centerAreaTop,
      centerAreaTop + (centerAreaBottom - centerAreaTop - textBlockHeight) * 0.4
    );

    lines.forEach((line, idx) => {
      ctx.fillText(line, padX, startY + idx * lineHeight);
    });

    // Attribution rule & author
    const attrY = Math.min(
      height - (isStory ? 340 : 240),
      startY + textBlockHeight + 58
    );

    ctx.fillStyle = palette.accent;
    ctx.fillRect(padX, attrY, 56, 3);

    ctx.fillStyle = palette.text;
    ctx.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(quote.authorName, padX, attrY + 28);

    ctx.fillStyle = palette.secondary;
    ctx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
    const metaLine = quote.sourceReference
      ? `${quote.authorMeta}  |  ${quote.sourceReference}`
      : quote.authorMeta;
    const wrappedMeta = wrapCanvasText(ctx, metaLine, contentWidth);
    wrappedMeta.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, padX, attrY + 72 + idx * 34);
    });

    // Subtle Loka Hikmah watermark at bottom
    const footerY = height - (isStory ? 132 : 112);
    ctx.strokeStyle = palette.frame;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, footerY - 24);
    ctx.lineTo(width - padX, footerY - 24);
    ctx.stroke();

    ctx.fillStyle = palette.secondary;
    ctx.font = '600 26px "Newsreader", Georgia, serif';
    ctx.fillText("Loka Hikmah", padX, footerY);

    ctx.font = '400 20px "Plus Jakarta Sans", system-ui, sans-serif';
    const tagline = "Arsip Kutipan & Ruang Suara";
    const tw = ctx.measureText(tagline).width;
    ctx.fillText(tagline, width - padX - tw, footerY + 4);
  }, [quote, ratio, themeKey]);

  useEffect(() => {
    if (!open) return;
    drawCard();
  }, [open, drawCard]);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialogEl = dialogRef.current;
    const focusables = dialogEl?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const nodes = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      openerRef.current?.focus();
    };
  }, [open, onClose]);

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    try {
      await drawCard();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) throw new Error("Gagal merender gambar.");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const safeName = quote.authorName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      link.download = `loka-hikmah-${safeName || "kutipan"}-${ratio.replace(":", "x")}.png`;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("Kartu kutipan PNG berhasil diunduh");
    } catch {
      showToast("Gagal mengunduh gambar. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const handleCopyImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true);
    try {
      await drawCard();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) throw new Error("Gagal membuat PNG.");
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof ClipboardItem !== "undefined"
      ) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopiedImg(true);
        showToast("Gambar kartu disalin ke papan klip");
        setTimeout(() => setCopiedImg(false), 1800);
      } else {
        showToast("Browser tidak mendukung salin gambar langsung. Gunakan Unduh PNG.");
      }
    } catch {
      showToast("Gagal menyalin gambar ke papan klip. Gunakan Unduh PNG.");
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-heading"
        className="modal-transition max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[0_20px_56px_rgba(20,18,16,0.28)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div>
            <h2
              id="export-modal-heading"
              className="font-serif text-[1.25rem] font-medium text-[var(--text-primary)]"
            >
              Ekspor Kartu Kutipan (PNG)
            </h2>
            <p className="text-[0.8125rem] text-[var(--text-secondary)]">
              Pilih rasio dan tema kertas sebelum mengunduh atau menyalin gambar.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal ekspor gambar"
            className="editorial-transition flex h-11 w-11 items-center justify-center rounded-[8px] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-[1.2fr_1fr]">
          {/* Kanvas Pratinjau */}
          <div className="flex items-center justify-center rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 sm:p-6">
            <canvas
              ref={canvasRef}
              aria-label={`Pratinjau kartu kutipan ${quote.authorName}`}
              className="max-h-[430px] w-auto max-w-full rounded-[6px] border border-[var(--border-subtle)] shadow-[0_6px_24px_rgba(20,18,16,0.12)]"
            />
          </div>

          {/* Panel Kontrol */}
          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <fieldset>
                <legend className="mb-2.5 text-[0.75rem] font-semibold tracking-[0.04em] text-[var(--text-muted)] uppercase">
                  Rasio Kartu
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(RATIOS) as AspectRatioKey[]).map((key) => {
                    const active = ratio === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setRatio(key)}
                        aria-pressed={active}
                        className={`editorial-transition flex min-h-[52px] flex-col items-center justify-center rounded-[8px] border px-3 py-2 text-center ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span className="text-[0.875rem]">{RATIOS[key].label}</span>
                        <span className="text-[0.75rem] text-[var(--text-muted)]">
                          {RATIOS[key].desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2.5 text-[0.75rem] font-semibold tracking-[0.04em] text-[var(--text-muted)] uppercase">
                  Tema Kertas
                </legend>
                <div className="space-y-2">
                  {(Object.keys(CARD_THEMES) as CardThemeKey[]).map((key) => {
                    const item = CARD_THEMES[key];
                    const active = themeKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setThemeKey(key)}
                        aria-pressed={active}
                        className={`editorial-transition flex min-h-[48px] w-full items-center justify-between rounded-[8px] border px-3.5 py-2.5 text-left ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--bg-subtle)] font-semibold text-[var(--text-primary)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <span className="flex items-center gap-3 text-[0.875rem]">
                          <span
                            aria-hidden="true"
                            className="h-5 w-5 rounded-[4px] border border-[var(--border-strong)]"
                            style={{ backgroundColor: item.bg }}
                          />
                          <span>{item.label}</span>
                        </span>
                        {active ? (
                          <span className="text-[0.75rem] text-[var(--accent-primary)]">
                            Dipilih
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                disabled={busy}
                onClick={handleDownload}
                className="editorial-transition flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-[var(--accent-primary)] px-4 text-[0.9375rem] font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
              >
                <DownloadIcon size={17} />
                <span>{busy ? "Menyiapkan PNG..." : "Unduh PNG"}</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={handleCopyImage}
                className="editorial-transition flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[0.875rem] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-60"
              >
                {copiedImg ? (
                  <CheckIcon size={17} className="text-[var(--success-text)]" />
                ) : (
                  <CopyIcon size={17} />
                )}
                <span>
                  {copiedImg ? "Disalin ke Papan Klip" : "Salin Gambar ke Clipboard"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
