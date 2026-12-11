/**
 * Story runtime (Chapters 01 → 04): owns the WebGL stage, the render
 * loop and every per-frame DOM write. Framework-free on purpose — React only
 * mounts the markup and hands the nodes over, so scrolling never causes a
 * re-render.
 *
 * Chapter 02 adds an optional exploration layer on top of the scroll: on the
 * body figure, markers project from 3D anchors; selecting one eases the camera
 * to that system, highlights it, dims the rest and opens an overlay. Scrolling
 * or "Back to the body" releases it. The narrative never depends on it.
 */
import { SilenceStage } from "@/scenes/SilenceStage";
import { sampleTimeline } from "@/scenes/transitions/timeline";
import {
  CHAPTER_ENTRY,
  FINALE_WINDOW,
  SECTION_NAMES_BY_CHAPTER,
  STORY_CH1_STATEMENTS,
  STORY_ENVIRONMENTS,
  STORY_HERO_WINDOW,
  STORY_KEYFRAMES,
  STORY_LEVEL_AT,
  STORY_MARKERS,
  STORY_MARKER_STAGES,
  STORY_N_STATEMENTS,
  STORY_STEPS,
  STORY_TITLES,
  chAt,
  ch2At,
  chapterAt,
} from "@/data/story";
import { CH2 } from "@/data/chapter02";
import type { Evidence } from "@/data/narrative";
import { SOUND_LEVELS, SOURCES, type SoundLevel, type SourceId } from "@/data/soundLevels";
import { SYSTEM_RANGE } from "@/scenes/anatomy/regions";
import { getRenderBudget, hasWebGL, prefersReducedMotion } from "@/utils/device";
import { clamp, damp, lerp, smoothstep, windowRamp } from "@/utils/math";
import { paletteAt, regimeAt, toCss } from "@/data/palette";
import { emptyStageState, type Vec3 } from "@/types";
import { UI, t, type Locale } from "@/i18n";

export interface StoryNodes {
  canvas: HTMLCanvasElement | null;
  track: HTMLElement | null;
  hero: HTMLElement | null;
  progress: HTMLElement | null;
  scale: HTMLElement | null;
  statements: HTMLElement[];
  titles: HTMLElement[];
  nStatements: HTMLElement[];
  finale: HTMLElement[];
  waveTotal: HTMLElement | null;
  chapterLinks: HTMLButtonElement[];
  levelLinks: HTMLButtonElement[];
  waveSlot: HTMLElement | null;
  waveValue: HTMLElement | null;
  waveLabel: HTMLElement | null;
  waveIndex: HTMLElement | null;
  regime: HTMLElement | null;
  panelRoot: HTMLElement | null;
  panelHeading: HTMLElement | null;
  panelBody: HTMLElement | null;
  panelMeta: HTMLElement | null;
  markers: HTMLButtonElement[];
  explore: HTMLElement | null;
  exploreIndex: HTMLElement | null;
  exploreHeading: HTMLElement | null;
  exploreBody: HTMLElement | null;
  exploreMeta: HTMLElement | null;
  exploreBack: HTMLButtonElement | null;
  exploreRead: HTMLButtonElement | null;
}

/** Components mark their dynamic nodes with `data-node="…"`; collect them once. */
export function collectNodes(root: HTMLElement): StoryNodes {
  const q = <T extends HTMLElement = HTMLElement>(name: string) => root.querySelector<T>(`[data-node="${name}"]`);
  const all = <T extends HTMLElement = HTMLElement>(name: string) => Array.from(root.querySelectorAll<T>(`[data-node="${name}"]`));
  return {
    canvas: q<HTMLCanvasElement>("canvas"),
    track: q("track"),
    hero: q("hero"),
    progress: q("progress"),
    scale: q("scale"),
    statements: all("statement"),
    titles: all("chTitle"),
    nStatements: all("nStatement"),
    finale: all("finale"),
    waveTotal: q("waveTotal"),
    chapterLinks: all<HTMLButtonElement>("chapterLink"),
    levelLinks: all<HTMLButtonElement>("levelLink"),
    waveSlot: q("waveSlot"),
    waveValue: q("waveValue"),
    waveLabel: q("waveLabel"),
    waveIndex: q("waveIndex"),
    regime: q("regime"),
    panelRoot: q("panelRoot"),
    panelHeading: q("panelHeading"),
    panelBody: q("panelBody"),
    panelMeta: q("panelMeta"),
    markers: all<HTMLButtonElement>("marker"),
    explore: q("explore"),
    exploreIndex: q("exploreIndex"),
    exploreHeading: q("exploreHeading"),
    exploreBody: q("exploreBody"),
    exploreMeta: q("exploreMeta"),
    exploreBack: q<HTMLButtonElement>("exploreBack"),
    exploreRead: q<HTMLButtonElement>("exploreRead"),
  };
}

