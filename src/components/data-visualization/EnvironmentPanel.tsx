import styles from "./EnvironmentPanel.module.css";

/**
 * Bottom-right scientific annotation. Content is swapped imperatively by the
 * chapter controller when the active sound level changes (no per-frame render).
 */
export function EnvironmentPanel() {
  return (
    <aside data-node="panelRoot" className={styles.panel} aria-live="polite">
      <h2 data-node="panelHeading" className={styles.heading} />
      <p data-node="panelBody" className={styles.body} />
      <p data-node="panelMeta" className={`mono ${styles.meta}`} />
    </aside>
  );
}
