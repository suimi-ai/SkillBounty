/**
 * Solana Blockchain Types for MVP Task Bounty Contract
 */

import { PublicKey } from '@solana/web3.js';

// Program ID
export const PROGRAM_ID = 'Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY';

// Task PDA seeds
export const TASK_SEED = 'task';
export const CONFIG_SEED = 'config';

// RPC Endpoint
export const DEVNET_RPC = 'https://devnet.helius-rpc.com/?api-key=de252e31-c1c1-47f7-b530-d98e4fbbe1c5';

// Task Status
export enum TaskStatus {
  Created = 'Created',
  Funded = 'Funded',
  Assigned = 'Assigned',
  Submitted = 'Submitted',
  Approved = 'Approved',
  Cancelled = 'Cancelled',
  Disputed = 'Disputed',
}

// Task Account Data (mirrors Rust struct)
export interface TaskAccount {
  taskId: number;
  creator: string;
  bounty: number;
  status: TaskStatus;
  worker: string | null;
  resultHash: string | null;
  deadline: number;
  createdAt: number;
  updatedAt: number;
}

// Config Account Data
export interface ConfigAccount {
  authority: string;
  treasury: string;
  feeBps: number;
  disputeDuration: number;
  bump: number;
}

// Task creation input
export interface CreateTaskInput {
  taskId: number;
  title: string;
  deadline: number; // Unix timestamp
  creator: PublicKey;
}

// Task funding input
export interface FundTaskInput {
  taskId: number;
  funder: PublicKey;
  amount: number; // in lamports
}

// Task assignment input
export interface AssignTaskInput {
  taskId: number;
  worker: PublicKey;
}

// Result submission input
export interface SubmitResultInput {
  taskId: number;
  worker: PublicKey;
  resultCid: string; // IPFS CID
}

// Result approval input
export interface ApproveResultInput {
  taskId: number;
  creator: PublicKey;
  worker: PublicKey;
}

// Cancel task input
export interface CancelTaskInput {
  taskId: number;
  canceller: PublicKey;
}

// Dispute input
export interface RaiseDisputeInput {
  taskId: number;
  raiser: PublicKey;
  reason: string;
}

// Resolve dispute input
export interface ResolveDisputeInput {
  taskId: number;
  resolver: PublicKey;
  winner: PublicKey;
  workerPenaltyBps: number;
}

// Blockchain transaction result
export interface TransactionResult {
  signature: string;
  success: boolean;
  error?: string;
}

// Task list result
export interface TaskListResult {
  tasks: TaskAccount[];
  total: number;
}
