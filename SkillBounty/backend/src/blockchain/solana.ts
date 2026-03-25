/**
 * Solana Service - Core blockchain integration
 */

import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from '@solana/web3.js';
import * as anchor from '@coral-xyz/anchor';
import {
  PROGRAM_ID,
  DEVNET_RPC,
  TASK_SEED,
  CONFIG_SEED,
  TaskAccount,
  ConfigAccount,
  TaskStatus,
  TransactionResult,
  CreateTaskInput,
  FundTaskInput,
  AssignTaskInput,
  SubmitResultInput,
  ApproveResultInput,
  CancelTaskInput,
  RaiseDisputeInput,
  ResolveDisputeInput,
} from './types';

// Instruction discriminators (from IDL)
const INSTR_DISCRIMINATORS = {
  create_task: [194, 80, 6, 180, 232, 127, 48, 171],
  fund_task: [188, 87, 71, 120, 11, 238, 84, 232],
  assign_task: [158, 142, 217, 16, 175, 209, 92, 237],
  submit_result: [240, 42, 89, 180, 10, 239, 9, 214],
  approve_result: [98, 61, 175, 184, 93, 254, 61, 236],
  cancel_task: [69, 228, 134, 187, 134, 105, 238, 48],
  raise_dispute: [41, 243, 1, 51, 150, 95, 246, 73],
  resolve_dispute: [231, 6, 202, 6, 96, 103, 12, 230],
};

// Task status enum mapping
const STATUS_VARIANTS = [
  'Created',
  'Funded',
  'Assigned',
  'Submitted',
  'Approved',
  'Cancelled',
  'Disputed',
];

export class SolanaService {
  private connection: Connection;
  private programId: PublicKey;

  constructor(rpcUrl?: string) {
    this.connection = new Connection(rpcUrl || DEVNET_RPC);
    this.programId = new PublicKey(PROGRAM_ID);
  }

  /**
   * Get connection instance
   */
  getConnection(): Connection {
    return this.connection;
  }

  /**
   * Get program ID
   */
  getProgramId(): PublicKey {
    return this.programId;
  }

  /**
   * Get task PDA address
   */
  getTaskPda(taskId: number): PublicKey {
    const [pda] = PublicKey.findProgramAddressSync(
      [
        Buffer.from(TASK_SEED),
        new anchor.BN(taskId).toArrayLike(Buffer, 'le', 8),
      ],
      this.programId
    );
    return pda;
  }