/** Union of an element's descendant boxes (labels hang outside the scale's own box). */
function instrumentRect(el: HTMLElement | null) {
  if (!el) return null;
  const r = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (const child of [el, ...Array.from(el.querySelectorAll<HTMLElement>("*"))]) {
    const b = child.getBoundingClientRect();
    if (b.width === 0 && b.height === 0) continue;
    r.left = Math.min(r.left, b.left);
    r.top = Math.min(r.top, b.top);
    r.right = Math.max(r.right, b.right);
    r.bottom = Math.max(r.bottom, b.bottom);
  }
  return Number.isFinite(r.left) ? r : null;
}

export type RenderMode = "pending" | "webgl" | "fallback";

const IMPLEMENTED = SOUND_LEVELS.filter((l) => l.implemented);

export function activeLevel(dB: number): SoundLevel {
  let best = IMPLEMENTED[0];
  for (const l of IMPLEMENTED) if (Math.abs(l.dB - dB) < Math.abs(best.dB - dB)) best = l;
  return best;
}

/** Active panel step of a narrative chapter at progress p. */
export function activeStep(p: number, chapter = 2): number {
  const steps = STORY_STEPS[chapter] ?? [];
  let i = 0;
  while (i < steps.length - 1 && p >= steps[i + 1].at) i++;
  return i;
}

const EVIDENCE: Record<Evidence, keyof typeof UI> = {
  established: "evidenceEstablished",
  association: "evidenceAssociation",
  emerging: "evidenceEmerging",
};

const two = (n: number) => String(n).padStart(2, "0");

