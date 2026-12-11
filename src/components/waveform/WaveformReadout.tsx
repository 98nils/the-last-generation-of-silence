import { UI, t, type Locale } from "@/i18n";
import styles from "./WaveformReadout.module.css";

interface Props {
  /** number of Chapter 01 levels (the controller rewrites it per chapter) */
  total: number;
  locale: Locale;
}

/**
 * Bottom-left readout. The slot element only reserves space: the WebGL
 * stage renders the particle waveform into its bounding rect (scissor).
 * One waveform for the whole story; its behaviour changes per chapter.
 */
export function WaveformReadout({ total, locale }: Props) {
  return (
    <div className={styles.readout}>
      <div className={styles.counter}>
        <span data-node="waveValue" className={styles.value}>
          10
        </span>
        <div className={styles.counterMeta}>
          <span className="mono unit only-ch1">dB(A)</span>
          <span className="mono not-ch1">{t(UI.section, locale)}</span>
          <span data-node="waveLabel" className={`mono ${styles.label}`} />
        </div>
        <span className={`mono ${styles.index}`}>
          {/* text written by the controller (regime follows dB and language) */}
          <span data-node="regime" className={styles.regime} />
          <span data-node="waveIndex">01</span> / <span data-node="waveTotal">{String(total).padStart(2, "0")}</span>
        </span>
      </div>
      <div data-node="waveSlot" className={styles.slot} aria-hidden="true" />
      <p className={`mono ${styles.note}`}>
        <span className="only-ch1">{t(UI.waveNote, locale)}</span>
        <span className="only-ch2">{t(UI.waveNote2, locale)}</span>
        <span className="only-ch3">{t(UI.waveNote3, locale)}</span>
        <span className="only-ch4">{t(UI.waveNote4, locale)}</span>
      </p>
    </div>
  );
}
