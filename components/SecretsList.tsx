'use client';

import { useState, useEffect } from 'react';
import { useSecrets, Secret } from '@/hooks/useSecrets';
import { KEYWORDS } from '@/lib/contract';
import styles from './SecretsList.module.css';

export default function SecretsList() {
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [loading, setLoading] = useState(true);
  const { getSecretCount, getSecret } = useSecrets();

  useEffect(() => {
    loadSecrets();
  }, []);

  const loadSecrets = async () => {
    setLoading(true);
    try {
      const count = await getSecretCount();
      const loadedSecrets: Secret[] = [];

      // Load last 20 secrets (or all if less than 20)
      const start = Math.max(0, count - 20);
      for (let i = count - 1; i >= start; i--) {
        const secret = await getSecret(i);
        if (secret) {
          loadedSecrets.push(secret);
        }
      }

      setSecrets(loadedSecrets);
    } catch (error) {
      console.error('Error loading secrets:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  const getSentimentEmoji = (sentiment: number) => {
    if (sentiment <= 20) return '😢';
    if (sentiment <= 40) return '😕';
    if (sentiment <= 60) return '😐';
    if (sentiment <= 80) return '🙂';
    return '😄';
  };

  const getSentimentColor = (sentiment: number) => {
    if (sentiment <= 20) return '#ff6b6b';
    if (sentiment <= 40) return '#ffa06b';
    if (sentiment <= 60) return '#ffd66b';
    if (sentiment <= 80) return '#a8e6cf';
    return '#69f0ae';
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Loading secrets...</p>
      </div>
    );
  }

  if (secrets.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No secrets shared yet. Be the first to share your secret!</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.secretsList}>
        {secrets.map((secret) => (
          <div key={secret.id} className={styles.secretCard}>
            <div className={styles.secretHeader}>
              <span className={styles.secretId}>Secret #{secret.id}</span>
              <span
                className={styles.sentimentBadge}
                style={{ background: getSentimentColor(secret.sentiment) + '30' }}
              >
                {getSentimentEmoji(secret.sentiment)} {secret.sentiment}
              </span>
            </div>

            <div className={styles.secretContent}>
              <div className={styles.contentHash}>
                <span className={styles.label}>Content Hash:</span>
                <code>{secret.contentHash.slice(0, 20)}...</code>
              </div>

              <div className={styles.keywords}>
                <span className={styles.label}>Keywords:</span>
                <div className={styles.keywordTags}>
                  {secret.keywords.map((index) => (
                    <span key={index} className={styles.keywordTag}>
                      {KEYWORDS[index]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.secretFooter}>
              <span className={styles.author}>
                👤 {formatAddress(secret.author)}
              </span>
              <span className={styles.timestamp}>
                🕐 {formatTimestamp(secret.timestamp)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <button className={styles.refreshButton} onClick={loadSecrets}>
        🔄 Refresh
      </button>
    </div>
  );
}


