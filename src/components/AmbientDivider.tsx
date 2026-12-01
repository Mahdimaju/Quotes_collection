import { ParallaxLayer } from "./ParallaxLayer";

interface AmbientDividerProps {
  label: string;
  monogram: string;
}

export function AmbientDivider({ label, monogram }: AmbientDividerProps) {
  return (
    <div
      aria-hidden="true"
      className="editorial-container relative overflow-hidden py-8 sm:py-10"
    >
      <div className="relative flex items-center justify-center">
        <div className="h-[1px] flex-1 bg-[var(--border-subtle)]" />
        <ParallaxLayer
          speed={0.15}
          maxShift={18}
          disableOnMobile
          className="relative px-5 text-center"
        >
          <span className="block font-serif text-[0.8125rem] italic tracking-[0.04em] text-[var(--text-muted)]">
            {monogram} · {label}
          </span>
        </ParallaxLayer>
        <div className="h-[1px] flex-1 bg-[var(--border-subtle)]" />
      </div>
    </div>
  );
}
