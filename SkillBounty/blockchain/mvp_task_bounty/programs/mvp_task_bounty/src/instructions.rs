//! 合约指令实现

use anchor_lang::prelude::*;
use anchor_lang::system_program::{transfer, Transfer};
use crate::state::{Task, TaskStatus, Config, SEED_TASK, SEED_CONFIG};
use crate::errors::ErrorCode;

/// 创建任务指令参数
#[derive(Accounts)]
#[instruction(task_id: u64, title: String, deadline: i64)]
pub struct CreateTask<'info> {
  #[account(
    init,
    payer = creator,
    space = 8 + std::mem::size_of::<Task>(),
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  #[account(mut)]
  pub creator: Signer<'info>,
  pub system_program: Program<'info, System>,
}

/// 充值赏金指令参数
#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct FundTask<'info> {
  #[account(
    mut,
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  #[account(mut)]
  pub funder: Signer<'info>,
  pub system_program: Program<'info, System>,
}

/// 接单指令参数
#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct AssignTask<'info> {
  #[account(
    mut,
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  pub worker: Signer<'info>,
}

/// 提交结果指令参数
#[derive(Accounts)]
#[instruction(task_id: u64, result_cid: String)]
pub struct SubmitResult<'info> {
  #[account(
    mut,
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  pub worker: Signer<'info>,
}

/// 验收通过指令参数
#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct ApproveResult<'info> {
  #[account(
    mut,
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  #[account(mut)]
  pub creator: Signer<'info>,
  #[account(
    seeds = [SEED_CONFIG],
    bump = config.bump,
  )]
  pub config: Account<'info, Config>,
  pub worker: SystemAccount<'info>,
  pub system_program: Program<'info, System>,
}

/// 取消任务指令参数
#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct CancelTask<'info> {
  #[account(
    mut,
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  #[account(mut)]
  pub canceller: Signer<'info>,
  pub system_program: Program<'info, System>,
}

/// 发起争议指令参数
#[derive(Accounts)]
#[instruction(task_id: u64, reason: String)]
pub struct RaiseDispute<'info> {
  #[account(
    mut,
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  pub raiser: Signer<'info>,
}

/// 仲裁决议指令参数
#[derive(Accounts)]
#[instruction(task_id: u64)]
pub struct ResolveDispute<'info> {
  #[account(
    mut,
    seeds = [SEED_TASK, &task_id.to_le_bytes()],
    bump,
  )]
  pub task: Account<'info, Task>,
  #[account(
    seeds = [SEED_CONFIG],
    bump = config.bump,
  )]
  pub config: Account<'info, Config>,
  pub resolver: Signer<'info>,
  pub recipient: SystemAccount<'info>,
  pub system_program: Program<'info, System>,
}

// ============== 指令实现 ==============

/// 创建任务
pub fn create_task(
  ctx: Context<CreateTask>,
  task_id: u64,
  _title: String,
  deadline: i64,
) -> Result<()> {
  let task = &mut ctx.accounts.task;
  
  task.task_id = task_id;
  task.creator = ctx.accounts.creator.key();
  task.bounty = 0;
  task.status = TaskStatus::Created;
  task.worker = None;
  task.result_hash = None;
  task.deadline = deadline;
  task.created_at = Clock::get()?.unix_timestamp;
  task.updated_at = task.created_at;
  
  emit!(TaskCreated {
    task_id,
    creator: ctx.accounts.creator.key(),
    deadline,
  });
  
  Ok(())
}

/// 充值赏金
pub fn fund_task(ctx: Context<FundTask>, task_id: u64) -> Result<()> {
  let task = &mut ctx.accounts.task;
  
  // 检查状态
  require!(
    task.status == TaskStatus::Created,
    ErrorCode::InvalidTaskStatus
  );
  
  // 获取转账金额
  let bounty = ctx.accounts.funder.lamports()
    - ctx.accounts.funder.to_account_info().lamports();
  
  require!(bounty > 0, ErrorCode::InsufficientBounty);
  
  task.bounty = bounty;
  task.status = TaskStatus::Funded;
  task.updated_at = Clock::get()?.unix_timestamp;
  
  emit!(TaskFunded {
    task_id,
    bounty,
  });
  
  Ok(())
}

/// 接单
pub fn assign_task(ctx: Context<AssignTask>, task_id: u64) -> Result<()> {
  let task = &mut ctx.accounts.task;
  
  // 检查状态和截止时间
  require!(task.can_assign(), ErrorCode::InvalidTaskStatus);
  require!(
    Clock::get()?.unix_timestamp < task.deadline,
    ErrorCode::TaskExpired
  );
  
  task.worker = Some(ctx.accounts.worker.key());
  task.status = TaskStatus::Assigned;
  task.updated_at = Clock::get()?.unix_timestamp;
  
  emit!(TaskAssigned {
    task_id,
    worker: ctx.accounts.worker.key(),
  });
  
  Ok(())
}

/// 提交结果
pub fn submit_result(
  ctx: Context<SubmitResult>,
  task_id: u64,
  result_cid: String,
) -> Result<()> {
  let task = &mut ctx.accounts.task;
  
  // 检查状态
  require!(task.can_submit(), ErrorCode::InvalidTaskStatus);
  
  task.result_hash = Some(result_cid);
  task.status = TaskStatus::Submitted;
  task.updated_at = Clock::get()?.unix_timestamp;
  
  emit!(TaskSubmitted {
    task_id,
    result_hash: task.result_hash.clone().unwrap(),
  });
  
  Ok(())
}

