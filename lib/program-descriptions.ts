export interface ProgramDescription {
  emoji: string;
  name: string;
  description: string;
}

const DESCRIPTIONS: Record<string, ProgramDescription> = {
  'ComputeBudget111111111111111111111111111111': {
    emoji: '⛽',
    name: 'Compute Budget',
    description: 'Sets transaction priority fee & compute limit',
  },
  '11111111111111111111111111111111': {
    emoji: '💸',
    name: 'System Program',
    description: 'Transfers SOL or creates accounts',
  },
  'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA': {
    emoji: '🪙',
    name: 'SPL Token Program',
    description: 'Moves or manages tokens',
  },
  'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL': {
    emoji: '🔗',
    name: 'Associated Token Account',
    description: 'Creates the token account that holds your tokens',
  },
  'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4': {
    emoji: '🔄',
    name: 'Jupiter Aggregator v6',
    description: 'Routes your swap through the best price across DEXs',
  },
  '675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8': {
    emoji: '🌊',
    name: 'Raydium AMM',
    description: 'Legacy liquidity pool swaps and liquidity provisioning',
  },
  'routeUGWgWzqBWFcrCfv8tritsqukccJPu3q5GPP3xS': {
    emoji: '🛤️',
    name: 'Raydium AMM Router',
    description: 'Routes swap transactions between Raydium pools',
  },
  'routeUGWgWzqBWFcrCfv8tritsqukccJPu3qSGPP3xS': {
    emoji: '🛤️',
    name: 'Raydium AMM Router',
    description: 'Routes swap transactions between Raydium pools',
  }
};

export function getProgramDescription(programId: string): ProgramDescription {
  return (
    DESCRIPTIONS[programId] || {
      emoji: '❓',
      name: 'Unknown Program',
      description: 'Not yet recognized — treat with caution',
    }
  );
}
