import { UI, t, type Locale } from "@/i18n";
import styles from "./ExploreOverlay.module.css";

/** Overlay opened by a body marker; text and visibility are written by the controller. */
export function ExploreOverlay({ locale }: { locale: Locale }) {
  return (
    <section
      id="ch2-explore"
      data-node="explore"
      className={`frame-corners ${styles.overlay}`}
      aria-live="polite"
      aria-hidden="true"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <p className={`mono ${styles.kicker}`}>
        {t(UI.exploring, locale)} · <span data-node="exploreIndex" />
      </p>
      <h2 data-node="exploreHeading" className={styles.heading} />
      <p data-node="exploreBody" className={styles.body} />
      <p data-node="exploreMeta" className={`mono ${styles.meta}`} />
      <div className={styles.actions}>
        <button type="button" data-node="exploreBack" className={`mono ${styles.button}`}>
          ← {t(UI.backToBody, locale)}
        </button>
        <button type="button" data-node="exploreRead" className={`mono ${styles.button}`}>
          {t(UI.readSection, locale)} ↓
        </button>
      </div>
    </section>
  );
}
