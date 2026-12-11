import { FINALE } from "@/data/chapter04";
import { UI, t, type Locale } from "@/i18n";
import styles from "./Finale.module.css";

const CHAPTERS = [
  { n: 1, name: UI.chapter1Name },
  { n: 2, name: UI.chapter2Name },
  { n: 3, name: UI.chapter3Name },
  { n: 4, name: UI.chapter4Name },
];

/**
 * The last screen: the headline in the title face and the closing message on
 * the left; on the right, in the panel's place, a way back into every chapter.
 * The particles have settled into one calm wave (Chapter 04 → order = 1).
 */
export function Finale({ locale }: { locale: Locale }) {
  const hidden = { opacity: 0, visibility: "hidden" } as const;
  return (
    <>
      <section data-node="finale" className={styles.finale} style={hidden} aria-labelledby="finale-heading">
        <p className={`mono ${styles.kicker}`}>
          <span>{t(FINALE.kicker, locale)}</span>
          <span className={styles.rule} />
        </p>
        <h2 id="finale-heading" className={styles.heading}>
          {FINALE.lines.map((l, i) => (
            <span key={i}>
              {i > 0 && " "}
              {t(l, locale)}
            </span>
          ))}
        </h2>
        <p className={styles.message}>{t(FINALE.message, locale)}</p>
      </section>
      <nav data-node="finale" className={styles.revisit} style={hidden} aria-label={t(UI.revisit, locale)}>
        <p className={`mono ${styles.revisitLabel}`}>{t(UI.revisit, locale)}</p>
        <ul>
          {CHAPTERS.map((c) => (
            <li key={c.n}>
              <button type="button" data-node="chapterLink" data-chapter={c.n} className={styles.link}>
                <span className="mono">0{c.n}</span>
                <span>{t(c.name, locale)}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" data-node="chapterLink" data-chapter={1} className={`mono ${styles.top}`}>
          ↑ {t(UI.backToTop, locale)}
        </button>
        <p className={`mono ${styles.credit}`}>{t(UI.finaleCredit, locale)}</p>
      </nav>
    </>
  );
}
