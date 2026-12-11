"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { DecibelScale } from "@/components/data-visualization/DecibelScale";
import { EnvironmentPanel } from "@/components/data-visualization/EnvironmentPanel";
import { WaveformReadout } from "@/components/waveform/WaveformReadout";
import { Statement } from "@/components/typography/Statement";
import { AsciiFallback } from "@/components/ascii-engine/AsciiFallback";
import { Hero } from "@/components/chapters/chapter-01/Hero";
import { ChapterTitle } from "@/components/typography/ChapterTitle";
import { Finale } from "@/components/chapters/chapter-04/Finale";
import { BodyMarkers } from "@/components/chapters/chapter-02/BodyMarkers";
import { ExploreOverlay } from "@/components/chapters/chapter-02/ExploreOverlay";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { STATEMENTS } from "@/data/chapter01";
import { NARRATIVE, STORY_LENGTH_VH } from "@/data/story";
import { SOUND_LEVELS } from "@/data/soundLevels";
import { UI, localeStore, t, type Locale } from "@/i18n";
import { collectNodes, startStory, type RenderMode } from "./controller";
import styles from "./Story.module.css";

/**
 * SILENCE — four chapters (The World of Sound, The Human Body, The Mind,
 * The Solution) on one scroll track and one particle engine.
 * React renders the static markup (once per language); the controller drives
 * everything that moves (WebGL, counters, fades, markers) imperatively from
 * the scroll progress. Switching language re-renders text only, never per frame.
 */
export function Story() {
  const [mode, setMode] = useState<RenderMode>("pending");
  const locale = useSyncExternalStore(localeStore.subscribe, localeStore.getSnapshot, localeStore.getServerSnapshot);
  const localeRef = useRef<Locale>("en");
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scroll = useScrollProgress(trackRef);

  // After the DOM shows the new language, let the controller rewrite its own text.
  useEffect(() => {
    localeRef.current = locale;
    document.documentElement.lang = locale;
    document.title = t(UI.documentTitle, locale);
  }, [locale]);

  useEffect(() => {
    if (!rootRef.current) return;
    return startStory(collectNodes(rootRef.current), () => scroll.current, setMode, () => localeRef.current);
  }, [scroll]);

  return (
    <main ref={rootRef} className={styles.chapter} data-mode={mode}>
      <canvas data-node="canvas" className={styles.canvas} aria-hidden="true" />
      {mode === "fallback" && <AsciiFallback />}

      <TopBar locale={locale} onLocale={localeStore.set} />

      {/* Chapter 01 — The World of Sound */}
      <Hero locale={locale} />
      {STATEMENTS.map((s, i) => (
        <Statement
          key={s.id}
          data={s}
          locale={locale}
          footnote={i === STATEMENTS.length - 1 ? t(UI.endOfChapter, locale) : undefined}
        />
      ))}
      <DecibelScale locale={locale} />

      {/* Chapters 02 (The Human Body), 03 (The Mind), 04 (The Solution) — same order as STORY_N_STATEMENTS */}
      {NARRATIVE.map((ch) => (
        <div key={ch.n} className={styles.chapterGroup}>
          <ChapterTitle data={ch.title} locale={locale} />
          {ch.statements.map((s, i) => (
            <Statement
              key={s.id}
              node="nStatement"
              level={3}
              data={s}
              locale={locale}
              footnote={i === ch.statements.length - 1 && ch.endNote.length ? ch.endNote.map((l) => t(l, locale)).join("\n") : undefined}
            />
          ))}
        </div>
      ))}
      <BodyMarkers locale={locale} />
      <ExploreOverlay locale={locale} />
      <Finale locale={locale} />

      <div className={styles.hud}>
        <WaveformReadout total={SOUND_LEVELS.filter((l) => l.implemented).length} locale={locale} />
        <EnvironmentPanel />
      </div>

      <div ref={trackRef} data-node="track" className={styles.track} style={{ height: `${STORY_LENGTH_VH}vh` }} aria-hidden="true" />
    </main>
  );
}
