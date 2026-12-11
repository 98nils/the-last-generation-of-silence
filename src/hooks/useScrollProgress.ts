"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Raw scroll progress (0..1) of a tall track element, measured by ScrollTrigger
 * (robust to resize / font loading / mobile URL-bar changes).
 * Returned as a mutable ref: reading it never triggers a React render.
 * Smoothing is done by the consumer's render loop.
 */
export function useScrollProgress(trackRef: RefObject<HTMLElement | null>) {
  const progress = useRef(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        progress.current = self.progress;
      },
      onRefresh: (self) => {
        progress.current = self.progress;
      },
    });
    progress.current = st.progress;
    return () => st.kill();
  }, [trackRef]);

  return progress;
}
