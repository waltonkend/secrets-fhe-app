# Quick Start

## Install & Run

```bash
# 1. Install
bun install

# 2. Setup environment
cp .env.example .env
# Edit .env - add PRIVATE_KEY and SEPOLIA_RPC_URL

# 3. Compile
bun run compile

# 4. Test
bun test

# 5. Use deployed contract on Sepolia
# Contract already deployed: 0x551E09085fa5ccD5dB14433cC200F7FD949b2F7B
# Already set in .env

# 6. Run app
bun dev
```

## Project Structure

- `contracts/SecretsFHE.sol` - Real FHE contract (demo, not for deployment)
- `contracts/SecretsMock.sol` - Mock contract for Sepolia
- `app/` - Next.js frontend
- `components/` - React components
- `test/` - Contract tests (26 tests, all passing ✅)

## What's Built

✅ Smart contracts (FHE + Mock)
✅ Complete test suite
✅ Next.js frontend
✅ Blockchain integration
✅ Modern UI
✅ Ready for Sepolia deployment

## Deploy & Use

1. Get Sepolia ETH from faucet
2. Add private key to `.env`
3. Run `bun run deploy:mock`
4. Update `.env` with contract address
5. Run `bun dev`
6. Connect wallet & use app

**Built with Zama FHE Technology**