  /**
   * Get config PDA address
   */
  getConfigPda(): PublicKey {
    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from(CONFIG_SEED)],
      this.programId
    );
    return pda;
  }

  /**
   * Fetch task account data
   */
  async getTask(taskId: number): Promise<TaskAccount | null> {
    const taskPda = this.getTaskPda(taskId);
    const accountInfo = await this.connection.getAccountInfo(taskPda);

    if (!accountInfo) {
      return null;
    }

    return this.decodeTaskAccount(accountInfo.data);
  }

  /**
   * Decode task account from raw bytes
   */
  private decodeTaskAccount(data: Buffer): TaskAccount {
    // Skip 8 bytes for discriminator
    let offset = 8;

    const taskId = data.readBigUInt64LE(offset);
    offset += 8;

    const creator = new PublicKey(data.slice(offset, offset + 32)).toString();
    offset += 32;

    const bounty = Number(data.readBigUInt64LE(offset));
    offset += 8;

    const statusIndex = data.readUInt8(offset);
    offset += 1;

    const hasWorker = data.readUInt8(offset) === 1;
    offset += 1;

    let worker: string | null = null;
    if (hasWorker) {
      worker = new PublicKey(data.slice(offset, offset + 32)).toString();
      offset += 32;
    }

    const hasResult = data.readUInt8(offset) === 1;
    offset += 1;

    let resultHash: string | null = null;
    if (hasResult) {
      const len = data.readUInt32LE(offset);
      offset += 4;
      resultHash = data.slice(offset, offset + len).toString('utf-8');
      offset += len;
    }

    const deadline = Number(data.readBigInt64LE(offset));
    offset += 8;

    const createdAt = Number(data.readBigInt64LE(offset));
    offset += 8;

    const updatedAt = Number(data.readBigInt64LE(offset));

    return {
      taskId: Number(taskId),
      creator,
      bounty,
      status: STATUS_VARIANTS[statusIndex] as TaskStatus,
      worker,
      resultHash,
      deadline,
      createdAt,
      updatedAt,
    };
  }

  /**
   * Get all tasks (scans for task accounts - expensive, use sparingly)
   * For MVP, returns mock data or scans limited range
   */
  async getAllTasks(taskIdStart: number = 1, taskIdEnd: number = 100): Promise<TaskAccount[]> {
    const tasks: TaskAccount[] = [];

    for (let i = taskIdStart; i <= taskIdEnd; i++) {
      const task = await this.getTask(i);
      if (task) {
        tasks.push(task);
      }
    }

    return tasks;
  }

  /**
   * Check connection and get cluster info
   */
  async testConnection(): Promise<{ ok: boolean; slot?: number; error?: string }> {
    try {
      const slot = await this.connection.getSlot();
      return { ok: true, slot };
    } catch (error) {
      return { ok: false, error: String(error) };
    }
  }

  /**
   * Get balance for an address
   */
  async getBalance(address: string): Promise<number> {
    const pubkey = new PublicKey(address);
    const lamports = await this.connection.getBalance(pubkey);
    return lamports;
  }

  /**
   * Build create task instruction
   */
  buildCreateTaskInstruction(input: CreateTaskInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);

    const data = Buffer.alloc(1000);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.create_task, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    // title (string)
    const titleBytes = Buffer.from(input.title, 'utf-8');
    data.writeUInt32LE(titleBytes.length, offset);
    offset += 4;
    titleBytes.copy(data, offset);
    offset += titleBytes.length;

    // deadline (i64)
    new anchor.BN(input.deadline).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: input.creator, isWritable: true, isSigner: true },
        { pubkey: SystemProgram.programId, isWritable: false, isSigner: false },
      ],
      data: instructionData,
    });
  }

  /**
   * Build fund task instruction
   */
  buildFundTaskInstruction(input: FundTaskInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);

    const data = Buffer.alloc(100);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.fund_task, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: input.funder, isWritable: true, isSigner: true },
        { pubkey: SystemProgram.programId, isWritable: false, isSigner: false },
      ],
      data: instructionData,
    });
  }

  /**
   * Build assign task instruction
   */
  buildAssignTaskInstruction(input: AssignTaskInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);

    const data = Buffer.alloc(100);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.assign_task, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: input.worker, isWritable: false, isSigner: true },
      ],
      data: instructionData,
    });
  }

  /**
   * Build submit result instruction
   */
  buildSubmitResultInstruction(input: SubmitResultInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);

    const data = Buffer.alloc(1000);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.submit_result, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    // result_cid (string)
    const cidBytes = Buffer.from(input.resultCid, 'utf-8');
    data.writeUInt32LE(cidBytes.length, offset);
    offset += 4;
    cidBytes.copy(data, offset);
    offset += cidBytes.length;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: input.worker, isWritable: false, isSigner: true },
      ],
      data: instructionData,
    });
  }

  /**
   * Build approve result instruction
   */
  buildApproveResultInstruction(input: ApproveResultInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);
    const configPda = this.getConfigPda();

    const data = Buffer.alloc(100);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.approve_result, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: input.creator, isWritable: true, isSigner: true },
        { pubkey: configPda, isWritable: false, isSigner: false },
        { pubkey: input.worker, isWritable: false, isSigner: false },
        { pubkey: SystemProgram.programId, isWritable: false, isSigner: false },
      ],
      data: instructionData,
    });
  }

  /**
   * Build cancel task instruction
   */
  buildCancelTaskInstruction(input: CancelTaskInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);

    const data = Buffer.alloc(100);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.cancel_task, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: input.canceller, isWritable: true, isSigner: true },
        { pubkey: SystemProgram.programId, isWritable: false, isSigner: false },
      ],
      data: instructionData,
    });
  }

  /**
   * Build raise dispute instruction
   */
  buildRaiseDisputeInstruction(input: RaiseDisputeInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);

    const data = Buffer.alloc(1000);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.raise_dispute, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    // reason (string)
    const reasonBytes = Buffer.from(input.reason, 'utf-8');
    data.writeUInt32LE(reasonBytes.length, offset);
    offset += 4;
    reasonBytes.copy(data, offset);
    offset += reasonBytes.length;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: input.raiser, isWritable: false, isSigner: true },
      ],
      data: instructionData,
    });
  }

  /**
   * Build resolve dispute instruction
   */
  buildResolveDisputeInstruction(input: ResolveDisputeInput): TransactionInstruction {
    const taskPda = this.getTaskPda(input.taskId);
    const configPda = this.getConfigPda();

    const data = Buffer.alloc(100);
    let offset = 0;

    // Discriminator
    data.set(INSTR_DISCRIMINATORS.resolve_dispute, offset);
    offset += 8;

    // task_id (u64)
    new anchor.BN(input.taskId).toArrayLike(Buffer, 'le', 8).copy(data, offset);
    offset += 8;

    // winner (pubkey)
    input.winner.toBuffer().copy(data, offset);
    offset += 32;

    // worker_penalty_bps (u16)
    data.writeUInt16LE(input.workerPenaltyBps, offset);
    offset += 2;

    const instructionData = data.slice(0, offset);

    return new TransactionInstruction({
      programId: this.programId,
      keys: [
        { pubkey: taskPda, isWritable: true, isSigner: false },
        { pubkey: configPda, isWritable: false, isSigner: false },
        { pubkey: input.resolver, isWritable: false, isSigner: true },
        { pubkey: input.winner, isWritable: true, isSigner: false },
        { pubkey: SystemProgram.programId, isWritable: false, isSigner: false },
      ],
      data: instructionData,
    });
  }

  /**
   * Send and confirm transaction (placeholder - needs signer)
   */
  async sendTransaction(
    instructions: TransactionInstruction[],
    signers: anchor.web3.Keypair[]
  ): Promise<TransactionResult> {
    try {
      const transaction = new Transaction();
      instructions.forEach((ix) => transaction.add(ix));

      const { blockhash } = await this.connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = signers[0]?.publicKey || new PublicKey('11111111111111111111111111111111');

      if (signers.length > 0) {
        transaction.sign(...signers);
      }

      const signature = await this.connection.sendRawTransaction(transaction.serialize());
      
      await this.connection.confirmTransaction(signature);

      return { signature, success: true };
    } catch (error) {
      return { signature: '', success: false, error: String(error) };
    }
  }
}

// Export singleton instance
export const solanaService = new SolanaService();
