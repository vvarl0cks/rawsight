const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days cache TTL

export async function getCachedIdl(programId: string): Promise<any | null> {
  try {
    const key = `idl_${programId}`;
    const result = await browser.storage.local.get(key);
    const entry = result[key] as any;
    if (!entry) return null;

    const { idl, timestamp } = entry;
    if (Date.now() - timestamp > TTL_MS) {
      // Evict expired item
      await browser.storage.local.remove(key);
      return null;
    }
    return idl;
  } catch (err) {
    console.error(`RawSight [IDL Cache]: Failed to read cache for program ${programId}`, err);
    return null;
  }
}

export async function setCachedIdl(programId: string, idl: any): Promise<void> {
  try {
    const key = `idl_${programId}`;
    const entry = {
      idl,
      timestamp: Date.now(),
    };
    await browser.storage.local.set({ [key]: entry });
  } catch (err) {
    console.error(`RawSight [IDL Cache]: Failed to write cache for program ${programId}`, err);
  }
}

export async function setManualCachedIdl(programId: string, idl: any): Promise<void> {
  try {
    const key = `idl_${programId}`;
    const entry = {
      idl,
      timestamp: 9999999999999, // far-future (year 2286) to bypass TTL eviction
    };
    await browser.storage.local.set({ [key]: entry });
  } catch (err) {
    console.error(`RawSight [IDL Cache]: Failed to write manual cache for program ${programId}`, err);
  }
}
