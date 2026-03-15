import styles from "./SectionHeader.module.css";

export default function SectionHeader({
  title,
  count,
  subtitle,
}: {
  title: string;
  count: number;
  subtitle?: string;
}) {
  return (
    <div className={styles.wrapper}>
      <h2 className={styles.header}>
        {title}
        <span className={styles.count}> ({count})</span>
      </h2>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  );
}
