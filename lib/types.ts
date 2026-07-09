export interface DecodedAccount {
  pubkey: string;
  name?: string;
  isSigner: boolean;
  isWritable: boolean;
  accountData?: any; // For decoded account state if applicable
}

export interface DecodedInstruction {
  programId: string;
  programName?: string;
  instructionName: string;
  args: Record<string, any>;
  accounts: DecodedAccount[];
  errorType?: 'rpc_error' | 'idl_missing';
}

export interface DecodedTransaction {
  signature?: string;
  feePayer: string;
  instructions: DecodedInstruction[];
  recentBlockhash: string;
  error?: string;
}

export interface InterceptedTransactionMessage {
  type: 'TX_INTERCEPTED';
  payload: {
    rawTx: string;
    url: string;
    timestamp: number;
    provider?: string;
    batchId?: string;
    batchIndex?: number;
    batchSize?: number;
  };
}

export interface DecodedTransactionMessage {
  type: 'TX_DECODED';
  payload: {
    decodedInstructions: DecodedInstruction[];
    url: string;
    timestamp: number;
    batchId?: string;
    batchIndex?: number;
    batchSize?: number;
  };
}

export interface DecodedInstructionMessage {
  type: 'IX_DECODED';
  payload: {
    batchId: string;
    batchIndex: number;
    instructionIndex: number;
    decodedInstruction: DecodedInstruction;
  };
}
