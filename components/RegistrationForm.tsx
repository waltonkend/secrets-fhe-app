'use client';

import { useState } from 'react';
import { useSecrets } from '@/hooks/useSecrets';
import styles from './RegistrationForm.module.css';

interface RegistrationFormProps {
  onComplete: () => void;
}

export default function RegistrationForm({ onComplete }: RegistrationFormProps) {
  const [age, setAge] = useState('');
  const [loyaltyScore, setLoyaltyScore] = useState('');
  const { registerUser, isLoading, error } = useSecrets();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const ageNum = parseInt(age);
    const loyaltyNum = parseInt(loyaltyScore);

    if (isNaN(ageNum) || isNaN(loyaltyNum)) {
      alert('Please enter valid numbers');
      return;
    }

    if (ageNum < 0 || ageNum > 150) {
      alert('Please enter a valid age');
      return;
    }

    if (loyaltyNum < 0) {
      alert('Loyalty score cannot be negative');
      return;
    }

    const success = await registerUser(ageNum, loyaltyNum);
    if (success) {
      onComplete();
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.formGroup}>
        <label className={styles.label}>
          Age
          <span className={styles.hint}>(Must be 18 or older)</span>
        </label>
        <input
          type="number"
          className={styles.input}
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Enter your age"
          required
          min="0"
          max="150"
        />
      </div>

      <div className={styles.formGroup}>
        <label className={styles.label}>
          Loyalty Score
          <span className={styles.hint}>(Minimum 100 required)</span>
        </label>
        <input
          type="number"
          className={styles.input}
          value={loyaltyScore}
          onChange={(e) => setLoyaltyScore(e.target.value)}
          placeholder="Enter loyalty score"
          required
          min="0"
        />
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <button
        type="submit"
        className={styles.submitButton}
        disabled={isLoading}
      >
        {isLoading ? 'Registering...' : 'Register'}
      </button>

      <div className={styles.info}>
        <p>
          🔒 Your age and loyalty score will be encrypted. The system can verify
          if you meet requirements without revealing the actual values.
        </p>
      </div>
    </form>
  );
}


