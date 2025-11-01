import styles from './Header.module.css';

interface HeaderProps {
  account: string;
  isConnected: boolean;
  isCorrectNetwork: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export default function Header({ account, isConnected, isCorrectNetwork, onConnect, onDisconnect }: HeaderProps) {
  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🔐</span>
          <span className={styles.logoText}>Secrets</span>
        </div>

        <div className={styles.actions}>
          {isConnected ? (
            <div className={styles.accountInfo}>
              <div className={styles.networkBadge}>
                {isCorrectNetwork ? (
                  <span className={styles.networkCorrect}>✓ Sepolia</span>
                ) : (
                  <span className={styles.networkWrong}>⚠ Wrong Network</span>
                )}
              </div>
              <div className={styles.accountBadge}>
                {formatAddress(account)}
              </div>
              <button className={styles.disconnectButton} onClick={onDisconnect} title="Disconnect Wallet">
                ✕
              </button>
            </div>
          ) : (
            <button className={styles.connectButton} onClick={onConnect}>
              Connect Wallet
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

