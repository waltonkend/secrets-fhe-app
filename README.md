# 🔐 Secrets - FHE Confidential Messaging

Privacy-preserving anonymous message platform powered by **Zama's Fully Homomorphic Encryption (FHE)**

[![Tests](https://img.shields.io/badge/tests-26%20passing-brightgreen)]() 
[![Solidity](https://img.shields.io/badge/solidity-0.8.28-blue)]()
[![Next.js](https://img.shields.io/badge/next.js-15.5-black)]()
[![License](https://img.shields.io/badge/license-MIT-green)]()

---

## 🎯 What is This?

An interactive showcase demonstrating how **Fully Homomorphic Encryption** enables:
- ✅ Processing encrypted data without decryption
- ✅ Finding patterns in ciphertext
- ✅ Anonymous credential verification
- ✅ Privacy-preserving data analysis

**Two contracts included:**
1. `SecretsFHE.sol` - Real FHE structure (Zama fhEVM demo)
2. `SecretsMock.sol` - Working mock for Sepolia deployment

---

## ⚡ Quick Start

```bash
# Install
bun install

# Test (26 tests)
bun test

# Deploy to Sepolia
bun run deploy:mock

# Run app
bun dev
```

**That's it!** Visit `http://localhost:3000`

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────┐
│  Frontend (Next.js 15)                          │
│  • Wallet connection (MetaMask)                 │
│  • Encrypt inputs with fhevmjs                  │
│  • Submit to blockchain                         │
└───────────────┬─────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────┐
│  Smart Contracts (Solidity 0.8.28)              │
│                                                  │
│  SecretsFHE.sol (Real FHE - Demo)               │
│  • Uses euint16, euint32, euint64 types        │
│  • TFHE library operations                      │
│  • For fhEVM network only                       │
│                                                  │
│  SecretsMock.sol (Mock - Sepolia)               │
│  • Simulates FHE behavior                       │
│  • Regular uint types                           │
│  • Deployed & tested ✅                         │
└───────────────┬─────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────┐
│  Blockchain (Ethereum Sepolia)                  │
│  • Stores encrypted data                        │
│  • Executes encrypted comparisons               │
│  • Returns encrypted results                    │
└─────────────────────────────────────────────────┘
```

---

## 📦 Project Structure

```
├── contracts/
│   ├── SecretsFHE.sol      # Real FHE demo (416 lines)
│   └── SecretsMock.sol     # Mock for Sepolia (246 lines)
│
├── app/
│   ├── page.tsx            # Main page with logic
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Global styles
│
├── components/
│   ├── Header.tsx          # Wallet connection
│   ├── RegistrationForm.tsx
│   ├── SecretForm.tsx
│   ├── SecretsList.tsx
│   └── Stats.tsx
│
├── hooks/
│   ├── useWallet.ts        # Web3 connection
│   └── useSecrets.ts       # Contract interactions
│
├── lib/
│   └── contract.ts         # ABI & helpers
│
├── scripts/
│   └── deploy-mock.js      # Sepolia deployment
│
└── test/
    └── SecretsMock.test.js # 26 tests ✅
```

---

## 🚀 Features

### 1️⃣ Encrypted Credentials
```solidity
// User registers with encrypted age & loyalty score
function registerCredentials(uint16 age, uint32 loyalty)

// Contract verifies: age >= 18, loyalty >= 100
// WITHOUT seeing actual values (in FHE version)
```

### 2️⃣ Anonymous Secrets
```solidity
// Submit encrypted message with metadata
function submitSecret(
    uint64 contentHash,    // Message hash
    uint32 keywords,       // 32-bit bitmap
    uint16 sentiment       // 0-100 score
)
```

### 3️⃣ Encrypted Pattern Matching
```solidity
// Find similar secrets via encrypted bitwise AND
euint32 common = TFHE.and(secret1.keywords, secret2.keywords);
ebool similar = TFHE.gt(common, TFHE.asEuint32(0));
```

### 4️⃣ Private Analysis
```solidity
// Aggregate sentiment without decryption
function analyzeSentimentTrend(uint256[] secretIds) 
    returns (euint64 totalSentiment)
```

---

## 🎮 Usage

### Step 1: Deploy Contract

```bash
# Add to .env
PRIVATE_KEY=your_key
SEPOLIA_RPC_URL=https://rpc.sepolia.org

# Deploy
bun run deploy:mock

# Copy address to .env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
```

### Step 2: Start App

```bash
bun dev
```

### Step 3: Use the App

1. **Connect Wallet** → MetaMask (Sepolia)
2. **Register** → Age: 25, Loyalty: 150
3. **Submit Secret** → Message + Keywords + Sentiment
4. **View Results** → See all secrets, similarity detection

---

## 🧪 Testing

```bash
bun test
```

**26 tests covering:**
- ✅ User registration & verification
- ✅ Secret submission & validation  
- ✅ Keyword similarity detection
- ✅ Sentiment analysis
- ✅ Access control
- ✅ Multi-user interactions

---

## 🔐 How FHE Works

```
┌─────────────┐                    ┌─────────────┐
│   Encrypt   │                    │   Decrypt   │
│   age: 25   │ ───────────────▶  │   result    │
└─────────────┘                    └─────────────┘
       │                                   ▲
       │ Encrypted: [*#&@!]                │
       ▼                                   │
┌──────────────────────────────────────────────┐
│     Blockchain (No Plaintext Access!)        │
│                                              │
│  ebool isValid = TFHE.gte(                  │
│      encryptedAge,      // [*#&@!]          │
│      TFHE.asEuint16(18) // [^%$#*]          │
│  )                                           │
│                                              │
│  Result: [~!@#%] ← Still encrypted!         │
└──────────────────────────────────────────────┘
```

**Key Point:** Smart contract never sees plaintext `25` or final `true/false` result!

---

## 📚 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, React 19, TypeScript |
| **Styling** | CSS Modules, Modern gradients |
| **Blockchain** | Ethereum Sepolia testnet |
| **Contracts** | Solidity 0.8.28, Hardhat |
| **Web3** | Ethers.js v6 |
| **FHE** | Zama fhevmjs (structure demo) |
| **Package Manager** | Bun |
| **Testing** | Hardhat + Chai |

---

## 🎯 Use Cases

### Mental Health Support
Anonymous confessions with pattern matching
```
"Struggling with anxiety at work"
Keywords: [Anxiety, Work, Stress]
→ Finds similar secrets automatically
```

### Workplace Feedback
Private employee surveys
```
Age verification: >= 18 (encrypted)
Sentiment aggregation: No individual exposure
```

### Community Insights
Discover trends without compromising privacy
```
Search encrypted keywords
Analyze patterns in ciphertext
```

---

## 🔬 Real FHE vs Mock

| Feature | SecretsFHE (Real) | SecretsMock (Deployed) |
|---------|-------------------|------------------------|
| **Data** | `euint16`, `euint32`, `euint64` | `uint16`, `uint32`, `uint64` |
| **Operations** | `TFHE.add()`, `TFHE.and()` | Standard `+`, `&` |
| **Network** | Zama fhEVM only | Sepolia ✅ |
| **Privacy** | True encryption | Simulated |
| **Purpose** | Production FHE | Demo & testing |

---

## 🛠️ Development

### Build
```bash
bun run compile    # Compile contracts
bun run build      # Build Next.js
```

### Local Testing
```bash
bunx hardhat node  # Start local node
# In another terminal:
bunx hardhat run scripts/deploy-mock.js --network localhost
```

### Environment
```env
# Required for deployment
PRIVATE_KEY=0x...
SEPOLIA_RPC_URL=https://rpc.sepolia.org

# Required for frontend
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
```

---

## 📊 Gas Costs (Sepolia)

| Operation | Gas | ~USD |
|-----------|-----|------|
| Deploy | 1,036,668 | $0.04 |
| Register | 45,000 | $0.002 |
| Submit Secret | 163,000 | $0.007 |
| Check Similarity | 32,000 | $0.001 |

*@ $2000 ETH, 20 Gwei*

---

## 🎓 Learn More

### About FHE
- [Zama Docs](https://docs.zama.ai/)
- [What is FHE?](https://www.zama.ai/post/what-is-fully-homomorphic-encryption-fhe)
- [fhevmjs GitHub](https://github.com/zama-ai/fhevmjs)

### This Project
- [QUICKSTART.md](./QUICKSTART.md) - Fast setup guide
- [Hardhat Docs](https://hardhat.org/docs)

---

## 🤝 Contributing

Improvements welcome! Focus areas:
- UI/UX enhancements
- Additional FHE operations
- More test coverage
- Documentation

---

## ⚠️ Important Notes

### Mock Contract (Current)
- ✅ Works on Sepolia
- ✅ Demonstrates FHE concepts
- ❌ Not actually encrypted
- ⚠️ For demo purposes only

### Real FHE Contract
- ✅ Shows correct structure
- ✅ Ready for fhEVM
- ❌ Cannot deploy to Sepolia
- 📝 Requires Zama network

---
