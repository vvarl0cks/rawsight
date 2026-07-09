# RawSight

A local-first Solana instruction decoder Chrome extension for developers. See what you are actually signing before approving transactions.

## Screenshots
*(add screenshot here after testing)*

## Tech Stack
- **Framework**: [WXT](https://wxt.dev/)
- **Frontend Library**: React (v18)
- **Language**: TypeScript
- **Solana Libraries**:
  - `@solana/web3.js`
  - `@coral-xyz/anchor`
  - `borsh`

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) and [pnpm](https://pnpm.io/) installed.

### Setup (Environment Variables)
RawSight requires a Solana RPC endpoint to fetch on-chain IDLs for decoding transaction instructions.
1. Create a `.env` file in the root of the project:
   ```bash
   cp .env.example .env  # Or manually create .env
   ```
2. Open `.env` and replace the placeholder with your Solana RPC provider endpoint (e.g. Helius, Quicknode, Triton, etc.):
   ```env
   VITE_SOLANA_RPC_URL=https://solana-mainnet.g.allmystnodes.com/v1/YOUR_API_KEY
   ```

### Installation
Install dependencies:
```bash
pnpm install
```

### Development
Start the development server:
```bash
pnpm dev
```
This command starts the development server, compiles all entrypoints, and monitors changes. You can load the unpacked extension in Chrome by navigating to `chrome://extensions`, enabling "Developer mode", and clicking "Load unpacked", then selecting the `.output/chrome-mv3` folder inside the project directory.

## Changelog

### [0.4.0] - 2026-07-09
- feat: add Shadow DOM overlay UI for decoded transactions (collapsible panel, progressive loading state, IDL fallback)

### [0.3.0] - 2026-07-09
- feat: add IDL resolution and instruction decoding engine (caching, resolver, Borsh reader)

### [0.2.0] - 2026-07-09
- feat: intercept wallet signTransaction via injected script

### [0.1.0] - 2026-07-09
- chore: scaffold RawSight WXT extension project
