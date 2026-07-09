import { PublicKey } from '@solana/web3.js';
import { DecodedAccount, DecodedInstruction } from './types';
import { isNativeProgram, decodeNativeInstruction } from './native-programs';

// Dynamic Borsh Deserialization Reader
class BorshReader {
  private offset = 0;
  constructor(private buffer: Uint8Array) {}

  readU8(): number {
    if (this.offset >= this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const val = this.buffer[this.offset];
    this.offset += 1;
    return val;
  }

  readU16(): number {
    if (this.offset + 2 > this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const val = new DataView(this.buffer.buffer, this.buffer.byteOffset + this.offset, 2).getUint16(0, true);
    this.offset += 2;
    return val;
  }

  readU32(): number {
    if (this.offset + 4 > this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const val = new DataView(this.buffer.buffer, this.buffer.byteOffset + this.offset, 4).getUint32(0, true);
    this.offset += 4;
    return val;
  }

  readU64(): bigint {
    const lo = this.readU32();
    const hi = this.readU32();
    return (BigInt(hi) << 32n) | BigInt(lo);
  }

  readU128(): bigint {
    const lo = this.readU64();
    const hi = this.readU64();
    return (hi << 64n) | lo;
  }

  readI8(): number {
    if (this.offset >= this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const val = new DataView(this.buffer.buffer, this.buffer.byteOffset + this.offset, 1).getInt8(0);
    this.offset += 1;
    return val;
  }

  readI16(): number {
    if (this.offset + 2 > this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const val = new DataView(this.buffer.buffer, this.buffer.byteOffset + this.offset, 2).getInt16(0, true);
    this.offset += 2;
    return val;
  }

  readI32(): number {
    if (this.offset + 4 > this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const val = new DataView(this.buffer.buffer, this.buffer.byteOffset + this.offset, 4).getInt32(0, true);
    this.offset += 4;
    return val;
  }

  readI64(): bigint {
    const lo = this.readU32();
    const hi = this.readI32();
    return (BigInt(hi) << 32n) | BigInt(lo);
  }

  readPubkey(): string {
    if (this.offset + 32 > this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const bytes = this.buffer.slice(this.offset, this.offset + 32);
    this.offset += 32;
    return new PublicKey(bytes).toBase58();
  }

  readString(): string {
    const len = this.readU32();
    if (this.offset + len > this.buffer.length) throw new Error('BorshReader: Out of bounds read');
    const bytes = this.buffer.slice(this.offset, this.offset + len);
    this.offset += len;
    return new TextDecoder().decode(bytes);
  }

  readBool(): boolean {
    return this.readU8() !== 0;
  }

  readType(type: any, idlTypes?: any[]): any {
    if (typeof type === 'string') {
      switch (type) {
        case 'u8': return this.readU8();
        case 'u16': return this.readU16();
        case 'u32': return this.readU32();
        case 'u64': return this.readU64().toString(); // avoid BigInt JSON serialization error
        case 'u128': return this.readU128().toString();
        case 'i8': return this.readI8();
        case 'i16': return this.readI16();
        case 'i32': return this.readI32();
        case 'i64': return this.readI64().toString();
        case 'publicKey': return this.readPubkey();
        case 'string': return this.readString();
        case 'bool': return this.readBool();
        default:
          if (idlTypes) {
            const foundType = idlTypes.find((t: any) => t.name === type);
            if (foundType) {
              return this.readDefinedType(foundType.type, idlTypes);
            }
          }
          throw new Error(`Unsupported type: ${type}`);
      }
    }

    if (type.option) {
      const exists = this.readU8();
      if (exists === 0) return null;
      return this.readType(type.option, idlTypes);
    }

    if (type.defined) {
      if (idlTypes) {
        const foundType = idlTypes.find((t: any) => t.name === type.defined);
        if (foundType) {
          return this.readDefinedType(foundType.type, idlTypes);
        }
      }
      throw new Error(`Defined type not found: ${type.defined}`);
    }

    if (type.vec) {
      const len = this.readU32();
      const vec = [];
      for (let i = 0; i < len; i++) {
        vec.push(this.readType(type.vec, idlTypes));
      }
      return vec;
    }

    if (type.array) {
      const [elemType, len] = type.array;
      const arr = [];
      for (let i = 0; i < len; i++) {
        arr.push(this.readType(elemType, idlTypes));
      }
      return arr;
    }

    throw new Error(`Unsupported complex type: ${JSON.stringify(type)}`);
  }

  readDefinedType(typeDef: any, idlTypes: any[]): any {
    if (typeDef.kind === 'struct') {
      const struct: Record<string, any> = {};
      for (const field of typeDef.fields) {
        struct[field.name] = this.readType(field.type, idlTypes);
      }
      return struct;
    }
    if (typeDef.kind === 'enum') {
      const index = this.readU8();
      const variant = typeDef.variants[index];
      if (!variant) throw new Error(`Unknown enum variant index: ${index}`);
      if (!variant.fields || variant.fields.length === 0) {
        return variant.name;
      }
      const fields: any[] = [];
      for (const field of variant.fields) {
        fields.push(this.readType(field, idlTypes));
      }
      return { [variant.name]: fields };
    }
    throw new Error(`Unsupported defined type kind: ${typeDef.kind}`);
  }
}

// Compute Anchor 8-byte discriminator for SHA256("global:<name>")[..8]
async function getAnchorDiscriminator(name: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(`global:${name}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}

function fallbackDecode(
  programId: string,
  instructionData: Uint8Array,
  accounts: DecodedAccount[],
  programName?: string
): DecodedInstruction {
  const rawDataHex = Array.from(instructionData)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return {
    programId,
    programName: programName || 'Unknown Program',
    instructionName: 'Unknown Instruction',
    args: {
      rawDataHex,
    },
    accounts,
  };
}

export async function decodeInstruction(
  programId: string,
  instructionData: Uint8Array,
  accounts: DecodedAccount[],
  idl: any,
  programName?: string
): Promise<DecodedInstruction> {
  if (isNativeProgram(programId)) {
    return decodeNativeInstruction(programId, instructionData, accounts);
  }

  try {
    if (!idl || !idl.instructions) {
      return fallbackDecode(programId, instructionData, accounts, programName);
    }

    let matchedInstruction: any = null;
    let dataOffset = 0;

    // 1. Try matching with custom native discriminators (like SPL Token 1-byte)
    for (const ix of idl.instructions) {
      if (ix.discriminator) {
        const disc = ix.discriminator;
        if (instructionData.length >= disc.length) {
          const match = disc.every((val: number, idx: number) => instructionData[idx] === val);
          if (match) {
            matchedInstruction = ix;
            dataOffset = disc.length;
            break;
          }
        }
      }
    }

    // 2. Try matching with Anchor 8-byte discriminator
    if (!matchedInstruction && instructionData.length >= 8) {
      const txDisc = instructionData.slice(0, 8);
      const txDiscHex = Array.from(txDisc).map(b => b.toString(16).padStart(2, '0')).join('');

      for (const ix of idl.instructions) {
        if (!ix.discriminator) {
          const anchorDiscHex = await getAnchorDiscriminator(ix.name);
          if (txDiscHex === anchorDiscHex) {
            matchedInstruction = ix;
            dataOffset = 8;
            break;
          }
        }
      }
    }

    if (!matchedInstruction) {
      return fallbackDecode(programId, instructionData, accounts, programName);
    }

    // 3. Deserialize args using BorshReader
    const reader = new BorshReader(instructionData.slice(dataOffset));
    const args: Record<string, any> = {};
    for (const arg of matchedInstruction.args || []) {
      args[arg.name] = reader.readType(arg.type, idl.types);
    }

    // 4. Map account names from IDL description to parsed accounts
    const decodedAccounts: DecodedAccount[] = accounts.map((acc, idx) => {
      const idlAcc = matchedInstruction.accounts?.[idx];
      return {
        pubkey: acc.pubkey,
        name: idlAcc?.name || undefined,
        isSigner: acc.isSigner,
        isWritable: acc.isWritable,
      };
    });

    return {
      programId,
      programName: programName || idl.name,
      instructionName: matchedInstruction.name,
      args,
      accounts: decodedAccounts,
    };
  } catch (err) {
    console.error(`RawSight [Decoder]: Failed to decode instruction for program ${programId}`, err);
    return fallbackDecode(programId, instructionData, accounts, programName);
  }
}
