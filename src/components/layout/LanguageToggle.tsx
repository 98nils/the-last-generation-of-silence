import { LOCALES, UI, t, type Locale } from "@/i18n";
import styles from "./LanguageToggle.module.css";

/** FR / EN switch. The active language is ink, the other one dimmed. */
export function LanguageToggle({ locale, onChange }: { locale: Locale; onChange: (l: Locale) => void }) {
  return (
    <div className={`mono ${styles.toggle}`} role="group" aria-label={t(UI.languageGroup, locale)}>
      {LOCALES.map((l, i) => (
        <span key={l} className={styles.item}>
          {i > 0 && <span className={styles.sep} aria-hidden="true">/</span>}
          <button
            type="button"
            lang={l}
            className={styles.button}
            aria-pressed={l === locale}
            onClick={() => onChange(l)}
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );
}
