'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@/hooks/useWallet';
import { useSecrets } from '@/hooks/useSecrets';
import Header from '@/components/Header';
import RegistrationForm from '@/components/RegistrationForm';
import SecretForm from '@/components/SecretForm';
import SecretsList from '@/components/SecretsList';
import Stats from '@/components/Stats';
import styles from './page.module.css';

export default function Home() {
  const { account, isConnected, isCorrectNetwork, isLoading: walletLoading, connect, disconnect } = useWallet();
  const { getUserCredentials, getSecretCount } = useSecrets();
  
  const [isRegistered, setIsRegistered] = useState(false);
  const [totalSecrets, setTotalSecrets] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const checkRegistration = async () => {
    if (!account) return;
    
    try {
      const credentials = await getUserCredentials(account);
      setIsRegistered(credentials?.isVerified || false);
    } catch (error) {
      console.error('Error checking registration:', error);
    }
  };

  const loadStats = async () => {
    try {
      const count = await getSecretCount();
      setTotalSecrets(count);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  useEffect(() => {
    if (isConnected && account) {
      checkRegistration();
      loadStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, account, refreshKey]);

  const handleRegistrationComplete = () => {
    setIsRegistered(true);
    setRefreshKey(prev => prev + 1);
  };

  const handleSecretSubmitted = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (!isConnected) {
    return (
      <div className={styles.container}>
        <Header 
          account={account}
          isConnected={isConnected}
          isCorrectNetwork={isCorrectNetwork}
          onConnect={connect}
          onDisconnect={disconnect}
        />
        
        <main className={styles.main}>
          <div className={styles.hero}>
            <h1 className={styles.title}>
              🔐 Secrets
            </h1>
            <p className={styles.subtitle}>
              Privacy-Preserving Anonymous Message Sharing
            </p>
            <p className={styles.description}>
              Share your secrets anonymously using Fully Homomorphic Encryption (FHE).
              Your messages are analyzed for patterns without ever being decrypted.
            </p>
            
            <div className={styles.features}>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>🔒</span>
                <h3>Encrypted Processing</h3>
                <p>Messages analyzed without decryption</p>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>👤</span>
                <h3>Anonymous</h3>
                <p>Complete privacy for all users</p>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>🔗</span>
                <h3>Pattern Detection</h3>
                <p>Find similar secrets securely</p>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>✅</span>
                <h3>Access Control</h3>
                <p>Encrypted credential verification</p>
              </div>
            </div>

            <button 
              className={styles.connectButton}
              onClick={connect}
              disabled={walletLoading}
            >
              {walletLoading ? 'Connecting...' : 'Connect Wallet to Start'}
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <div className={styles.container}>
        <Header 
          account={account}
          isConnected={isConnected}
          isCorrectNetwork={isCorrectNetwork}
          onConnect={connect}
          onDisconnect={disconnect}
        />
        <main className={styles.main}>
          <div className={styles.error}>
            <h2>⚠️ Wrong Network</h2>
            <p>Please switch to Sepolia network in your wallet</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <Header 
        account={account}
        isConnected={isConnected}
        isCorrectNetwork={isCorrectNetwork}
        onConnect={connect}
      />
      
      <main className={styles.main}>
        <Stats totalSecrets={totalSecrets} />

        {!isRegistered ? (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Register Your Account</h2>
            <p className={styles.sectionDescription}>
              Register with your age and loyalty score. These values will be encrypted
              and used for access control without revealing the actual values.
            </p>
            <RegistrationForm onComplete={handleRegistrationComplete} />
          </div>
        ) : (
          <>
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Share Your Secret</h2>
              <p className={styles.sectionDescription}>
                Your message will be encrypted and analyzed for patterns without
                ever being decrypted. Select keywords and sentiment.
              </p>
              <SecretForm onSubmitted={handleSecretSubmitted} />
            </div>

            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>All Secrets</h2>
              <p className={styles.sectionDescription}>
                Browse all submitted secrets. Similar secrets are automatically detected
                through encrypted keyword comparison.
              </p>
              <SecretsList key={refreshKey} />
            </div>
          </>
        )}
      </main>

      <footer className={styles.footer}>
        <p>
          Powered by <strong>Zama FHE</strong> • Deployed on <strong>Sepolia</strong>
        </p>
        <p className={styles.footerNote}>
          This is a demonstration of Fully Homomorphic Encryption for privacy-preserving computation
        </p>
      </footer>
    </div>
  );
}

