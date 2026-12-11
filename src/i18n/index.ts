/**
 * Two languages, one source of truth per string.
 *
 * Data files hold `Localized` values ({ en, fr }) next to the facts they
 * describe, so a translation never drifts away from its number or source.
 * Interface strings live in `UI` below. French typography (non-breaking
 * spaces before : ; ! ?) is applied by `t()`, so source text stays readable.
 */
export type Locale = "en" | "fr";

export const LOCALES: readonly Locale[] = ["en", "fr"];

export type Localized = Record<Locale, string>;

export const STORAGE_KEY = "silence-locale";

/** French spacing rules: no-break space before ":" and inside « », narrow no-break space before ; ! ? % */
function frenchTypography(s: string): string {
  return s
    .replace(/ %/g, "\u202F%")
    .replace(/« /g, "«\u00A0")
    .replace(/ »/g, "\u00A0»").replace(/ ([:;!?])/g, (_, p: string) => (p === ":" ? " :" : " " + p));
}

/** Keep a number with its unit on one line ("85 dBA", "7,6 m", "8 heures"). */
function bindUnits(s: string): string {
  return s.replace(/(\d) (?=(dB|dBA|dB\(A\)|m|ft|heures|hours?)\b|dB\(A\))/g, "$1\u00A0");
}

export function t(value: Localized, locale: Locale): string {
  return bindUnits(locale === "fr" ? frenchTypography(value.fr) : value.en);
}

/** Stored choice, then browser language, then English. Client-only. */
export function detectLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "fr") return stored;
  } catch {
    /* storage can be blocked; fall through */
  }
  return navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function persistLocale(locale: Locale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
}

export const UI = {
  documentTitle: { en: "SILENCE — The World of Sound", fr: "SILENCE — Le monde du son" },
  chapterShort: { en: "Ch. 01 — The World of Sound", fr: "Ch. 01 — Le monde du son" },
  levelsIn: { en: "Levels in", fr: "Niveaux en" },
  illustrative: { en: "Illustrative reference points", fr: "Repères illustratifs" },
  languageGroup: { en: "Language", fr: "Langue" },
  chapter: { en: "Chapter 01", fr: "Chapitre 01" },
  titleLine1: { en: "The world", fr: "Le monde" },
  titleLine2: { en: "of sound", fr: "du son" },
  lede: {
    en: "We are surrounded by sound, even when we barely notice it.",
    fr: "Le son nous entoure, même quand nous le remarquons à peine.",
  },
  scrollCue: { en: "Scroll to listen", fr: "Faites défiler pour écouter" },
  source: { en: "Source", fr: "Source" },
  sources: { en: "Sources", fr: "Sources" },
  endOfChapter: { en: "End of Chapter 01 — The World of Sound", fr: "Fin du chapitre 01 — Le monde du son" },
  waveNote: {
    en: "Visual metaphor of intensity — not an acoustic recording",
    fr: "Métaphore visuelle de l'intensité — pas un enregistrement acoustique",
  },
  typicalRange: { en: "Typical range", fr: "Plage typique" },
  src: { en: "Src", fr: "Src" },
  // ── Chapter 02 ──
  chapter2Short: { en: "Ch. 02 — The Human Body", fr: "Ch. 02 — Le corps humain" },
  insideTheBody: { en: "Inside the body", fr: "Dans le corps" },
  illustrativeAnatomy: { en: "Simplified anatomy, not to scale", fr: "Anatomie simplifiée, pas à l'échelle" },
  section: { en: "Section", fr: "Section" },
  steps: { en: "steps", fr: "étapes" },
  waveNote2: {
    en: "Visual metaphor — the pulse is illustrative, not a heart recording",
    fr: "Métaphore visuelle — le pouls est illustratif, pas un enregistrement cardiaque",
  },
  evidenceEstablished: { en: "Established", fr: "Établi" },
  evidenceAssociation: { en: "Observed association", fr: "Association observée" },
  evidenceEmerging: { en: "Emerging research", fr: "Recherche en cours" },
  markersLabel: { en: "Explore a system of the body", fr: "Explorer un système du corps" },
  exploring: { en: "Exploring", fr: "Exploration" },
  backToBody: { en: "Back to the body", fr: "Retour au corps" },
  readSection: { en: "Read the section", fr: "Lire la section" },
  // ── Chapters 03–04, navigation, finale ──
  chapter3Short: { en: "Ch. 03 — The Mind", fr: "Ch. 03 — L'esprit" },
  chapter4Short: { en: "Ch. 04 — The Solution", fr: "Ch. 04 — La solution" },
  insideTheMind: { en: "Inside the mind", fr: "Dans l'esprit" },
  metaphorNotScan: { en: "Metaphors, not brain scans", fr: "Des métaphores, pas des images du cerveau" },
  towardQuiet: { en: "Toward quiet", fr: "Vers le calme" },
  principlesNotSimulation: { en: "Principles, not simulations", fr: "Des principes, pas des simulations" },
  waveNote3: {
    en: "Visual metaphor — fragmented and expressive, not a recording",
    fr: "Métaphore visuelle — fragmentée et expressive, pas un enregistrement",
  },
  waveNote4: {
    en: "Visual metaphor — toward balance, not a recording",
    fr: "Métaphore visuelle — vers l'équilibre, pas un enregistrement",
  },
  chaptersNav: { en: "Chapters", fr: "Chapitres" },
  goToChapter: { en: "Go to chapter", fr: "Aller au chapitre" },
  scaleNav: { en: "Jump to a sound level", fr: "Aller à un niveau sonore" },
  chapter1Name: { en: "The World of Sound", fr: "Le monde du son" },
  chapter2Name: { en: "The Human Body", fr: "Le corps humain" },
  chapter3Name: { en: "The Mind", fr: "L'esprit" },
  chapter4Name: { en: "The Solution", fr: "La solution" },
  revisit: { en: "Revisit a chapter", fr: "Revoir un chapitre" },
  backToTop: { en: "Back to the beginning", fr: "Revenir au début" },
  finaleCredit: {
    en: "dB values are illustrative reference points; every claim is sourced on screen. The visuals are metaphors, not recordings or scans.",
    fr: "Les valeurs en dB sont des repères illustratifs ; chaque affirmation est sourcée à l'écran. Les visuels sont des métaphores, ni des enregistrements ni des images médicales.",
  },
} satisfies Record<string, Localized>;

// ── Locale store (read with useSyncExternalStore; the server always renders English) ──
let current: Locale | null = null;
const listeners = new Set<() => void>();

export const localeStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  getSnapshot(): Locale {
    return (current ??= detectLocale());
  },
  getServerSnapshot(): Locale {
    return "en";
  },
  set(locale: Locale) {
    if (locale === current) return;
    current = locale;
    persistLocale(locale);
    listeners.forEach((fn) => fn());
  },
};
