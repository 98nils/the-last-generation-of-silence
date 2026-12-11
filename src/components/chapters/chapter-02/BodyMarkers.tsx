import { CH2_MARKERS } from "@/data/chapter02";
import { UI, t, type Locale } from "@/i18n";
import styles from "./BodyMarkers.module.css";

/**
 * Optional exploration markers. Their screen position is projected from 3D
 * anchors and written by the controller every frame; clicks are bound there
 * too (no React state). The narrative works without them.
 */
export function BodyMarkers({ locale }: { locale: Locale }) {
  return (
    <nav className={styles.layer} aria-label={t(UI.markersLabel, locale)}>
      {CH2_MARKERS.map((m) => (
        <button
          key={m.system}
          type="button"
          data-node="marker"
          data-system={m.system}
          className={styles.marker}
          aria-pressed="false"
          aria-controls="ch2-explore"
          tabIndex={-1}
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <span className={styles.dot} aria-hidden="true" />
          <span className={`mono ${styles.label}`}>
            <span className={styles.index}>{m.index}</span> {t(m.label, locale)}
          </span>
        </button>
      ))}
    </nav>
  );
}
