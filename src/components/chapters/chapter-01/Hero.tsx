import { UI, t, type Locale } from "@/i18n";
import styles from "./Hero.module.css";

export function Hero({ locale }: { locale: Locale }) {
  return (
    <section data-node="hero" className={`frame-corners ${styles.hero}`}>
      <p className={`mono ${styles.kicker}`}>
        <span>{t(UI.chapter, locale)}</span>
        <span className={styles.rule} />
        <span>
          10 → 110 <span className="unit">dB(A)</span>
        </span>
      </p>
      <h1 className={styles.title}>
        <span>{t(UI.titleLine1, locale)}</span>{" "}
        <span>{t(UI.titleLine2, locale)}</span>
      </h1>
      <p className={styles.lede}>{t(UI.lede, locale)}</p>
      <p className={`mono ${styles.cue}`}>
        <span className={styles.cueLine} />
        {t(UI.scrollCue, locale)}
      </p>
    </section>
  );
}