/// 验收通过 - 释放赏金
pub fn approve_result(ctx: Context<ApproveResult>, task_id: u64) -> Result<()> {
  // 先获取所有需要的信息
  let task_info = ctx.accounts.task.to_account_info();
  let worker_info = ctx.accounts.worker.to_account_info();
  let config_info = ctx.accounts.config.to_account_info();
  let system_program = ctx.accounts.system_program.to_account_info();
  
  let task = &mut ctx.accounts.task;
  let config = &ctx.accounts.config;
  
  // 检查状态
  require!(task.can_approve(), ErrorCode::InvalidTaskStatus);
  
  let worker = task.worker.ok_or(ErrorCode::InvalidTaskStatus)?;
  
  // 计算手续费和实际发放金额
  let fee = (task.bounty * config.fee_bps as u64) / 10000;
  let payout = task.bounty - fee;
  
  // 从合约账户转账给 worker (使用系统程序转账)
  let cpi_accounts = Transfer {
    from: task_info.clone(),
    to: worker_info.clone(),
  };
  let cpi_ctx = CpiContext::new(system_program.clone(), cpi_accounts);
  transfer(cpi_ctx, payout)?;
  
  // 转账手续费到 treasury
  let cpi_accounts_fee = Transfer {
    from: task_info,
    to: config_info,
  };
  let cpi_ctx_fee = CpiContext::new(system_program, cpi_accounts_fee);
  transfer(cpi_ctx_fee, fee)?;
  
  task.status = TaskStatus::Approved;
  task.updated_at = Clock::get()?.unix_timestamp;
  
  emit!(TaskApproved {
    task_id,
    worker,
    payout,
    fee,
  });
  
  Ok(())
}

/// 取消任务
pub fn cancel_task(ctx: Context<CancelTask>, _task_id: u64) -> Result<()> {
  // 先获取账户信息
  let task_info = ctx.accounts.task.to_account_info();
  let canceller_info = ctx.accounts.canceller.to_account_info();
  let system_program = ctx.accounts.system_program.to_account_info();
  
  let task = &mut ctx.accounts.task;
  
  // 检查状态
  require!(task.can_cancel(), ErrorCode::InvalidTaskStatus);
  
  // 退款给创建者 - 获取任务账户的 lamports
  let task_lamports = task_info.lamports();
  
  // 使用系统程序转账退款
  let cpi_accounts = Transfer {
    from: task_info,
    to: canceller_info,
  };
  let cpi_ctx = CpiContext::new(system_program, cpi_accounts);
  transfer(cpi_ctx, task_lamports)?;
  
  task.status = TaskStatus::Cancelled;
  task.updated_at = Clock::get()?.unix_timestamp;
  
  Ok(())
}

/// 发起争议
pub fn raise_dispute(
  ctx: Context<RaiseDispute>,
  task_id: u64,
  _reason: String,
) -> Result<()> {
  let task = &mut ctx.accounts.task;
  
  // 检查状态
  require!(task.can_dispute(), ErrorCode::InvalidTaskStatus);
  
  task.status = TaskStatus::Disputed;
  task.updated_at = Clock::get()?.unix_timestamp;
  
  emit!(DisputeRaised {
    task_id,
    raiser: ctx.accounts.raiser.key(),
  });
  
  Ok(())
}

/// 争议仲裁
pub fn resolve_dispute(
  ctx: Context<ResolveDispute>,
  task_id: u64,
  winner: Pubkey,
  worker_penalty_bps: u16,
) -> Result<()> {
  // 先获取账户信息
  let task_info = ctx.accounts.task.to_account_info();
  let recipient_info = ctx.accounts.recipient.to_account_info();
  let system_program = ctx.accounts.system_program.to_account_info();
  
  let task = &mut ctx.accounts.task;
  
  // 检查状态
  require!(
    task.status == TaskStatus::Disputed,
    ErrorCode::InvalidTaskStatus
  );
  
  let config = &ctx.accounts.config;
  let total = task.bounty;
  
  // 计算罚款
  let penalty = (total * worker_penalty_bps as u64) / 10000;
  let winner_payout = if winner == task.creator.key() {
    // 发单人获胜：全额退款 + 罚款
    total + penalty - (penalty * config.fee_bps as u64 / 10000)
  } else {
    // 接单人获胜：全额 - 手续费
    total - (total * config.fee_bps as u64 / 10000)
  };
  
  // 使用系统程序转账
  let cpi_accounts = Transfer {
    from: task_info,
    to: recipient_info,
  };
  let cpi_ctx = CpiContext::new(system_program, cpi_accounts);
  transfer(cpi_ctx, winner_payout)?;
  
  // 注意：由于资金已转出，任务账户 lamports 实际已为 0
  task.status = TaskStatus::Approved; // 或新增 Resolved 状态
  task.updated_at = Clock::get()?.unix_timestamp;
  
  emit!(DisputeResolved {
    task_id,
    winner,
    payout: winner_payout,
  });
  
  Ok(())
}

// ============== 事件定义 ==============

#[event]
pub struct TaskCreated {
  pub task_id: u64,
  pub creator: Pubkey,
  pub deadline: i64,
}

#[event]
pub struct TaskFunded {
  pub task_id: u64,
  pub bounty: u64,
}

#[event]
pub struct TaskAssigned {
  pub task_id: u64,
  pub worker: Pubkey,
}

#[event]
pub struct TaskSubmitted {
  pub task_id: u64,
  pub result_hash: String,
}

#[event]
pub struct TaskApproved {
  pub task_id: u64,
  pub worker: Pubkey,
  pub payout: u64,
  pub fee: u64,
}

#[event]
pub struct DisputeRaised {
  pub task_id: u64,
  pub raiser: Pubkey,
}

#[event]
pub struct DisputeResolved {
  pub task_id: u64,
  pub winner: Pubkey,
  pub payout: u64,
}
