# RawSight

A local-first, zero-knowledge Solana instruction decoder Chrome extension for developers. See what you are actually signing before approving transactions.

## Screenshots

<p align="center">
  <img src="assets/decoder.png" width="250" alt="RawSight Decoder Panel" />
  &nbsp;&nbsp;
  <img src="assets/programs.png" width="250" alt="RawSight Interacted Programs Panel" />
  &nbsp;&nbsp;
  <img src="assets/settings.png" width="250" alt="RawSight Settings Panel" />
</p>

## Privacy Statement (Local-First & Zero-Knowledge)
**Your keys, your transactions, your privacy.** 
RawSight is built from the ground up to be fully self-contained and run 100% locally in your browser.
- **Local Decoding**: All transaction deserialization, program ID extraction, and instruction parsing are executed in isolated content scripts.
- **On-Chain Queries**: Only publicly available, on-chain Anchor IDLs are fetched directly from your configured Solana RPC node.
- **Zero Tracker Policy**: We do not collect telemetry, usage metrics, or transaction history. No server coordinates your data, and zero information leaves your browser.
- **Custom Auditing**: Perfect for developers who want to inspect and verify custom contracts or local devnet programs without leaking alpha.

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

## Manual Installation (Production Build)
To compile and load the production-ready extension manually:
1. Build the production package:
   ```bash
   pnpm build
   ```
2. WXT compiles all static assets, JS bundles, and the manifest file into the `.output/chrome-mv3` directory.
3. Open your Chromium-based browser (Chrome, Brave, Edge, Opera) and navigate to the Extensions settings page (`chrome://extensions`).
4. Enable **Developer mode** in the top-right corner.
5. Click **Load unpacked** in the top-left corner.
6. Select the `.output/chrome-mv3` directory. RawSight is now ready to use!

## Manual Verification & Testing Checklist
To verify that instruction decoding is operating correctly (and ensure no regressions are introduced), follow these manual steps:

1. **SPL Token / System Transfers**:
   - Navigate to a Solana wallet or dApp.
   - Initiate a simple Transfer transaction (send SOL or spl-token to another address).
   - Before signing, expand the RawSight floating overlay in the bottom right.
   - Verify that the instruction appears as `Transfer` (under System Program or SPL Token Program) and shows the exact amount and account names correctly.

2. **Jupiter Aggregator v6 Swap**:
   - Navigate to [Jupiter](https://jup.ag) and select a swap pair.
   - Initiate a swap (e.g., SOL to USDC).
   - Expand the RawSight overlay panel.
   - Verify that the transaction decodes successfully showing the program name `Jupiter Aggregator v6` and instruction name `route` or `sharedAccountsRoute` (rather than "Unknown Instruction" or raw hex).

3. **Raydium AMM Swap**:
   - Navigate to [Raydium Swap](https://raydium.io/swap/).
   - Set up a swap transaction.
   - Expand the RawSight overlay panel.
   - Verify that the instruction is identified as `swapBaseIn` or `swapBaseOut` (program name: `Raydium AMM`) and details the `amountIn`/`minimumAmountOut` correctly with full mapped account names.

## Roadmap
- [ ] Native program coverage expansion (e.g. Stake Program, System Program full features)
- [ ] IDL registry expansion (Jupiter newer versions, Orca whirlpools)
- [ ] Community IDL sharing & centralized local repository query pipeline
- [ ] Support SPL Token-2022 instructions
- [ ] Add simulation details (pre-run balance diff and state mutation summaries)
- [ ] Implement local IDL file sync watcher for smart contract developers
- [ ] Add transaction decode history log (fully local and searchable)

## Changelog

### [0.12.0] - 2026-07-09
- feat: add parallel/independent IDL resolution with timeout and streaming updates
- feat: add detailed friendly names, descriptions, and emojis for interacted programs

### [0.11.0] - 2026-07-09
- fix: correct Jupiter Aggregator v6 program ID typo and add Raydium AMM Router program addresses to known registry

### [0.10.0] - 2026-07-09
- fix: preserve all transactions when multiple signed via signAllTransactions (adds index-aware batch tab selectors to overlay UI)

### [0.9.0] - 2026-07-09
- feat: add timeout (5s) and fail-fast handling in IDL resolution flow
- feat: differentiate RPC connection issues vs missing IDLs in the overlay UI

### [0.8.0] - 2026-07-09
- feat: finalize Settings popup (custom RPC overrides in chrome.storage.sync, site permission toggles, manual IDL file/JSON cache uploads)
- chore: compile branding icon sets (16/32/48/128px) and bundle manifest validations for Chrome Web Store submission

### [0.7.0] - 2026-07-09
- feat: implement manual byte-level native parser for Raydium AMM v4 (swapBaseIn and swapBaseOut)
- feat: register official Jupiter Aggregator v6 swap layouts in the static IDL registry
- docs: add manual verification and testing checklist to README.md

### [0.6.0] - 2026-07-09
- feat: add native program parsers for ComputeBudget and System Program (bypassing IDL resolution for common instructions)

### [0.5.0] - 2026-07-09
- feat: add settings popup (custom RPC overrides, custom IDL file/JSON cache uploads, site permission toggles)
- feat: expand known program registry with Raydium AMM v4 and Jupiter Aggregator v6 swap layouts
- chore: package brand icons and finalize manifest settings for Chrome Web Store submission

### [0.4.0] - 2026-07-09
- feat: add Shadow DOM overlay UI for decoded transactions (collapsible panel, progressive loading state, IDL fallback)

### [0.3.0] - 2026-07-09
- feat: add IDL resolution and instruction decoding engine (caching, resolver, Borsh reader)

### [0.2.0] - 2026-07-09
- feat: intercept wallet signTransaction via injected script

### [0.1.0] - 2026-07-09
- chore: scaffold RawSight WXT extension project
