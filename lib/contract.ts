import { ethers } from 'ethers';

// Contract ABI for SecretsMock
export const SECRETS_ABI = [
  "function registerCredentials(uint16 _age, uint32 _loyaltyScore) external",
  "function submitSecret(uint64 _contentHash, uint32 _keywords, uint16 _sentiment) external returns (uint256)",
  "function getSecret(uint256 secretId) external view returns (uint64 contentHash, uint32 keywords, uint16 sentiment, address author, uint256 timestamp)",
  "function getUserSecrets(address user) external view returns (uint256[] memory)",
  "function getSecretCount() external view returns (uint256)",
  "function getUserCredentials(address user) external view returns (uint16 age, uint32 loyaltyScore, bool isVerified)",
  "function hasMinimumLoyalty(address user) external view returns (bool)",
  "function isAgeAboveThreshold(address user, uint16 threshold) external view returns (bool)",
  "function checkSecretSimilarity(uint256 secretId1, uint256 secretId2) external",
  "function analyzeSentimentTrend(uint256[] calldata secretIds) external returns (uint64)",
  "function createKeywordBitmap(uint8[] calldata keywordIndices) external pure returns (uint32)",
  "function decodeKeywordBitmap(uint32 bitmap) external pure returns (uint8[] memory)",
  "event SecretSubmitted(uint256 indexed secretId, address indexed author, uint256 timestamp)",
  "event SimilarityDetected(uint256 indexed secretId1, uint256 indexed secretId2, bool similarity)",
  "event CredentialsVerified(address indexed user, bool ageValid, bool loyaltyValid)",
  "event SentimentAnalyzed(uint256[] secretIds, uint64 totalSentiment)"
];

// Deployed contract address on Sepolia
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x551E09085fa5ccD5dB14433cC200F7FD949b2F7B';

// Sepolia network configuration
export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_CHAIN_NAME = 'Sepolia';
export const SEPOLIA_RPC_URL = 'https://rpc.sepolia.org';

// Keyword mappings (0-31 indices for bitmap)
export const KEYWORDS = [
  'Love', 'Work', 'Anxiety', 'Depression', 'Family',
  'Friends', 'Health', 'Money', 'Career', 'Relationship',
  'School', 'Fear', 'Hope', 'Anger', 'Joy',
  'Sadness', 'Stress', 'Success', 'Failure', 'Dreams',
  'Regret', 'Pride', 'Shame', 'Loneliness', 'Happiness',
  'Guilt', 'Trust', 'Betrayal', 'Confusion', 'Peace',
  'Pain', 'Growth'
];

export function getProvider() {
  if (typeof window !== 'undefined' && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  return new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
}

export async function getContract(withSigner = false) {
  if (!CONTRACT_ADDRESS) {
    throw new Error('Contract address not configured. Please set NEXT_PUBLIC_CONTRACT_ADDRESS in .env');
  }

  const provider = getProvider();
  
  if (withSigner && typeof window !== 'undefined' && window.ethereum) {
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, SECRETS_ABI, signer);
  }
  
  return new ethers.Contract(CONTRACT_ADDRESS, SECRETS_ABI, provider);
}

export async function switchToSepolia() {
  if (!window.ethereum) {
    throw new Error('MetaMask not installed');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}` }],
    });
  } catch (switchError: any) {
    // Chain not added yet
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}`,
            chainName: SEPOLIA_CHAIN_NAME,
            rpcUrls: [SEPOLIA_RPC_URL],
            nativeCurrency: {
              name: 'Sepolia ETH',
              symbol: 'ETH',
              decimals: 18,
            },
            blockExplorerUrls: ['https://sepolia.etherscan.io'],
          },
        ],
      });
    } else {
      throw switchError;
    }
  }
}

export function createContentHash(message: string): bigint {
  // Create a simple hash from the message
  const hash = ethers.keccak256(ethers.toUtf8Bytes(message));
  // Take first 8 bytes for uint64
  return BigInt('0x' + hash.slice(2, 18));
}

export function createKeywordBitmap(keywordIndices: number[]): number {
  let bitmap = 0;
  for (const index of keywordIndices) {
    if (index >= 0 && index < 32) {
      bitmap |= (1 << index);
    }
  }
  return bitmap;
}

export function decodeKeywordBitmap(bitmap: number): number[] {
  const indices: number[] = [];
  for (let i = 0; i < 32; i++) {
    if (bitmap & (1 << i)) {
      indices.push(i);
    }
  }
  return indices;
}

declare global {
  interface Window {
    ethereum?: any;
  }
}

