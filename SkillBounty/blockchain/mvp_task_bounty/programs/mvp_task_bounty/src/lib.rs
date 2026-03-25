//! MVP 任务悬赏合约
//! 
//! 基于 Solana/Anchor 框架
//! MVP 阶段：最小化链上状态，人工仲裁争议

pub mod errors;
pub mod state;
pub mod instructions;

use anchor_lang::prelude::*;

declare_id!("Fou5ckaa1GCo25SerMpHExwqQxnUCEMu1PYsHrZcJytY");

pub use instructions::*;

#[program]
pub mod mvp_task_bounty {
  use super::*;

  pub fn create_task(
    ctx: Context<CreateTask>,
    task_id: u64,
    title: String,
    deadline: i64,
  ) -> Result<()> {
    instructions::create_task(ctx, task_id, title, deadline)
  }

  pub fn fund_task(
    ctx: Context<FundTask>,
    task_id: u64,
  ) -> Result<()> {
    instructions::fund_task(ctx, task_id)
  }

  pub fn assign_task(
    ctx: Context<AssignTask>,
    task_id: u64,
  ) -> Result<()> {
    instructions::assign_task(ctx, task_id)
  }

  pub fn submit_result(
    ctx: Context<SubmitResult>,
    task_id: u64,
    result_cid: String,
  ) -> Result<()> {
    instructions::submit_result(ctx, task_id, result_cid)
  }

  pub fn approve_result(
    ctx: Context<ApproveResult>,
    task_id: u64,
  ) -> Result<()> {
    instructions::approve_result(ctx, task_id)
  }

  pub fn cancel_task(
    ctx: Context<CancelTask>,
    task_id: u64,
  ) -> Result<()> {
    instructions::cancel_task(ctx, task_id)
  }

  pub fn raise_dispute(
    ctx: Context<RaiseDispute>,
    task_id: u64,
    reason: String,
  ) -> Result<()> {
    instructions::raise_dispute(ctx, task_id, reason)
  }

  pub fn resolve_dispute(
    ctx: Context<ResolveDispute>,
    task_id: u64,
    winner: Pubkey,
    worker_penalty_bps: u16,
  ) -> Result<()> {
    instructions::resolve_dispute(ctx, task_id, winner, worker_penalty_bps)
  }
}
