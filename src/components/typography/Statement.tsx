import type { Statement as StatementData } from "@/data/chapter01";
import { SOURCES } from "@/data/soundLevels";
import { UI, t, type Locale } from "@/i18n";
import styles from "./Statement.module.css";

/** Editorial statement layered over the scene; opacity is driven by scroll. */
export function Statement({
  data,
  footnote,
  locale,
  node = "statement",
  level = 2,
}: {
  data: Pick<StatementData, "kicker" | "heading" | "body" | "source">;
  footnote?: string;
  locale: Locale;
  /** data-node name the controller collects (one list per chapter) */
  node?: string;
  /** heading level: 2 in Chapter 01 (under the page title), 3 inside chapters 02–04 (under their title) */
  level?: 2 | 3;
}) {
  const Heading = level === 3 ? "h3" : "h2";
  const sources = data.source ? (Array.isArray(data.source) ? data.source : [data.source]) : [];
  return (
    <section data-node={node} className={`frame-corners ${styles.statement}`} style={{ opacity: 0, visibility: "hidden" }}>
      <p className={`mono ${styles.kicker}`}>{t(data.kicker, locale)}</p>
      <Heading className={styles.heading}>{t(data.heading, locale)}</Heading>
      <p className={styles.body}>{t(data.body, locale)}</p>
      {sources.length > 0 && (
        <p className={`mono ${styles.source}`}>
          {t(sources.length > 1 ? UI.sources : UI.source, locale)} —{" "}
          {sources.map((id, i) => (
            <span key={id}>
              {i > 0 && " · "}
              <a href={SOURCES[id].url} target="_blank" rel="noreferrer" hrefLang="en">
                {t(SOURCES[id].label, locale)}
              </a>
            </span>
          ))}
        </p>
      )}
      {footnote && (
        <p className={`mono ${styles.footnote}`}>
          {footnote.split("\n").map((line, i) => (
            <span key={i} className={styles.footLine}>
              {line}
            </span>
          ))}
        </p>
      )}
    </section>
  );
}
