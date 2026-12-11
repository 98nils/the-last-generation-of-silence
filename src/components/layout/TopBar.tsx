import { UI, t, type Locale } from "@/i18n";
import { LanguageToggle } from "./LanguageToggle";
import styles from "./TopBar.module.css";

const CHAPTERS = [
  { n: 1, short: UI.chapterShort, name: UI.chapter1Name },
  { n: 2, short: UI.chapter2Short, name: UI.chapter2Name },
  { n: 3, short: UI.chapter3Short, name: UI.chapter3Name },
  { n: 4, short: UI.chapter4Short, name: UI.chapter4Name },
];

const RIGHT = [
  { n: 1, label: null, dim: UI.illustrative },
  { n: 2, label: UI.insideTheBody, dim: UI.illustrativeAnatomy },
  { n: 3, label: UI.insideTheMind, dim: UI.metaphorNotScan },
  { n: 4, label: UI.towardQuiet, dim: UI.principlesNotSimulation },
];

export function TopBar({ locale, onLocale }: { locale: Locale; onLocale: (l: Locale) => void }) {
  return (
    <header className={styles.bar}>
      <div className={styles.left}>
        <span className={styles.wordmark}>SILENCE</span>
        {CHAPTERS.map((c) => (
          <span key={c.n} className={`mono only-ch${c.n}`}>
            {t(c.short, locale)}
          </span>
        ))}
        <nav className={styles.nav} aria-label={t(UI.chaptersNav, locale)}>
          {CHAPTERS.map((c) => (
            <button
              key={c.n}
              type="button"
              data-node="chapterLink"
              data-chapter={c.n}
              className={`mono ${styles.navLink}`}
              aria-label={`${t(UI.goToChapter, locale)} 0${c.n} — ${t(c.name, locale)}`}
              title={t(c.name, locale)}
            >
              0{c.n}
            </button>
          ))}
        </nav>
      </div>
      <div className={styles.end}>
        <LanguageToggle locale={locale} onChange={onLocale} />
        {RIGHT.map((r) => (
          <div key={r.n} className={`${styles.right} mono only-ch${r.n}`}>
            <span>
              {r.label ? (
                t(r.label, locale)
              ) : (
                <>
                  {t(UI.levelsIn, locale)} <span className="unit">dB(A)</span>
                </>
              )}
            </span>
            <span className={styles.dim}>{t(r.dim, locale)}</span>
          </div>
        ))}
      </div>
      <div className={styles.track} aria-hidden="true">
        <div data-node="progress" className={styles.progress} />
      </div>
    </header>
  );
}
