import { Connection, PublicKey } from '@solana/web3.js';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { getCachedIdl, setCachedIdl } from './idl-cache';
import { getKnownProgram } from './known-programs';

export class RpcConnectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RpcConnectionError';
  }
}

export async function resolveIdl(programId: string, connection: Connection): Promise<any | null> {
  // 1. Check known static registries first (e.g. SPL Token Program)
  const known = getKnownProgram(programId);
  if (known) {
    return known.idl;
  }

  // 2. Check local storage cache (TTL check is handled inside getCachedIdl)
  const cached = await getCachedIdl(programId);
  if (cached) {
    return cached;
  }

  // 3. Fallback to fetching Anchor IDL on-chain
  try {
    const dummyWallet = {
      publicKey: PublicKey.default,
      signTransaction: async (tx: any) => tx,
      signAllTransactions: async (txs: any[]) => txs,
    };
    const provider = new AnchorProvider(connection, dummyWallet, {});
    
    console.log(`RawSight [IDL Resolver]: Fetching on-chain IDL for program ${programId}`);
    
    // Add 5 second timeout to the fetchIdl promise
    const fetchPromise = Program.fetchIdl(new PublicKey(programId), provider);
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new RpcConnectionError('RPC timeout after 5000ms')), 5000)
    );

    const idl = await Promise.race([fetchPromise, timeoutPromise]);

    if (idl) {
      // Save to cache
      await setCachedIdl(programId, idl);
      return idl;
    }
  } catch (err: any) {
    console.warn(`RawSight [IDL Resolver]: Could not retrieve Anchor IDL on-chain for ${programId}:`, err);
    
    // Differentiate between valid "no IDL exists" and actual "network/RPC connection issues"
    if (
      err instanceof RpcConnectionError ||
      err.message?.includes('fetch') ||
      err.message?.includes('NetworkError') ||
      err.message?.includes('Failed to fetch') ||
      err.message?.includes('request failed') ||
      err.message?.includes('timeout') ||
      err.code === 'FetchError' ||
      err.name === 'FetchError'
    ) {
      throw new RpcConnectionError(err.message || 'RPC Connection Error');
    }
  }

  return null;
}
