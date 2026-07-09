# RawSight

A local-first Solana instruction decoder Chrome extension for developers. See what you are actually signing before approving transactions.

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

### [0.2.0] - 2026-07-09
- feat: intercept wallet signTransaction via injected script

### [0.1.0] - 2026-07-09
- chore: scaffold RawSight WXT extension project
