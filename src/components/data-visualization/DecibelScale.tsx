import { SOUND_LEVELS, THRESHOLDS, SOURCES } from "@/data/soundLevels";
import { REGIMES } from "@/data/palette";
import { UI, t, type Locale } from "@/i18n";
import styles from "./DecibelScale.module.css";

export const SCALE_MAX = 120;

/**
 * Vertical 0–120 dB(A) scale. The marker position is written directly by the
 * render loop (`--db` custom property), never through React state.
 * Each implemented level is a button: clicking (or Enter / Space) scrolls the
 * story to that environment (controller.ts → levelLink).
 */
export function DecibelScale({ locale }: { locale: Locale }) {
  const ticks = Array.from({ length: SCALE_MAX / 5 + 1 }, (_, i) => i * 5);
  return (
    <div data-node="scale" className={styles.scale}>
      <div className={styles.axis} aria-hidden="true">
        {ticks.map((t) => (
          <div key={t} className={t % 10 === 0 ? styles.major : styles.minor} style={{ bottom: `${(t / SCALE_MAX) * 100}%` }}>
            {t % 30 === 0 && <span className={`mono ${styles.tickLabel}`}>{t}</span>}
          </div>
        ))}
        {THRESHOLDS.map((th) => (
          <div key={th.dB} className={styles.threshold} style={{ bottom: `${(th.dB / SCALE_MAX) * 100}%` }}>
            <span className={`mono ${styles.thresholdLabel}`}>
              {t(th.label, locale)}
              <span className={styles.src}> — {t(SOURCES[th.source].short, locale)}</span>
            </span>
          </div>
        ))}
        {REGIMES.map((r, i) => {
          const to = REGIMES[i + 1]?.from ?? SCALE_MAX;
          return (
            <div
              key={r.id}
              className={styles.band}
              style={{ bottom: `${(r.from / SCALE_MAX) * 100}%`, height: `${((to - r.from) / SCALE_MAX) * 100}%`, background: r.soft }}
              title={t(r.name, locale)}
            />
          );
        })}
        <div className={styles.fill} />
        <div className={styles.marker}>
          <span className={styles.markerLine} />
        </div>
      </div>
      <nav className={styles.levels} aria-label={t(UI.scaleNav, locale)}>
        {SOUND_LEVELS.filter((l) => l.implemented).map((l) => (
          <button
            key={l.dB}
            type="button"
            data-node="levelLink"
            data-db={l.dB}
            className={styles.level}
            style={{ bottom: `${(l.dB / SCALE_MAX) * 100}%` }}
            aria-label={`${l.dB} dB(A) — ${t(l.label, locale)}`}
          >
            <span className={`mono ${styles.levelLabel}`} aria-hidden="true">
              {l.dB} — {t(l.label, locale)}
            </span>
          </button>
        ))}
      </nav>
      <span className={`mono unit ${styles.unit}`}>dB(A)</span>
    </div>
  );
}
