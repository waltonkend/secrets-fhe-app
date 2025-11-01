'use client';

import { useState } from 'react';
import { useSecrets } from '@/hooks/useSecrets';
import { KEYWORDS } from '@/lib/contract';
import styles from './SecretForm.module.css';

interface SecretFormProps {
  onSubmitted: () => void;
}

export default function SecretForm({ onSubmitted }: SecretFormProps) {
  const [message, setMessage] = useState('');
  const [selectedKeywords, setSelectedKeywords] = useState<number[]>([]);
  const [sentiment, setSentiment] = useState('50');
  const { submitSecret, isLoading, error } = useSecrets();

  const handleKeywordToggle = (index: number) => {
    setSelectedKeywords(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      alert('Please enter a message');
      return;
    }

    if (selectedKeywords.length === 0) {
      alert('Please select at least one keyword');
      return;
    }

    const sentimentNum = parseInt(sentiment);
    if (isNaN(sentimentNum) || sentimentNum < 0 || sentimentNum > 100) {
      alert('Sentiment must be between 0-100');
      return;
    }

    const secretId = await submitSecret(message, selectedKeywords, sentimentNum);
    
    if (secretId !== null) {
      setMessage('');
      setSelectedKeywords([]);
      setSentiment('50');
      onSubmitted();
      alert(`Secret submitted successfully! ID: ${secretId}`);
    }
  };

  const getSentimentLabel = (value: number) => {
    if (value <= 20) return '😢 Very Negative';
    if (value <= 40) return '😕 Negative';
    if (value <= 60) return '😐 Neutral';
    if (value <= 80) return '🙂 Positive';
    return '😄 Very Positive';
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.formGroup}>
        <label className={styles.label}>Your Secret Message</label>
        <textarea
          className={styles.textarea}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your secret anonymously... (This will be hashed, not stored as plaintext)"
          rows={4}
          required
        />
        <div className={styles.charCount}>
          {message.length} characters
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>
          Select Keywords
          <span className={styles.hint}>(Choose topics related to your secret)</span>
        </label>
        <div className={styles.keywordGrid}>
          {KEYWORDS.map((keyword, index) => (
            <button
              key={index}
              type="button"
              className={`${styles.keywordButton} ${
                selectedKeywords.includes(index) ? styles.keywordSelected : ''
              }`}
              onClick={() => handleKeywordToggle(index)}
            >
              {keyword}
            </button>
          ))}
        </div>
        <div className={styles.selectedCount}>
          {selectedKeywords.length} keyword{selectedKeywords.length !== 1 ? 's' : ''} selected
        </div>
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>
          Sentiment Score: {sentiment} - {getSentimentLabel(parseInt(sentiment))}
        </label>
        <input
          type="range"
          className={styles.slider}
          min="0"
          max="100"
          value={sentiment}
          onChange={(e) => setSentiment(e.target.value)}
        />
        <div className={styles.sliderLabels}>
          <span>Negative</span>
          <span>Neutral</span>
          <span>Positive</span>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <button
        type="submit"
        className={styles.submitButton}
        disabled={isLoading}
      >
        {isLoading ? 'Submitting...' : 'Submit Secret'}
      </button>

      <div className={styles.info}>
        <p>
          🔐 Your message will be hashed and keywords will be analyzed in encrypted form.
          Similar secrets will be detected automatically without revealing content.
        </p>
      </div>
    </form>
  );
}


