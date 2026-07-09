import { PublicKey } from '@solana/web3.js';
import { DecodedInstruction, DecodedAccount } from './types';

export const COMPUTE_BUDGET_PROGRAM_ID = 'ComputeBudget111111111111111111111111111111';
export const SYSTEM_PROGRAM_ID = '11111111111111111111111111111111';

const readU32LE = (bytes: Uint8Array, offset: number): number => {
  if (offset + 4 > bytes.length) return 0;
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 4).getUint32(0, true);
};

const readU64LE = (bytes: Uint8Array, offset: number): bigint => {
  if (offset + 8 > bytes.length) return 0n;
  return new DataView(bytes.buffer, bytes.byteOffset + offset, 8).getBigUint64(0, true);
};

export function isNativeProgram(programId: string): boolean {
  return programId === COMPUTE_BUDGET_PROGRAM_ID || programId === SYSTEM_PROGRAM_ID;
}

function parseComputeBudget(
  instructionData: Uint8Array,
  accounts: DecodedAccount[]
): DecodedInstruction {
  if (instructionData.length === 0) {
    return {
      programId: COMPUTE_BUDGET_PROGRAM_ID,
      programName: 'Compute Budget Program',
      instructionName: 'Unknown Compute Budget Instruction',
      args: {},
      accounts,
    };
  }

  const ixType = instructionData[0];
  let instructionName = 'Unknown Compute Budget Instruction';
  const args: Record<string, any> = {};

  try {
    switch (ixType) {
      case 0:
        instructionName = 'RequestUnits';
        if (instructionData.length >= 9) {
          args.limit = readU32LE(instructionData, 1);
          args.percentile = readU32LE(instructionData, 5);
        }
        break;
      case 1:
        instructionName = 'RequestHeapFrame';
        if (instructionData.length >= 5) {
          args.bytes = readU32LE(instructionData, 1);
        }
        break;
      case 2:
        instructionName = 'SetComputeUnitLimit';
        if (instructionData.length >= 5) {
          args.units = readU32LE(instructionData, 1);
        }
        break;
      case 3:
        instructionName = 'SetComputeUnitPrice';
        if (instructionData.length >= 9) {
          args.microLamports = readU64LE(instructionData, 1).toString();
        }
        break;
    }
  } catch (err) {
    console.error('RawSight [Native Program]: Error parsing ComputeBudget instruction:', err);
  }

  return {
    programId: COMPUTE_BUDGET_PROGRAM_ID,
    programName: 'Compute Budget Program',
    instructionName,
    args,
    accounts,
  };
}

function parseSystemProgram(
  instructionData: Uint8Array,
  accounts: DecodedAccount[]
): DecodedInstruction {
  if (instructionData.length < 4) {
    return {
      programId: SYSTEM_PROGRAM_ID,
      programName: 'System Program',
      instructionName: 'Unknown System Instruction (data too short)',
      args: {},
      accounts,
    };
  }

  const ixType = readU32LE(instructionData, 0);
  let instructionName = `Unknown System Instruction (${ixType})`;
  const args: Record<string, any> = {};
  const mappedAccounts = [...accounts];

  try {
    switch (ixType) {
      case 0:
        instructionName = 'CreateAccount';
        if (instructionData.length >= 52) {
          args.lamports = readU64LE(instructionData, 4).toString();
          args.space = readU64LE(instructionData, 12).toString();
          const ownerBytes = instructionData.slice(20, 52);
          args.owner = new PublicKey(ownerBytes).toBase58();
        }
        if (mappedAccounts[0]) {
          mappedAccounts[0] = { ...mappedAccounts[0], name: 'from' };
        }
        if (mappedAccounts[1]) {
          mappedAccounts[1] = { ...mappedAccounts[1], name: 'to' };
        }
        break;
      case 2:
        instructionName = 'Transfer';
        if (instructionData.length >= 12) {
          args.lamports = readU64LE(instructionData, 4).toString();
        }
        if (mappedAccounts[0]) {
          mappedAccounts[0] = { ...mappedAccounts[0], name: 'source' };
        }
        if (mappedAccounts[1]) {
          mappedAccounts[1] = { ...mappedAccounts[1], name: 'destination' };
        }
        break;
    }
  } catch (err) {
    console.error('RawSight [Native Program]: Error parsing System Program instruction:', err);
  }

  return {
    programId: SYSTEM_PROGRAM_ID,
    programName: 'System Program',
    instructionName,
    args,
    accounts: mappedAccounts,
  };
}

export function decodeNativeInstruction(
  programId: string,
  instructionData: Uint8Array,
  accounts: DecodedAccount[]
): DecodedInstruction {
  if (programId === COMPUTE_BUDGET_PROGRAM_ID) {
    return parseComputeBudget(instructionData, accounts);
  }
  if (programId === SYSTEM_PROGRAM_ID) {
    return parseSystemProgram(instructionData, accounts);
  }
  throw new Error(`Not a native program: ${programId}`);
}
