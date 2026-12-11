import type { TitleCard } from "@/data/narrative";
import { t, type Locale } from "@/i18n";
import styles from "./ChapterTitle.module.css";

/** Opening card of a narrative chapter (02–04), in the title face like the Chapter 01 hero. */
export function ChapterTitle({ data, locale }: { data: TitleCard; locale: Locale }) {
  return (
    <section data-node="chTitle" className={`frame-corners ${styles.title}`} style={{ opacity: 0, visibility: "hidden" }}>
      <p className={`mono ${styles.kicker}`}>
        <span>{t(data.kicker, locale)}</span>
        <span className={styles.rule} />
      </p>
      <h2 className={styles.heading}>
        {data.lines.map((l, i) => (
          <span key={i}>
            {i > 0 && " "}
            {t(l, locale)}
          </span>
        ))}
      </h2>
      <p className={styles.lede}>{t(data.lede, locale)}</p>
    </section>
  );
}
