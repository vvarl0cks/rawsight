import jupiterV6Idl from './idls/jupiter_v6.json';

// TODO: Support newer/active swap programs in the future:
// - Raydium CLMM (CAMMCzo5YL8w4VFFa78cHGyqnsadw12fnjK18yKF8mL1)
// - Raydium CPMM (CPMD5w7sZ4FepNu7mgd65jh8436CsT12YSCH1mzoTiQ)
// - Newer Jupiter routing versions (if any are introduced)

export interface KnownProgram {
  name: string;
  idl: any;
}

export const KNOWN_PROGRAMS: Record<string, KnownProgram> = {
  'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA': {
    name: 'SPL Token Program',
    idl: {
      name: 'spl_token',
      instructions: [
        {
          name: 'initializeMint',
          discriminator: [0],
          accounts: [
            { name: 'mint', writable: true, signer: false },
            { name: 'rentSysvar', writable: false, signer: false }
          ],
          args: [
            { name: 'decimals', type: 'u8' },
            { name: 'mintAuthority', type: 'publicKey' },
            { name: 'freezeAuthorityOption', type: { option: 'publicKey' } }
          ]
        },
        {
          name: 'initializeAccount',
          discriminator: [1],
          accounts: [
            { name: 'account', writable: true, signer: false },
            { name: 'mint', writable: false, signer: false },
            { name: 'owner', writable: false, signer: false },
            { name: 'rentSysvar', writable: false, signer: false }
          ],
          args: []
        },
        {
          name: 'transfer',
          discriminator: [3],
          accounts: [
            { name: 'source', writable: true, signer: false },
            { name: 'destination', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' }
          ]
        },
        {
          name: 'approve',
          discriminator: [4],
          accounts: [
            { name: 'source', writable: true, signer: false },
            { name: 'delegate', writable: false, signer: false },
            { name: 'owner', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' }
          ]
        },
        {
          name: 'revoke',
          discriminator: [5],
          accounts: [
            { name: 'source', writable: true, signer: false },
            { name: 'owner', writable: false, signer: true }
          ],
          args: []
        },
        {
          name: 'setAuthority',
          discriminator: [6],
          accounts: [
            { name: 'owned', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: [
            { name: 'authorityType', type: 'u8' },
            { name: 'newAuthority', type: { option: 'publicKey' } }
          ]
        },
        {
          name: 'mintTo',
          discriminator: [7],
          accounts: [
            { name: 'mint', writable: true, signer: false },
            { name: 'destination', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' }
          ]
        },
        {
          name: 'burn',
          discriminator: [8],
          accounts: [
            { name: 'source', writable: true, signer: false },
            { name: 'mint', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' }
          ]
        },
        {
          name: 'closeAccount',
          discriminator: [9],
          accounts: [
            { name: 'account', writable: true, signer: false },
            { name: 'destination', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: []
        },
        {
          name: 'freezeAccount',
          discriminator: [10],
          accounts: [
            { name: 'account', writable: true, signer: false },
            { name: 'mint', writable: false, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: []
        },
        {
          name: 'thawAccount',
          discriminator: [11],
          accounts: [
            { name: 'account', writable: true, signer: false },
            { name: 'mint', writable: false, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: []
        },
        {
          name: 'transferChecked',
          discriminator: [12],
          accounts: [
            { name: 'source', writable: true, signer: false },
            { name: 'mint', writable: false, signer: false },
            { name: 'destination', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' },
            { name: 'decimals', type: 'u8' }
          ]
        },
        {
          name: 'approveChecked',
          discriminator: [13],
          accounts: [
            { name: 'source', writable: true, signer: false },
            { name: 'mint', writable: false, signer: false },
            { name: 'delegate', writable: false, signer: false },
            { name: 'owner', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' },
            { name: 'decimals', type: 'u8' }
          ]
        },
        {
          name: 'mintToChecked',
          discriminator: [14],
          accounts: [
            { name: 'mint', writable: true, signer: false },
            { name: 'destination', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' },
            { name: 'decimals', type: 'u8' }
          ]
        },
        {
          name: 'burnChecked',
          discriminator: [15],
          accounts: [
            { name: 'source', writable: true, signer: false },
            { name: 'mint', writable: true, signer: false },
            { name: 'authority', writable: false, signer: true }
          ],
          args: [
            { name: 'amount', type: 'u64' },
            { name: 'decimals', type: 'u8' }
          ]
        }
      ]
    }
  },
  'JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4': {
    name: 'Jupiter Aggregator v6',
    idl: jupiterV6Idl
  },
  'routeUGWgWzqBWFcrCfv8tritsqukccJPu3q5GPP3xS': {
    name: 'Raydium AMM Router',
    idl: null
  },
  'routeUGWgWzqBWFcrCfv8tritsqukccJPu3qSGPP3xS': {
    name: 'Raydium AMM Router',
    idl: null
  }
};

export function getKnownProgram(programId: string): KnownProgram | null {
  return KNOWN_PROGRAMS[programId] || null;
}
