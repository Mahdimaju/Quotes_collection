"use client";

import { useEffect, useRef } from "react";

interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number;
  fadeOnScroll?: boolean;
  maxShift?: number;
  disableOnMobile?: boolean;
  className?: string;
}

export function ParallaxLayer({
  children,
  speed = 0.25,
  fadeOnScroll = false,
  maxShift = 48,
  disableOnMobile = false,
  className = "",
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      el.style.transform = "";
      el.style.opacity = "";
      return;
    }

    let frameId = 0;

    const update = () => {
      frameId = 0;
      const isMobile = window.innerWidth < 768;
      if (disableOnMobile && isMobile) {
        el.style.transform = "translate3d(0, 0, 0)";
        if (fadeOnScroll) el.style.opacity = "1";
        return;
      }

      const factor = isMobile ? speed * 0.5 : speed;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const elementCenter = rect.top + rect.height * 0.5;
      const delta = elementCenter - viewportCenter;
      const rawShift = Math.max(-maxShift, Math.min(maxShift, -delta * factor * 0.18));

      el.style.transform = `translate3d(0, ${rawShift.toFixed(2)}px, 0)`;

      if (fadeOnScroll) {
        const scrollY = window.scrollY;
        const opacity = Math.max(0.35, Math.min(1, 1 - scrollY / 380));
        el.style.opacity = opacity.toFixed(3);
      }
    };

    const schedule = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [speed, fadeOnScroll, maxShift, disableOnMobile]);

  return (
    <div
      ref={ref}
      data-parallax-layer=""
      className={className}
      style={{ willChange: "transform" }}
    >
      {children}
    </div>
  );
}