export function startStory(
  nodes: StoryNodes,
  getScroll: () => number,
  onMode: (mode: RenderMode) => void,
  getLocale: () => Locale = () => "en",
): () => void {
  let disposed = false;
  let raf = 0;
  let stage: SilenceStage | null = null;
  let swapTimer: ReturnType<typeof setTimeout> | undefined;
  const cleanups: Array<() => void> = [];
  const reduced = prefersReducedMotion();
  const webgl = hasWebGL();
  const html = document.documentElement;
  queueMicrotask(() => !disposed && onMode(webgl ? "webgl" : "fallback"));

  let locale = getLocale();
  /** Re-measures DOM-dependent stage inputs; replaced once the stage exists. */
  let layout = () => {};
  const fr = (s: string) => (locale === "fr" ? s.replace(" :", " :") : s.replace(" :", ":"));
  const srcList = (ids: SourceId[]) => ids.map((s) => t(SOURCES[s].short, locale)).join(", ");

  // ── Bottom-right panel + readout label (swapped, never per frame) ───────
  let shownKey = "";
  const swapPanel = (key: string, write: () => void, immediate = false) => {
    if (key === shownKey) return;
    shownKey = key;
    const run = () => {
      write();
      nodes.panelRoot?.setAttribute("data-state", "in");
    };
    clearTimeout(swapTimer);
    if (immediate || reduced) return run();
    nodes.panelRoot?.setAttribute("data-state", "out");
    swapTimer = setTimeout(run, 260);
  };

  const showLevel = (level: SoundLevel, immediate = false) =>
    swapPanel(
      `L${level.dB}`,
      () => {
        if (nodes.panelHeading) nodes.panelHeading.textContent = `${level.dB} dB — ${t(level.title, locale).toUpperCase()}`;
        if (nodes.panelBody) nodes.panelBody.textContent = t(level.body, locale);
        if (nodes.panelMeta) nodes.panelMeta.textContent = fr(`${t(UI.typicalRange, locale)} ≈ ${level.range[0]}–${level.range[1]} dB(A) · ${t(UI.src, locale)} : ${srcList(level.sources)}`);
        if (nodes.waveLabel) nodes.waveLabel.textContent = t(level.label, locale);
        if (nodes.waveIndex) nodes.waveIndex.textContent = two(SOUND_LEVELS.indexOf(level) + 1);
      },
      immediate,
    );

  const showStep = (ch: number, i: number, immediate = false) =>
    swapPanel(
      `C${ch}S${i}`,
      () => {
        const s = STORY_STEPS[ch][i];
        if (nodes.panelHeading) nodes.panelHeading.textContent = `${t(s.label, locale).toUpperCase()} — ${t(s.heading, locale).toUpperCase()}`;
        if (nodes.panelBody) nodes.panelBody.textContent = t(s.body, locale);
        if (nodes.panelMeta) {
          const parts: string[] = [];
          if (s.evidence) parts.push(t(UI[EVIDENCE[s.evidence]], locale));
          if (s.sources?.length) parts.push(fr(`${t(UI.src, locale)} : ${srcList(s.sources)}`));
          nodes.panelMeta.textContent = parts.join(" · ");
        }
        if (nodes.waveValue) nodes.waveValue.textContent = two(s.section);
        if (nodes.waveLabel) nodes.waveLabel.textContent = t(SECTION_NAMES_BY_CHAPTER[ch][s.section], locale);
        if (nodes.waveIndex) nodes.waveIndex.textContent = two(i + 1);
      },
      immediate,
    );

  // ── Colour follows the tone (palette.ts) ────────────────────────────────
  const rootStyle = html.style;
  const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const palette = paletteAt(10);
  let paletteTone = -999;
  let paletteInk = -1;
  let shownChip = "";
  const writePalette = (tone: number, ink: number, chapter: number) => {
    if (Math.abs(tone - paletteTone) >= 0.02 || Math.abs(ink - paletteInk) >= 0.002) {
      paletteTone = tone;
      paletteInk = ink;
      paletteAt(tone, palette, ink);
      const bg = toCss(palette.light);
      rootStyle.setProperty("--bg", bg);
      rootStyle.setProperty("--accent", toCss(palette.dark));
      rootStyle.setProperty("--accent-soft", toCss(palette.soft));
      themeMeta?.setAttribute("content", bg);
      stage?.setPalette(palette.light, palette.dark, palette.soft);
    }
    // Chapter 01: the chip names the regime. Chapters 02–04: the chapter.
    const chip = chapter === 1 ? t(regimeAt(tone).name, locale) : `Ch. 0${chapter}`;
    if (chip !== shownChip && nodes.regime) {
      shownChip = chip;
      nodes.regime.textContent = chip;
    }
  };

  // ── Exploration (Chapter 02 markers) ────────────────────────────────────
  let exploring = -1; // marker index, or -1
  let exploreAmt = 0;
  let exploreScroll = 0;
  let lastExplored = 0;
  let hover = -1;
  let hoverAmt = 0;
  let markerVis = 0;
  const camPos: Vec3 = [0, 0, 0];
  const camTarget: Vec3 = [0, 0, 0];

  const fillExplore = (i: number) => {
    const m = STORY_MARKERS[i];
    if (nodes.exploreIndex) nodes.exploreIndex.textContent = `${m.index} — ${t(m.label, locale)}`;
    if (nodes.exploreHeading) nodes.exploreHeading.textContent = t(m.heading, locale);
    if (nodes.exploreBody) nodes.exploreBody.textContent = t(m.body, locale);
    if (nodes.exploreMeta) nodes.exploreMeta.textContent = fr(`${t(UI.src, locale)} : ${srcList(m.sources)}`);
  };
  const openExplore = (i: number) => {
    exploring = i;
    lastExplored = i;
    exploreScroll = getScroll();
    fillExplore(i);
    nodes.explore?.setAttribute("aria-hidden", "false");
    nodes.markers.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    // move keyboard focus into the overlay once it is on screen
    setTimeout(() => exploring === i && nodes.exploreBack?.focus({ preventScroll: true }), reduced ? 0 : 450);
  };
  const closeExplore = (refocus = true) => {
    if (exploring < 0) return;
    exploring = -1;
    nodes.explore?.setAttribute("aria-hidden", "true");
    nodes.markers.forEach((b) => b.setAttribute("aria-pressed", "false"));
    if (refocus) nodes.markers[lastExplored]?.focus({ preventScroll: true });
  };
  const scrollToProgress = (p: number) => {
    const track = nodes.track;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const range = Math.max(1, track.offsetHeight - window.innerHeight);
    window.scrollTo({ top: top + clamp(p) * range, behavior: reduced ? "auto" : "smooth" });
  };

  nodes.markers.forEach((btn, i) => {
    const onClick = () => (exploring === i ? closeExplore() : openExplore(i));
    const onEnter = () => (hover = i);
    const onLeave = () => hover === i && (hover = -1);
    btn.addEventListener("click", onClick);
    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("focus", onEnter);
    btn.addEventListener("blur", onLeave);
    cleanups.push(() => {
      btn.removeEventListener("click", onClick);
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("focus", onEnter);
      btn.removeEventListener("blur", onLeave);
    });
  });
  const onBack = () => closeExplore();
  const onRead = () => {
    const m = STORY_MARKERS[lastExplored];
    closeExplore(false);
    scrollToProgress(m.sectionAt);
  };
  const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeExplore();
  nodes.exploreBack?.addEventListener("click", onBack);
  nodes.exploreRead?.addEventListener("click", onRead);
  window.addEventListener("keydown", onKey);
  cleanups.push(() => {
    nodes.exploreBack?.removeEventListener("click", onBack);
    nodes.exploreRead?.removeEventListener("click", onRead);
    window.removeEventListener("keydown", onKey);
  });

  // ── Navigation: chapter index, revisit links, interactive dB scale ──────
  const navTargets: Array<[HTMLButtonElement, () => number]> = [
    ...nodes.chapterLinks.map((b): [HTMLButtonElement, () => number] => [b, () => CHAPTER_ENTRY[Number(b.dataset.chapter)] ?? 0]),
    ...nodes.levelLinks.map((b): [HTMLButtonElement, () => number] => [b, () => STORY_LEVEL_AT[Number(b.dataset.db)] ?? 0]),
  ];
  for (const [btn, target] of navTargets) {
    const onNav = () => {
      closeExplore(false);
      scrollToProgress(target());
    };
    btn.addEventListener("click", onNav);
    cleanups.push(() => btn.removeEventListener("click", onNav));
  }

  // ── Per-frame DOM writes ────────────────────────────────────────────────
  let shownDb = -1;
  let chapter = 0;
  const fade = (el: HTMLElement | null, prog: number, w: [number, number, number, number], gain = 1): number => {
    if (!el) return 0;
    const o = windowRamp(prog, ...w) * gain;
    const dir = prog < w[1] ? 1 : -1;
    el.style.opacity = o.toFixed(3);
    el.style.transform = reduced ? "" : `translate3d(0, ${((1 - o) * 24 * dir).toFixed(1)}px, 0)`;
    el.style.visibility = o < 0.01 ? "hidden" : "visible";
    return o;
  };
  const pt = { x: 0, y: 0 };

  const writeDom = (prog: number) => {
    const s = state;
    const nextChapter = chapterAt(prog);
    if (nextChapter !== chapter) {
      chapter = nextChapter;
      html.dataset.chapter = String(chapter);
      shownKey = "";
      shownDb = -1;
      if (chapter !== 2) closeExplore(false);
      if (nodes.waveTotal) nodes.waveTotal.textContent = two(chapter === 1 ? IMPLEMENTED.length : STORY_STEPS[chapter].length);
      nodes.chapterLinks.forEach((b) => (Number(b.dataset.chapter) === chapter ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
      layout();
    }
    writePalette(s.tone, s.ink, chapter);
    if (nodes.progress) nodes.progress.style.transform = `scaleX(${prog.toFixed(4)})`;

    if (chapter === 1) {
      const db = Math.round(s.dB);
      if (db !== shownDb) {
        shownDb = db;
        if (nodes.waveValue) nodes.waveValue.textContent = String(db);
      }
      nodes.scale?.style.setProperty("--db", s.dB.toFixed(2));
      showLevel(activeLevel(s.dB));
    } else {
      showStep(chapter, activeStep(prog, chapter));
    }

    // Text blocks: the most visible one also veils the particles behind it.
    let veilEl: HTMLElement | null = null;
    let veilO = 0;
    const track = (el: HTMLElement | null, o: number) => {
      if (el && o > veilO) {
        veilO = o;
        veilEl = el;
      }
    };
    const textGain = 1 - exploreAmt;
    track(nodes.hero, fade(nodes.hero, prog, STORY_HERO_WINDOW));
    STORY_CH1_STATEMENTS.forEach((st, i) => track(nodes.statements[i] ?? null, fade(nodes.statements[i] ?? null, prog, st.window)));
    STORY_TITLES.forEach((ti, i) => track(nodes.titles[i] ?? null, fade(nodes.titles[i] ?? null, prog, ti.window)));
    STORY_N_STATEMENTS.forEach((st, i) => track(nodes.nStatements[i] ?? null, fade(nodes.nStatements[i] ?? null, prog, st.window, textGain)));
    nodes.finale.forEach((el) => track(el, fade(el, prog, FINALE_WINDOW)));
    // the final screen takes the panel's place: hide the step panel under it
    const inFinale = prog >= FINALE_WINDOW[0];
    if (inFinale !== (html.dataset.finale === "1")) {
      if (inFinale) html.dataset.finale = "1";
      else delete html.dataset.finale;
    }

    // Exploration overlay
    if (nodes.explore) {
      nodes.explore.style.opacity = exploreAmt.toFixed(3);
      nodes.explore.style.visibility = exploreAmt < 0.01 ? "hidden" : "visible";
      nodes.explore.style.transform = reduced ? "" : `translate3d(0, ${((1 - exploreAmt) * 16).toFixed(1)}px, 0)`;
      track(nodes.explore, exploreAmt);
    }
    // narrow screens: text spans the full width, so the veil must stay gentle
    const veilMax = window.innerWidth < 700 ? 0.45 : 0.82;
    stage?.setVeil(veilEl ? (veilEl as HTMLElement).getBoundingClientRect() : null, veilO * veilMax);

    // Markers follow their 3D anchors on the body figure
    // narrow screens: text spans the width, so markers wait for it to clear
    const vis = markerVis * (1 - exploreAmt) * (window.innerWidth < 700 ? 1 - veilO : 1);
    nodes.markers.forEach((btn, i) => {
      const m = STORY_MARKERS[i];
      const onScreen = stage ? stage.projectAnchor(m.anchor, s.stage, pt) : false;
      const o = onScreen ? vis : 0;
      btn.style.opacity = o.toFixed(3);
      btn.style.visibility = o < 0.02 ? "hidden" : "visible";
      btn.style.pointerEvents = o > 0.5 ? "auto" : "none";
      btn.tabIndex = o > 0.5 ? 0 : -1;
      if (onScreen) btn.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0)`;
    });
  };

  // ── Loop ────────────────────────────────────────────────────────────────
  const state = emptyStageState();
  let p = getScroll();
  let last = performance.now();
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const raw = getScroll();
    p = reduced ? raw : damp(p, raw, 5.5, dt);
    const nextLocale = getLocale();
    if (nextLocale !== locale) {
      // React has already swapped the static text; rewrite ours and re-measure
      // the label boxes the shader masks depend on.
      locale = nextLocale;
      shownChip = "";
      shownKey = "";
      shownDb = -1;
      if (exploring >= 0) fillExplore(exploring);
      layout();
    }
    sampleTimeline(STORY_KEYFRAMES, p, state);

    // markers exist only while a body figure is settled on screen
    let near = 0;
    for (const ms of STORY_MARKER_STAGES) near = Math.max(near, 1 - smoothstep(0.004, 0.05, Math.abs(state.stage - ms)));
    markerVis = damp(markerVis, near, 6, dt);
    if (exploring >= 0 && (near < 0.5 || Math.abs(raw - exploreScroll) > 0.004)) closeExplore(false);
    exploreAmt = reduced ? (exploring >= 0 ? 1 : 0) : damp(exploreAmt, exploring >= 0 ? 1 : 0, 3.2, dt);
    hoverAmt = damp(hoverAmt, hover >= 0 && exploring < 0 ? 1 : 0, 8, dt);

    // exploration overrides: camera, highlight, a quieter waveform
    const shown = exploring >= 0 ? exploring : lastExplored;
    if (exploreAmt > 0.001) {
      const m = STORY_MARKERS[shown];
      const e = exploreAmt;
      for (let k = 0; k < 3; k++) {
        camPos[k] = lerp(state.camera.position[k], m.camera.position[k], e);
        camTarget[k] = lerp(state.camera.target[k], m.camera.target[k], e);
      }
      state.camera.position = camPos;
      state.camera.target = camTarget;
    }
    const focusSys = exploreAmt > 0.001 ? STORY_MARKERS[shown].system : hover >= 0 ? STORY_MARKERS[hover].system : null;
    const focusAmt = Math.max(exploreAmt * 0.9, hoverAmt * 0.5 * markerVis);
    if (focusSys && focusAmt > 0.001) {
      const range = SYSTEM_RANGE[focusSys];
      state.focusA = range;
      state.focusB = range;
      state.focusAmt = [Math.max(state.focusAmt[0], focusAmt), Math.max(state.focusAmt[1], focusAmt)];
      state.focusMix = 0.5;
      if (focusSys === "heart") state.pulse = Math.max(state.pulse, exploreAmt);
      if (focusSys !== "heart") state.signal = Math.max(state.signal, exploreAmt);
    }

    if (stage) {
      stage.update(state, dt);
      stage.render();
    }
    writeDom(p);
    raf = requestAnimationFrame(frame);
  };

  showLevel(activeLevel(state.dB), true);

  // ── WebGL stage (after the mono font is ready, for the glyph atlas) ─────
  const boot = async () => {
    const canvas = nodes.canvas;
    if (webgl && canvas) {
      const fontVar = getComputedStyle(html).getPropertyValue("--font-plex-mono").trim();
      const fontFamily = fontVar || "monospace";
      try {
        await document.fonts.load(`500 40px ${fontFamily}`);
      } catch {
        /* atlas falls back to the system monospace */
      }
      if (disposed) return;
      const budget = getRenderBudget();
      stage = new SilenceStage({
        canvas,
        environments: STORY_ENVIRONMENTS,
        particleCount: budget.particles,
        waveformCols: budget.waveformCols,
        fontFamily,
        reducedMotion: reduced,
        maxPixelRatio: budget.maxPixelRatio,
      });

      layout = () => {
        if (!stage) return;
        stage.resize(window.innerWidth, window.innerHeight);
        stage.setWaveformRect(nodes.waveSlot?.getBoundingClientRect() ?? null);
        // the dB scale is only on screen in Chapter 01
        stage.setCalm(chapter !== 1 ? null : instrumentRect(nodes.scale), 0.6);
      };
      layout();
      paletteTone = -999; // push the current colours to the fresh stage
      paletteInk = -1;
      const ro = new ResizeObserver(layout);
      if (nodes.waveSlot) ro.observe(nodes.waveSlot);
      // on narrow screens the readout sits above the panel: when the panel's
      // text changes height, the slot moves without resizing — follow it
      const panelRo = new ResizeObserver(() => stage?.setWaveformRect(nodes.waveSlot?.getBoundingClientRect() ?? null));
      if (nodes.panelRoot) panelRo.observe(nodes.panelRoot);
      cleanups.push(() => panelRo.disconnect());
      window.addEventListener("resize", layout);
      cleanups.push(() => {
        ro.disconnect();
        window.removeEventListener("resize", layout);
      });

      if (!reduced) {
        // fine pointers: camera parallax; any pointer (mouse, pen, finger): the waveform ripples
        const fine = window.matchMedia("(pointer: fine)").matches;
        const onMove = (e: PointerEvent) => {
          if (fine) stage?.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
          stage?.pokeWave(e.clientX, e.clientY);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onMove, { passive: true });
        cleanups.push(() => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerdown", onMove);
        });
      }

      const onLost = (e: Event) => {
        e.preventDefault();
        stage?.dispose();
        stage = null;
        onMode("fallback");
      };
      canvas.addEventListener("webglcontextlost", onLost);
      cleanups.push(() => canvas.removeEventListener("webglcontextlost", onLost));

      if (process.env.NODE_ENV !== "production") {
        (window as unknown as { __silence?: unknown }).__silence = { stage, budget, state, scrollTo: scrollToProgress, ch2At, chAt, CH2, CHAPTER_ENTRY, STORY_LEVEL_AT };
      }
    }
    if (!disposed) raf = requestAnimationFrame(frame);
  };
  boot();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    clearTimeout(swapTimer);
    cleanups.forEach((fn) => fn());
    stage?.dispose();
    stage = null;
    rootStyle.removeProperty("--bg");
    rootStyle.removeProperty("--accent");
    delete html.dataset.chapter;
    delete html.dataset.finale;
  };
}
