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
  data: Record<string, any>;
  accounts: DecodedAccount[];
}

export interface DecodedTransaction {
  signature?: string;
  feePayer: string;
  instructions: DecodedInstruction[];
  recentBlockhash: string;
  error?: string;
}
