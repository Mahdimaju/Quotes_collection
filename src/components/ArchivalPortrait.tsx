import type { Figure } from "@/lib/types";
import { ParallaxLayer } from "./ParallaxLayer";

interface ArchivalPortraitProps {
  figure: Figure;
  parallax?: boolean;
  size?: "sm" | "lg";
}

function getInitials(name: string): string {
  const parts = name
    .replace(/\b(bin|al-|da|R\.A\.)\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return name.slice(0, 2).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ArchivalPortrait({
  figure,
  parallax = false,
  size = "lg",
}: ArchivalPortraitProps) {
  const initials = getInitials(figure.name);

  const inner = (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#EFE6D5] text-[#3D2E1E] dark:bg-[#241E18] dark:text-[#E5D7C0] ${
        size === "lg" ? "p-6" : "p-4"
      }`}
    >
      <div className="paper-grain pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 border border-[#C6B597] dark:border-[#493E32]"
      />
      <span className="relative z-10 text-[0.6875rem] font-medium tracking-[0.08em] text-[#5E4B35] uppercase dark:text-[#BDAE96]">
        {figure.era}
      </span>
      <span
        aria-hidden="true"
        className={`relative z-10 font-serif font-medium tracking-[0.04em] ${
          size === "lg" ? "text-[4rem] leading-none" : "text-[2.25rem] leading-none"
        }`}
      >
        {initials}
      </span>
      <span className="relative z-10 text-[0.75rem] font-medium text-[#5E4B35] dark:text-[#BDAE96]">
        {figure.lifespan}
      </span>
    </div>
  );

  return (
    <div
      aria-label={`Pelat arsip ${figure.name}, ${figure.lifespan}`}
      className={`relative overflow-hidden rounded-[10px] border border-[var(--border-subtle)] ${
        size === "lg" ? "aspect-[4/5] w-full max-w-[260px]" : "aspect-square w-20 shrink-0"
      }`}
    >
      {parallax ? (
        <ParallaxLayer speed={0.35} maxShift={28} className="h-[116%] -mt-[8%] w-full">
          {inner}
        </ParallaxLayer>
      ) : (
        inner
      )}
    </div>
  );
}
