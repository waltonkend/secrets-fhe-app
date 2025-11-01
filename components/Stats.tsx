import styles from './Stats.module.css';

interface StatsProps {
  totalSecrets: number;
}

export default function Stats({ totalSecrets }: StatsProps) {
  return (
    <div className={styles.stats}>
      <div className={styles.statCard}>
        <div className={styles.statIcon}>📊</div>
        <div className={styles.statInfo}>
          <div className={styles.statValue}>{totalSecrets}</div>
          <div className={styles.statLabel}>Total Secrets Shared</div>
        </div>
      </div>

      <div className={styles.statCard}>
        <div className={styles.statIcon}>🔐</div>
        <div className={styles.statInfo}>
          <div className={styles.statValue}>100%</div>
          <div className={styles.statLabel}>Privacy Guaranteed</div>
        </div>
      </div>

      <div className={styles.statCard}>
        <div className={styles.statIcon}>⚡</div>
        <div className={styles.statInfo}>
          <div className={styles.statValue}>FHE</div>
          <div className={styles.statLabel}>Encrypted Processing</div>
        </div>
      </div>
    </div>
  );
}


